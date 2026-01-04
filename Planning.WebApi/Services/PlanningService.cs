using System.Text;
using System.Text.Json;
using Planning.WebApi.Models;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Http;
using System.Globalization;

namespace Planning.WebApi.Services;

public class PlanningService : IPlanningService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<PlanningService> _logger;
    private readonly IHttpContextAccessor _httpContextAccessor; 

    public PlanningService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<PlanningService> logger,
        IHttpContextAccessor httpContextAccessor) 
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
        _httpContextAccessor = httpContextAccessor; 
    }

    private void ForwardAuthorizationHeader(HttpRequestMessage request)
    {
        var authHeader = _httpContextAccessor.HttpContext?.Request?.Headers["Authorization"].FirstOrDefault();
        if (!string.IsNullOrWhiteSpace(authHeader))
        {
            // Only add if not already present
            if (!request.Headers.Contains("Authorization"))
            {
                request.Headers.Add("Authorization", authHeader);
            }
        }
    }

    private async Task<HttpResponseMessage> SendWithAuthAsync(HttpMethod method, string url, HttpContent? content = null)
    {
        var request = new HttpRequestMessage(method, url);
        if (content != null) request.Content = content;
        ForwardAuthorizationHeader(request);
        var response = await _httpClient.SendAsync(request);
        if ((int)response.StatusCode == 401)
        {
            _logger.LogWarning("Received 401 from external service: {Url}", url);
        }
        return response;
    }

    public async Task<PlanningResponse> ComputePlanningAsync(PlanningRequest request)
    {
        if (request == null)
        {
            return new PlanningResponse
            {
                Status = "Failed",
                Message = "Planning request is required",
                IsFeasible = false
            };
        }

        if (request.TargetDate == default)
        {
            return new PlanningResponse
            {
                Status = "Failed",
                Message = "TargetDate is required",
                IsFeasible = false
            };
        }

        var algorithm = NormalizeAlgorithm(request.Algorithm);

        try
        {
            var notifications = await GetVesselVisitNotificationsForDateAsync(request.TargetDate);

            if (!notifications.Any())
            {
                return new PlanningResponse
                {
                    Status = "Success",
                    Message = "No vessel visits scheduled for this date",
                    IsFeasible = true,
                    Algorithm = algorithm,
                    TotalDelayMinutes = 0,
                    Schedule = new List<ScheduledTaskDetail>(),
                    Warnings = new List<string>()
                };
            }

            var docks = await GetDocksAsync();
            var cranes = await GetCranesAsync();
            var staff = await GetStaffAsync();
            var storageAreas = await GetStorageAreasAsync();

            var vessels = notifications.Select(n => new
            {
                notification_id = n.Id,
                vessel_id = n.VesselId,
                vessel_name = n.VesselName,
                preferred_dock = n.PreferredDockId,
                arrival = n.EstimatedArrival.ToString("o"),
                desired_departure = n.EstimatedDeparture.ToString("o"),
                operations = BuildOperationsForManifest(n.CargoManifest, storageAreas)
            }).ToList();

            _logger.LogInformation("=== RESOURCES BEFORE FILTERING ===");
            _logger.LogInformation("Total Cranes: {Count}", cranes.Count);
            _logger.LogInformation("Total Staff: {Count}", staff.Count);
            _logger.LogInformation("Total Storage Areas: {Count}", storageAreas.Count);

            var geneticParams = BuildGeneticParams(request);

            var prologRequest = new
            {
                vessels = vessels,
                docks = docks.Select(d => new
                {
                    id = d.Id,
                    name = d.Name,
                    location = d.Location,
                    max_draft = d.MaxDraft
                }).ToList(),
                cranes = cranes
                    .Where(c => c.Status == "Active")
                    .Select(c => new
                    {
                        id = c.Code,
                        numeric_id = c.Id,
                        capacity = c.OperationalCapacityValue,
                        setup_time = c.SetupTimeMinutes ?? 0,
                        qualifications = c.QualificationRequirements.Select(q => q.ToString()).ToList()
                    }).ToList(),
                staff = staff
                    .Where(s => s.Status == "Active" || s.Status == "Available")
                    .Where(s => s.QualificationNames.Any(q =>
                        q.Contains("Crane", StringComparison.OrdinalIgnoreCase)))
                    .Select(s => new
                    {
                        id = s.MecanographicNumber,
                        numeric_id = s.Id,
                        qualifications = s.QualificationNames,
                        schedule = FormatSchedule(s.Schedule)
                    }).ToList(),
                storage_areas = storageAreas.Select(sa => new
                {
                    id = sa.Id,
                    name = sa.Name,
                    capacity = sa.MaxCapacity,
                    current_occupancy = sa.CurrentOccupancy,
                    served_docks = sa.ServedDocks
                }).ToList(),
                @params = geneticParams,
                time_limit_seconds = request.TimeLimitSeconds ?? 0
            };

            _logger.LogInformation("=== PROLOG REQUEST DATA ===");
            _logger.LogInformation("Vessels: {Count}", prologRequest.vessels.Count);
            _logger.LogInformation("Docks: {Count}", prologRequest.docks.Count);
            _logger.LogInformation("Cranes: {Count}", prologRequest.cranes.Count);
            _logger.LogInformation("Staff: {Count}", prologRequest.staff.Count);
            _logger.LogInformation("Storage Areas: {Count}", prologRequest.storage_areas.Count);

            foreach (var crane in prologRequest.cranes)
            {
                _logger.LogInformation("Crane: {Id} (numeric: {NumericId})", crane.id, crane.numeric_id);
            }

            foreach (var s in prologRequest.staff)
            {
                _logger.LogInformation("Staff: {Id} (numeric: {NumericId}), Qualifications: {Quals}",
                    s.id, s.numeric_id, string.Join(", ", s.qualifications));
            }

            var prologBaseUrl = _configuration["PrologService:Url"];
            string prologUrl;

            if (algorithm == "auto")
            {
                prologUrl = prologBaseUrl?.Replace("/vessel-scheduling", "/vessel-scheduling-auto")
                    ?? "http://localhost:5000/api/pp/vessel-scheduling-auto";
                _logger.LogInformation("Using AUTO selection mode (Prolog will pick algorithm). TimeLimitSeconds={TimeLimit}", request.TimeLimitSeconds);
            }
            else if (algorithm == "greedy")
            {
                prologUrl = prologBaseUrl?.Replace("/vessel-scheduling", "/vessel-scheduling-greedy")
                    ?? "http://localhost:5000/api/pp/vessel-scheduling-greedy";
                _logger.LogInformation("Using GREEDY algorithm (FCFS)");
            }
            else if (algorithm == "genetic")
            {
                prologUrl = prologBaseUrl?.Replace("/vessel-scheduling", "/vessel-scheduling-genetic")
                    ?? "http://localhost:5000/api/pp/vessel-scheduling-genetic";
                _logger.LogInformation("Using GENETIC algorithm (US 4.3.1)");
            }
            else if (algorithm == "multi-crane" || algorithm == "multicrane")
            {
                prologUrl = prologBaseUrl?.Replace("/vessel-scheduling", "/vessel-scheduling-multi-crane")
                    ?? "http://localhost:5000/api/pp/vessel-scheduling-multi-crane";
                _logger.LogInformation("Using MULTI-CRANE algorithm (US 3.4.5)");
            }
            else
            {
                prologUrl = prologBaseUrl ?? "http://localhost:5000/api/pp/vessel-scheduling";
                _logger.LogInformation("Using OPTIMAL algorithm (EDD-based)");
            }

            var jsonContent = JsonSerializer.Serialize(prologRequest, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
                WriteIndented = true
            });

            _logger.LogInformation("Sending request to Prolog ({Algorithm}): {Request}", algorithm, jsonContent);

            var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");
            var response = await SendWithAuthAsync(HttpMethod.Post, prologUrl, content);
            response.EnsureSuccessStatusCode();

            var responseJson = await response.Content.ReadAsStringAsync();
            _logger.LogInformation("Prolog response: {Response}", responseJson);

            var prologResponse = JsonSerializer.Deserialize<PrologScheduleResponse>(responseJson);


            if (prologResponse == null)
            {
                throw new Exception("Failed to deserialize Prolog response");
            }

            if (!string.IsNullOrWhiteSpace(prologResponse.SelectionReason))
            {
                _logger.LogInformation("Prolog selected algorithm: {Algorithm}. Reason: {Reason}. Score={Score}, TimeLimit={TimeLimit}s, Scale={Scale}",
                    prologResponse.Algorithm ?? algorithm,
                    prologResponse.SelectionReason,
                    prologResponse.SelectionMetrics?.Score,
                    prologResponse.SelectionMetrics?.TimeLimitSeconds,
                    prologResponse.SelectionMetrics?.Scale);
            }

            var prologTasks = prologResponse.Schedule ?? new List<PrologScheduledTask>();

            var schedule = prologTasks.Select(task =>
            {
                var notification = FindNotificationForTask(task, notifications);

                var storageArea = storageAreas.FirstOrDefault(sa =>
                    sa.ServedDocks.Contains(task.DockId));

                var storageAreaId = storageArea?.Id ?? 0; //task.StorageAreaId;

                return new ScheduledTaskDetail
                {
                    TaskId = task.TaskId,
                    NotificationId = notification?.Id ?? 0,
                    VesselId = task.VesselId,
                    VesselName = notification?.VesselName ?? $"Unknown Vessel {task.VesselId}",
                    DockId = task.DockId,
                    CraneId = task.CraneId,
                    StaffId = task.StaffId,
                    StorageAreaId = storageAreaId,
                    StartTime = task.StartTime,
                    EndTime = task.EndTime,
                    OperationType = task.OperationType,
                    DelayMinutes = task.DelayMinutes,
                    NumCranesUsed = task.NumCranesUsed,
                    IsMultiCrane = task.IsMultiCrane
                };
            }).ToList();


            return new PlanningResponse
            {
                PlanId = Guid.NewGuid().ToString(),
                GeneratedAt = DateTime.UtcNow,
                Status = prologResponse.Status,
                Message = prologResponse.Message,
                IsFeasible = prologResponse.IsFeasible,
                TotalDelayMinutes = prologResponse.TotalDelayMinutes,
                Schedule = schedule,
                Warnings = prologResponse.Warnings ?? new List<string>(),
                Algorithm = prologResponse.Algorithm ?? algorithm,
                ComputationTimeSeconds = prologResponse.ComputationTimeSeconds,
                StrategyUsed = prologResponse.StrategyUsed,
                MultiCraneNeeded = prologResponse.MultiCraneNeeded,
                Metrics = MapMetrics(prologResponse.Metrics),
                SelectionReason = prologResponse.SelectionReason,
                SelectionMetrics = MapSelectionMetrics(prologResponse.SelectionMetrics),
                SelectionPolicy = MapSelectionPolicy(prologResponse.SelectionPolicy)
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error computing planning");
            return new PlanningResponse
            {
                Status = "Error",
                Message = $"Failed to compute planning: {ex.Message}",
                IsFeasible = false,
                TotalDelayMinutes = 0,
                Schedule = new List<ScheduledTaskDetail>(),
                Warnings = new List<string> { ex.Message }
            };
        }
    }

    public async Task<PlanningResponse> RebalanceScheduleAsync(PlanningRequest request)
    {
        if (request == null)
        {
            return new PlanningResponse
            {
                Status = "Failed",
                Message = "Rebalancing request is required",
                IsFeasible = false
            };
        }

        if (request.TargetDate == default)
        {
            return new PlanningResponse
            {
                Status = "Failed",
                Message = "TargetDate is required",
                IsFeasible = false
            };
        }

        try
        {
            // Fetch all notifications
            var allNotifications = await GetVesselVisitNotificationsForDateAsync(request.TargetDate);
            
            // Filter for Approved, Accepted, Pending or InProgress
            var notifications = allNotifications
                .Where(n => n.Status != null && 
                            (n.Status.Equals("Approved", StringComparison.OrdinalIgnoreCase) ||
                             n.Status.Equals("Accepted", StringComparison.OrdinalIgnoreCase) ||
                             n.Status.Equals("Pending", StringComparison.OrdinalIgnoreCase) ||
                             n.Status.Equals("InProgress", StringComparison.OrdinalIgnoreCase)))
                .ToList();

            if (!notifications.Any())
            {
                return new PlanningResponse
                {
                    Status = "Success",
                    Message = "No approved vessel visits found for rebalancing on this date",
                    IsFeasible = true,
                    Algorithm = "rebalance",
                    TotalDelayMinutes = 0,
                    Schedule = new List<ScheduledTaskDetail>(),
                    Warnings = new List<string>()
                };
            }

            var docks = await GetDocksAsync();
            var cranes = await GetCranesAsync();
            var staff = await GetStaffAsync();
            var storageAreas = await GetStorageAreasAsync();

            var vessels = notifications.Select(n => new
            {
                notification_id = n.Id,
                vessel_id = n.VesselId,
                vessel_name = n.VesselName,
                preferred_dock = n.PreferredDockId,
                arrival = n.EstimatedArrival.ToString("o"),
                desired_departure = n.EstimatedDeparture.ToString("o"),
                operations = BuildOperationsForManifest(n.CargoManifest, storageAreas)
            }).ToList();

            var geneticParams = BuildGeneticParams(request);

            var prologRequest = new
            {
                vessels = vessels,
                docks = docks.Select(d => new
                {
                    id = d.Id,
                    name = d.Name,
                    location = d.Location,
                    max_draft = d.MaxDraft
                }).ToList(),
                cranes = cranes
                    .Where(c => c.Status == "Active")
                    .Select(c => new
                    {
                        id = c.Code,
                        numeric_id = c.Id,
                        capacity = c.OperationalCapacityValue,
                        setup_time = c.SetupTimeMinutes ?? 0,
                        qualifications = c.QualificationRequirements.Select(q => q.ToString()).ToList()
                    }).ToList(),
                staff = staff
                    .Where(s => s.Status == "Active" || s.Status == "Available")
                    .Where(s => s.QualificationNames.Any(q =>
                        q.Contains("Crane", StringComparison.OrdinalIgnoreCase)))
                    .Select(s => new
                    {
                        id = s.MecanographicNumber,
                        numeric_id = s.Id,
                        qualifications = s.QualificationNames,
                        schedule = FormatSchedule(s.Schedule)
                    }).ToList(),
                storage_areas = storageAreas.Select(sa => new
                {
                    id = sa.Id,
                    name = sa.Name,
                    capacity = sa.MaxCapacity,
                    current_occupancy = sa.CurrentOccupancy,
                    served_docks = sa.ServedDocks
                }).ToList(),
                @params = geneticParams,
                time_limit_seconds = request.TimeLimitSeconds ?? 0
            };

            var prologBaseUrl = _configuration["PrologService:Url"];
            var prologUrl = prologBaseUrl?.Replace("/vessel-scheduling", "/rebalance")
                    ?? "http://localhost:5000/api/pp/rebalance";
            
            _logger.LogInformation("Sending REBALANCE request to Prolog: {Url}", prologUrl);

            var jsonContent = JsonSerializer.Serialize(prologRequest, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
                WriteIndented = true
            });

            var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");
            var response = await SendWithAuthAsync(HttpMethod.Post, prologUrl, content);
            response.EnsureSuccessStatusCode();

            var responseJson = await response.Content.ReadAsStringAsync();
            var prologResponse = JsonSerializer.Deserialize<PrologScheduleResponse>(responseJson);

            if (prologResponse == null)
            {
                throw new Exception("Failed to deserialize Prolog response");
            }

            var prologTasks = prologResponse.Schedule ?? new List<PrologScheduledTask>();

            var schedule = prologTasks.Select(task =>
            {
                var notification = FindNotificationForTask(task, notifications);
                var storageArea = storageAreas.FirstOrDefault(sa => sa.ServedDocks.Contains(task.DockId));
                var storageAreaId = storageArea?.Id ?? 0;

                return new ScheduledTaskDetail
                {
                    TaskId = task.TaskId,
                    NotificationId = notification?.Id ?? 0,
                    VesselId = task.VesselId,
                    VesselName = notification?.VesselName ?? $"Unknown Vessel {task.VesselId}",
                    DockId = task.DockId,
                    CraneId = task.CraneId,
                    StaffId = task.StaffId,
                    StorageAreaId = storageAreaId,
                    StartTime = task.StartTime,
                    EndTime = task.EndTime,
                    OperationType = task.OperationType,
                    DelayMinutes = task.DelayMinutes,
                    NumCranesUsed = task.NumCranesUsed,
                    IsMultiCrane = task.IsMultiCrane
                };
            }).ToList();

            var originalSchedule = notifications.Select(n => new ScheduledTaskDetail
            {
                NotificationId = n.Id,
                VesselId = n.VesselId,
                VesselName = n.VesselName,
                DockId = n.PreferredDockId,
                StartTime = n.EstimatedArrival.ToString("o"),
                EndTime = n.EstimatedDeparture.ToString("o"),
                OperationType = "Planned",
                TaskId = 0
            }).ToList();

            // Log reassignments
            var officerId = _httpContextAccessor.HttpContext?.User?.Identity?.Name ?? "Unknown Officer";
            var timestamp = DateTime.UtcNow;

            foreach (var task in schedule)
            {
                // We only care about the first task for each vessel to determine dock assignment change
                // Assuming all tasks for a vessel happen at the same dock in this model
                var original = notifications.FirstOrDefault(n => n.VesselId == task.VesselId);
                if (original != null && original.PreferredDockId != task.DockId)
                {
                     // Avoid duplicate logs if multiple tasks exist for same vessel
                     // This is a simplified check; in a real scenario we might track processed vessels
                     if (schedule.First(t => t.VesselId == task.VesselId) == task)
                     {
                        _logger.LogInformation(
                            "REASSIGNMENT LOG: Timestamp={Timestamp}, OfficerID={OfficerId}, VesselID={VesselId}, OriginalDock={OriginalDock}, UpdatedDock={UpdatedDock}",
                            timestamp, officerId, task.VesselId, original.PreferredDockId, task.DockId);
                     }
                }
            }

            return new PlanningResponse
            {
                PlanId = Guid.NewGuid().ToString(),
                GeneratedAt = DateTime.UtcNow,
                Status = prologResponse.Status,
                Message = prologResponse.Message,
                IsFeasible = prologResponse.IsFeasible,
                TotalDelayMinutes = prologResponse.TotalDelayMinutes,
                Schedule = schedule,
                OriginalSchedule = originalSchedule,
                Warnings = prologResponse.Warnings ?? new List<string>(),
                Algorithm = "rebalance",
                ComputationTimeSeconds = prologResponse.ComputationTimeSeconds,
                StrategyUsed = prologResponse.StrategyUsed,
                MultiCraneNeeded = prologResponse.MultiCraneNeeded,
                Metrics = MapMetrics(prologResponse.Metrics),
                SelectionReason = prologResponse.SelectionReason,
                SelectionMetrics = MapSelectionMetrics(prologResponse.SelectionMetrics),
                SelectionPolicy = MapSelectionPolicy(prologResponse.SelectionPolicy)
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error computing rebalancing");
            return new PlanningResponse
            {
                Status = "Error",
                Message = $"Failed to compute rebalancing: {ex.Message}",
                IsFeasible = false,
                TotalDelayMinutes = 0,
                Schedule = new List<ScheduledTaskDetail>(),
                Warnings = new List<string> { ex.Message }
            };
        }
    }

    public async Task ConfirmRebalanceAsync(ConfirmRebalanceRequest request)
    {
        if (request == null || request.Assignments == null || !request.Assignments.Any())
        {
            throw new ArgumentException("Invalid confirmation request");
        }

        var url = _configuration["ExternalApis:VesselVisitService"];
        _logger.LogInformation("Confirming rebalance for PlanId={PlanId} with {Count} assignments", request.PlanId, request.Assignments.Count);

        foreach (var assignment in request.Assignments)
        {
            if (assignment.NotificationId <= 0)
            {
                _logger.LogWarning("Skipping assignment with invalid NotificationId for VesselId={VesselId}", assignment.VesselId);
                continue;
            }

            var updateUrl = $"{url}/{assignment.NotificationId}/rebalance-dock";
            _logger.LogInformation("Updating dock for NotificationId={NotificationId} to DockId={DockId}", assignment.NotificationId, assignment.DockId);

            var jsonContent = JsonSerializer.Serialize(assignment.DockId);
            var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

            var response = await SendWithAuthAsync(HttpMethod.Patch, updateUrl, content);
            
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogError("Failed to update dock for NotificationId={NotificationId}. Status={Status}, Error={Error}", 
                    assignment.NotificationId, response.StatusCode, error);
                // We might want to throw or continue. For now, let's log and continue but maybe throw at the end if any failed?
                // Or throw immediately to stop partial updates?
                // Given it's a rebalance, partial updates might be bad.
                throw new Exception($"Failed to update dock for NotificationId={assignment.NotificationId}: {error}");
            }
        }
        
        _logger.LogInformation("Rebalance confirmed successfully for PlanId={PlanId}", request.PlanId);
    }

    public async Task<List<VesselVisitNotificationResponseDTO>> GetVesselVisitNotificationsForDateAsync(DateTime targetDate)
    {
        var startOfDay = new DateTime(targetDate.Year, targetDate.Month, targetDate.Day, 0, 0, 0, DateTimeKind.Utc);
        var endOfDay = startOfDay.AddDays(1).AddTicks(-1);

        var url = _configuration["ExternalApis:VesselVisitService"];
        _logger.LogInformation("Fetching vessel visit notifications from: {Url}", url);
        var response = await SendWithAuthAsync(HttpMethod.Get, url);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        var allNotifications = JsonSerializer.Deserialize<List<VesselVisitNotificationResponseDTO>>(json,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new();

        var allowedStatuses = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "Approved",
            "Accepted",
            "InProgress",
            "Pending"
        };

        var filtered = allNotifications
            .Where(n =>
            {
                var status = n.Status?.Trim();
                if (string.IsNullOrEmpty(status) || !allowedStatuses.Contains(status)) return false;

                return n.EstimatedArrival <= endOfDay && n.EstimatedDeparture >= startOfDay;
            })
            .OrderBy(n => n.EstimatedArrival)
            .ToList();

        _logger.LogInformation("Found {Count} vessel visits for {Date}", filtered.Count, targetDate.ToString("yyyy-MM-dd"));

        return filtered;
    }

    public async Task<List<DockDto>> GetDocksAsync()
    {
        var url = _configuration["ExternalApis:DockService"];
        var response = await SendWithAuthAsync(HttpMethod.Get, url);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<List<DockDto>>(json,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new();
    }

    public async Task<List<ResourceDto>> GetCranesAsync()
    {
        var url = _configuration["ExternalApis:ResourceService"];
        var response = await SendWithAuthAsync(HttpMethod.Get, url);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        var allResources = JsonSerializer.Deserialize<List<ResourceDto>>(json,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new();

        return allResources.Where(r => r.Kind.Contains("Crane", StringComparison.OrdinalIgnoreCase)).ToList();
    }

    public async Task<List<StaffDto>> GetStaffAsync()
    {
        var url = _configuration["ExternalApis:StaffService"];
        var response = await SendWithAuthAsync(HttpMethod.Get, url);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<List<StaffDto>>(json,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new();
    }

    public async Task<List<StorageAreaDto>> GetStorageAreasAsync()
    {
        var url = _configuration["ExternalApis:StorageAreaService"];
        var response = await SendWithAuthAsync(HttpMethod.Get, url);
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<List<StorageAreaDto>>(json,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new();
    }

    private int CalculateOperationTime(List<ContainerDto>? containers)
    {
        if (containers == null || !containers.Any()) return 0;

        // 10 minutos por container
        return containers.Count * 10;
    }

    private List<object> BuildOperationsForManifest(CargoManifestDto? manifest, List<StorageAreaDto> storageAreas)
    {
        var operations = new List<object>();
        var storageAreaId = storageAreas.FirstOrDefault()?.Id ?? 1;

        var unloadCount = manifest?.ContainersToUnload?.Count ?? 0;
        if (unloadCount > 0)
        {
            operations.Add(new
            {
                type = "unloading",
                containers = unloadCount,
                duration = CalculateOperationTime(manifest!.ContainersToUnload),
                storage_area_id = storageAreaId
            });
        }

        var loadCount = manifest?.ContainersToLoad?.Count ?? 0;
        if (loadCount > 0)
        {
            operations.Add(new
            {
                type = "loading",
                containers = loadCount,
                duration = CalculateOperationTime(manifest!.ContainersToLoad),
                storage_area_id = storageAreaId
            });
        }

        return operations;
    }

    private string FormatSchedule(ScheduleDto? schedule)
    {
        if (schedule == null) return "not_available";

        return $"mon({schedule.Monday ?? "off"}),tue({schedule.Tuesday ?? "off"}),wed({schedule.Wednesday ?? "off"}),thu({schedule.Thursday ?? "off"}),fri({schedule.Friday ?? "off"}),sat({schedule.Saturday ?? "off"}),sun({schedule.Sunday ?? "off"})";
    }

    private static string NormalizeAlgorithm(string? algorithm)
    {
        if (string.IsNullOrWhiteSpace(algorithm)) return "auto";

        var normalized = algorithm.Trim().ToLowerInvariant();
        return normalized switch
        {
            "auto" => "auto",
            "optimal" => "optimal",
            "greedy" => "greedy",
            "genetic" => "genetic",
            "multi-crane" => "multi-crane",
            "multicrane" => "multi-crane",
            _ => "auto"
        };
    }

    private PlanningMetrics? MapMetrics(PrologMetrics? metrics)
    {
        if (metrics == null) return null;

        return new PlanningMetrics
        {
            SingleCrane = metrics.SingleCrane == null ? null : new Planning.WebApi.Models.StrategyMetrics
            {
                TotalDelayMinutes = metrics.SingleCrane.TotalDelayMinutes,
                CraneHours = metrics.SingleCrane.CraneHours,
                MultiCraneOperations = metrics.SingleCrane.MultiCraneOperations,
                ComputationTimeSeconds = metrics.SingleCrane.ComputationTimeSeconds
            },
            MultiCrane = metrics.MultiCrane == null ? null : new Planning.WebApi.Models.StrategyMetrics
            {
                TotalDelayMinutes = metrics.MultiCrane.TotalDelayMinutes,
                CraneHours = metrics.MultiCrane.CraneHours,
                MultiCraneOperations = metrics.MultiCrane.MultiCraneOperations,
                ComputationTimeSeconds = metrics.MultiCrane.ComputationTimeSeconds
            },
            Comparison = metrics.Comparison == null ? null : new Planning.WebApi.Models.ComparisonMetrics
            {
                DelayReductionMinutes = metrics.Comparison.DelayReductionMinutes,
                DelayReductionPercent = metrics.Comparison.DelayReductionPercent,
                CraneHoursIncrease = metrics.Comparison.CraneHoursIncrease,
                StrategyChosen = metrics.Comparison.StrategyChosen
            }
        };
    }

    private SelectionMetrics? MapSelectionMetrics(PrologSelectionMetrics? metrics)
    {
        if (metrics == null) return null;

        return new SelectionMetrics
        {
            Vessels = metrics.Vessels,
            Operations = metrics.Operations,
            Cranes = metrics.Cranes,
            Staff = metrics.Staff,
            StorageAreas = metrics.StorageAreas,
            Score = metrics.Score,
            Scale = metrics.Scale,
            TimeLimitSeconds = metrics.TimeLimitSeconds,
            TimeClass = metrics.TimeClass
        };
    }

    private SelectionPolicy? MapSelectionPolicy(PrologSelectionPolicy? policy)
    {
        if (policy == null) return null;

        return new SelectionPolicy
        {
            Weights = new SelectionWeights
            {
                Vessels = policy.Weights?.Vessels ?? 0,
                Operations = policy.Weights?.Operations ?? 0,
                Cranes = policy.Weights?.Cranes ?? 0
            },
            SmallMaxScore = policy.SmallMaxScore,
            MediumMaxScore = policy.MediumMaxScore,
            TightTimeLimitSeconds = policy.TightTimeLimitSeconds,
            RelaxedTimeLimitSeconds = policy.RelaxedTimeLimitSeconds
        };
    }

    private object? BuildGeneticParams(PlanningRequest request)
    {
        if (request.GeneticParameters == null) return null;

        return new
        {
            population = request.GeneticParameters.PopulationSize ?? 30,
            generations = request.GeneticParameters.Generations ?? 50,
            mutation_rate = request.GeneticParameters.MutationRate ?? 0.1,
            crossover_rate = request.GeneticParameters.CrossoverRate ?? 0.8,
            time_budget = request.GeneticParameters.TimeBudgetSeconds ?? 0,
            mode = string.IsNullOrWhiteSpace(request.GeneticParameters.Mode)
                ? "single"
                : request.GeneticParameters.Mode!.Trim().ToLowerInvariant()
        };
    }

    private VesselVisitNotificationResponseDTO? FindNotificationForTask(PrologScheduledTask task, List<VesselVisitNotificationResponseDTO> notifications)
    {
        // Try to match by vessel and time overlap if possible
        DateTime? taskStart = null;
        if (DateTime.TryParse(task.StartTime, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal, out var parsed))
        {
            taskStart = parsed;
        }

        var candidates = notifications.Where(n => n.VesselId == task.VesselId).ToList();
        if (taskStart.HasValue)
        {
            var overlapping = candidates
                .Where(n =>
                {
                    var arrival = NormalizeToUtc(n.EstimatedArrival);
                    var departure = NormalizeToUtc(n.EstimatedDeparture);
                    return arrival <= taskStart.Value && departure >= taskStart.Value;
                })
                .OrderBy(n => n.EstimatedArrival)
                .FirstOrDefault();
            if (overlapping != null) return overlapping;

            // Fallback: pick the visit whose arrival is closest to the task start
            var closest = candidates
                .OrderBy(n => Math.Abs((NormalizeToUtc(n.EstimatedArrival) - taskStart.Value).TotalMinutes))
                .FirstOrDefault();
            if (closest != null) return closest;
        }

        return candidates.FirstOrDefault();
    }

    private static DateTime NormalizeToUtc(DateTime dt)
    {
        return dt.Kind switch
        {
            DateTimeKind.Utc => dt,
            DateTimeKind.Local => dt.ToUniversalTime(),
            _ => DateTime.SpecifyKind(dt, DateTimeKind.Utc)
        };
    }

    private class PrologScheduleResponse
    {
        [JsonPropertyName("status")]
        public string Status { get; set; } = default!;

        [JsonPropertyName("message")]
        public string? Message { get; set; }

        [JsonPropertyName("is_feasible")]
        public bool IsFeasible { get; set; }

        [JsonPropertyName("total_delay_minutes")]
        public double TotalDelayMinutes { get; set; }

        [JsonPropertyName("warnings")]
        public List<string> Warnings { get; set; } = new();

        [JsonPropertyName("schedule")]
        public List<PrologScheduledTask> Schedule { get; set; } = new();

        [JsonPropertyName("algorithm")]
        public string? Algorithm { get; set; }

        [JsonPropertyName("computation_time_seconds")]
        public double? ComputationTimeSeconds { get; set; }

        [JsonPropertyName("strategy_used")]
        public string? StrategyUsed { get; set; }

        [JsonPropertyName("multi_crane_needed")]
        public bool? MultiCraneNeeded { get; set; }

        [JsonPropertyName("metrics")]
        public PrologMetrics? Metrics { get; set; }

        [JsonPropertyName("selection_reason")]
        public string? SelectionReason { get; set; }

        [JsonPropertyName("selection_metrics")]
        public PrologSelectionMetrics? SelectionMetrics { get; set; }

        [JsonPropertyName("selection_policy")]
        public PrologSelectionPolicy? SelectionPolicy { get; set; }
    }

    private class PrologMetrics
    {
        [JsonPropertyName("single_crane")]
        public PrologStrategyMetrics? SingleCrane { get; set; }

        [JsonPropertyName("multi_crane")]
        public PrologStrategyMetrics? MultiCrane { get; set; }

        [JsonPropertyName("comparison")]
        public PrologComparisonMetrics? Comparison { get; set; }
    }

    private class PrologStrategyMetrics
    {
        [JsonPropertyName("total_delay_minutes")]
        public double TotalDelayMinutes { get; set; }

        [JsonPropertyName("crane_hours")]
        public double CraneHours { get; set; }

        [JsonPropertyName("multi_crane_operations")]
        public int MultiCraneOperations { get; set; }

        [JsonPropertyName("computation_time_seconds")]
        public double ComputationTimeSeconds { get; set; }
    }

    private class PrologComparisonMetrics
    {
        [JsonPropertyName("delay_reduction_minutes")]
        public double DelayReductionMinutes { get; set; }

        [JsonPropertyName("delay_reduction_percent")]
        public double DelayReductionPercent { get; set; }

        [JsonPropertyName("crane_hours_increase")]
        public double CraneHoursIncrease { get; set; }

        [JsonPropertyName("strategy_chosen")]
        public string? StrategyChosen { get; set; }
    }

    private class PrologSelectionMetrics
    {
        [JsonPropertyName("vessels")]
        public int Vessels { get; set; }

        [JsonPropertyName("operations")]
        public int Operations { get; set; }

        [JsonPropertyName("cranes")]
        public int Cranes { get; set; }

        [JsonPropertyName("staff")]
        public int Staff { get; set; }

        [JsonPropertyName("storage_areas")]
        public int StorageAreas { get; set; }

        [JsonPropertyName("score")]
        public double Score { get; set; }

        [JsonPropertyName("scale")]
        public string? Scale { get; set; }

        [JsonPropertyName("time_limit_seconds")]
        public double TimeLimitSeconds { get; set; }

        [JsonPropertyName("time_class")]
        public string? TimeClass { get; set; }
    }

    private class PrologSelectionPolicy
    {
        [JsonPropertyName("weights")]
        public PrologSelectionWeights Weights { get; set; } = new();

        [JsonPropertyName("small_max_score")]
        public int SmallMaxScore { get; set; }

        [JsonPropertyName("medium_max_score")]
        public int MediumMaxScore { get; set; }

        [JsonPropertyName("tight_time_limit_seconds")]
        public int TightTimeLimitSeconds { get; set; }

        [JsonPropertyName("relaxed_time_limit_seconds")]
        public int RelaxedTimeLimitSeconds { get; set; }
    }

    private class PrologSelectionWeights
    {
        [JsonPropertyName("vessels")]
        public int Vessels { get; set; }

        [JsonPropertyName("operations")]
        public int Operations { get; set; }

        [JsonPropertyName("cranes")]
        public int Cranes { get; set; }
    }

    private class PrologScheduledTask
    {
        [JsonPropertyName("task_id")]
        public int TaskId { get; set; }

        [JsonPropertyName("container_id")]
        public string? ContainerId { get; set; }

        [JsonPropertyName("vessel_id")]
        public int VesselId { get; set; }

        [JsonPropertyName("dock_id")]
        public int DockId { get; set; }

        [JsonPropertyName("crane_id")]
        public string CraneId { get; set; } = default!;

        [JsonPropertyName("staff_id")]
        public string StaffId { get; set; } = default!;

        [JsonPropertyName("storage_area_id")]
        public int StorageAreaId { get; set; }

        [JsonPropertyName("start_time")]
        public string StartTime { get; set; } = default!;

        [JsonPropertyName("end_time")]
        public string EndTime { get; set; } = default!;

        [JsonPropertyName("operation_type")]
        public string OperationType { get; set; } = default!;

        [JsonPropertyName("delay_minutes")]
        public double DelayMinutes { get; set; }

        [JsonPropertyName("num_cranes_used")]
        public int? NumCranesUsed { get; set; }

        [JsonPropertyName("is_multi_crane")]
        public bool? IsMultiCrane { get; set; }
    }

}
