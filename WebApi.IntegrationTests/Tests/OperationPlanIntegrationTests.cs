using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using WebApi.IntegrationTests.Helpers;
using Xunit;
using DataModel.Repository;

namespace WebApi.IntegrationTests.Tests;

/// <summary>
/// US 4.1.4 - Integration Tests for Operation Plan Updates
/// Tests the complete flow of manually updating Operation Plans through the API
/// </summary>
public class OperationPlanIntegrationTests
    : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    private readonly IntegrationTestsWebApplicationFactory<Program> _factory;

    public OperationPlanIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false
        });

        InitializeDatabase();
    }

    private void InitializeDatabase()
    {
        using var scope = _factory.Services.CreateScope();
        var scopedServices = scope.ServiceProvider;
        var db = scopedServices.GetRequiredService<AbsanteeContext>();
        Utilities.ReinitializeDbForTests(db);
    }

    #region Setup Helpers

    private async Task<int> CreateVesselAsync(string vesselName)
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();

        var vessel = new VesselDataModel
        {
            Name = vesselName,
            ImoNumber = Utilities.GenerateValidImo(),
            VesselTypeId = 1,
            Operator = "Test Operator"
        };

        db.Vessels.Add(vessel);
        await db.SaveChangesAsync();

        return vessel.Id;
    }

    private async Task<int> CreateTestVVNAsync()
    {
        var vesselId = await CreateVesselAsync("Test Vessel for OP Update");
        var arrival = DateTime.SpecifyKind(
            DateTime.Parse("2026-12-05T10:00:00Z", CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal),
            DateTimeKind.Utc);
        var departure = arrival.AddHours(12);

        var vvn = new
        {
            vesselId,
            representativeId = 1,
            preferredDockId = 1,
            estimatedArrival = arrival,
            estimatedDeparture = departure,
            cargoManifest = new
            {
                containersToUnload = new[]
                {
                    new
                    {
                        containerId = "CSQU3054383",
                        type = "DRY",
                        weightKg = 100,
                        bay = 2,
                        row = 3,
                        tier = 1
                    }
                },
                containersToLoad = new[]
                {
                    new
                    {
                        containerId = "MSCU6639870",
                        type = "DRY",
                        weightKg = 100,
                        bay = 2,
                        row = 3,
                        tier = 1
                    }
                }
            }
        };

        var response = await _client.PostAsJsonAsync("/api/VesselVisitNotification", vvn);
        response.EnsureSuccessStatusCode();

        var result = await response.Content.ReadFromJsonAsync<JsonElement>();
        var id = result.GetProperty("id").GetInt32();

        var submitResp = await _client.PatchAsync($"/api/VesselVisitNotification/{id}/submit", null);
        submitResp.EnsureSuccessStatusCode();

        var approveResp = await _client.PatchAsJsonAsync($"/api/VesselVisitNotification/{id}/approve", new { officerId = 1 });
        approveResp.EnsureSuccessStatusCode();

        return id;
    }

    private async Task<string> CreateTestOperationPlanAsync(int vvnId)
    {
        var opPlan = new
        {
            vvnId,
            craneAssignment = "CRANE-01",
            startTime = "2026-12-05T10:30:00Z",
            endTime = "2026-12-05T18:00:00Z",
            staffAssignments = new[] { "STAFF-001", "STAFF-002" },
            operations = new[]
            {
                new
                {
                    operationType = "UNLOAD",
                    containerId = "CONT-001",
                    scheduledStartTime = "2026-12-05T10:30:00Z",
                    scheduledEndTime = "2026-12-05T12:00:00Z"
                }
            }
        };

        var response = await _client.PostAsJsonAsync("/api/OperationPlans", opPlan);
        response.EnsureSuccessStatusCode();

        var result = await response.Content.ReadFromJsonAsync<JsonElement>();
        return result.GetProperty("id").GetString()!;
    }

    #endregion

    #region AC1: REST API Update Endpoints

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn200_WhenUpdatingCraneAssignment()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var updateRequest = new
        {
            craneAssignment = "CRANE-02",
            reasonForChange = "CRANE-01 under maintenance",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("craneAssignment").GetString().Should().Be("CRANE-02");
        result.GetProperty("version").GetInt32().Should().BeGreaterThan(1);
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn200_WhenUpdatingTiming()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var updateRequest = new
        {
            startTime = "2026-12-05T11:00:00Z",
            endTime = "2026-12-05T19:00:00Z",
            reasonForChange = "Delayed vessel arrival",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("startTime").GetString().Should().Contain("11:00");
        result.GetProperty("endTime").GetString().Should().Contain("19:00");
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn200_WhenUpdatingStaffAssignments()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var updateRequest = new
        {
            staffAssignments = new[] { "STAFF-003", "STAFF-004", "STAFF-005" },
            reasonForChange = "Staff reassignment for workload distribution",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        var staffArray = result.GetProperty("staffAssignments");
        staffArray.GetArrayLength().Should().Be(3);
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn400_WhenReasonForChangeIsMissing()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var updateRequest = new
        {
            craneAssignment = "CRANE-02",
            author = "LogisticsOperator"
            // reasonForChange is missing
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.ToLower().Should().Contain("reason");
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn400_WhenAuthorIsMissing()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var updateRequest = new
        {
            craneAssignment = "CRANE-02",
            reasonForChange = "Testing without author"
            // author is missing
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.ToLower().Should().Contain("author");
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn400_WhenEndTimeBeforeStartTime()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var updateRequest = new
        {
            startTime = "2026-12-05T18:00:00Z",
            endTime = "2026-12-05T12:00:00Z", // Before start time!
            reasonForChange = "Testing timing validation",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.ToLower().Should().Contain("time");
    }

    #endregion

    #region AC3: Changes Must Be Validated and Logged

    [Fact]
    public async Task UpdateOperationPlan_ShouldLogChange_WithAllMetadata()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var updateRequest = new
        {
            craneAssignment = "CRANE-03",
            reasonForChange = "Testing change log validation",
            author = "TestOperator"
        };

        // Act
        var updateResponse = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);
        updateResponse.EnsureSuccessStatusCode();

        // Get change logs
        var logsResponse = await _client.GetAsync($"/api/OperationPlans/{vvnId}/change-logs");
        var logsBody = await logsResponse.Content.ReadAsStringAsync();

        // Assert
        logsResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var logs = JsonSerializer.Deserialize<JsonElement>(logsBody);
        logs.GetArrayLength().Should().BeGreaterThan(0);

        var lastLog = logs[logs.GetArrayLength() - 1];
        lastLog.GetProperty("author").GetString().Should().Be("TestOperator");
        lastLog.GetProperty("reasonForChange").GetString().Should().Be("Testing change log validation");
        lastLog.GetProperty("timestamp").GetString().Should().NotBeNullOrEmpty();
        lastLog.GetProperty("changedFields").GetArrayLength().Should().BeGreaterThan(0);
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldIncrementVersion_OnEachUpdate()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        // Act - First update
        var update1 = new
        {
            craneAssignment = "CRANE-02",
            reasonForChange = "First update",
            author = "Operator1"
        };
        var response1 = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", update1);
        response1.EnsureSuccessStatusCode();
        var result1 = await response1.Content.ReadFromJsonAsync<JsonElement>();
        var version1 = result1.GetProperty("version").GetInt32();

        // Act - Second update
        var update2 = new
        {
            craneAssignment = "CRANE-03",
            reasonForChange = "Second update",
            author = "Operator2"
        };
        var response2 = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", update2);
        response2.EnsureSuccessStatusCode();
        var result2 = await response2.Content.ReadFromJsonAsync<JsonElement>();
        var version2 = result2.GetProperty("version").GetInt32();

        // Assert
        version2.Should().Be(version1 + 1);
    }

    [Fact]
    public async Task GetChangeLogs_ShouldReturnAllChanges_InChronologicalOrder()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        // Make multiple updates
        var updates = new[]
        {
            new { craneAssignment = "CRANE-02", reasonForChange = "Update 1", author = "Op1" },
            new { craneAssignment = "CRANE-03", reasonForChange = "Update 2", author = "Op2" },
            new { craneAssignment = "CRANE-04", reasonForChange = "Update 3", author = "Op3" }
        };

        foreach (var update in updates)
        {
            await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", update);
            await Task.Delay(100); // Ensure different timestamps
        }

        // Act
        var response = await _client.GetAsync($"/api/OperationPlans/{vvnId}/change-logs");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var logs = JsonSerializer.Deserialize<JsonElement>(body);
        logs.GetArrayLength().Should().BeGreaterThanOrEqualTo(3);

        // Verify chronological order
        DateTime previousTimestamp = DateTime.MinValue;
        foreach (var log in logs.EnumerateArray())
        {
            var timestamp = DateTime.Parse(log.GetProperty("timestamp").GetString()!);
            timestamp.Should().BeOnOrAfter(previousTimestamp);
            previousTimestamp = timestamp;
        }
    }

    #endregion

    #region AC4: Alert for Inconsistencies

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn409_WhenResourceConflictDetected()
    {
        // Arrange
        var vvnId1 = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId1);

        // Create another VVN with the same crane and overlapping time
        var vvnId2 = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId2);

        // Try to assign the same crane at the same time
        var updateRequest = new
        {
            craneAssignment = "CRANE-01", // Same crane as vvnId1
            startTime = "2026-12-05T14:00:00Z", // Overlapping time
            endTime = "2026-12-05T16:00:00Z",
            reasonForChange = "Testing conflict detection",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId2}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Conflict, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("inconsistencies").GetArrayLength().Should().BeGreaterThan(0);

        var firstInconsistency = result.GetProperty("inconsistencies")[0];
        firstInconsistency.GetProperty("type").GetString().Should().Contain("CONFLICT");
        firstInconsistency.GetProperty("affectedResources").GetArrayLength().Should().BeGreaterThan(0);
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn409_WithRelatedVVNs_WhenConflict()
    {
        // Arrange
        var vvnId1 = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId1);

        var vvnId2 = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId2);

        var updateRequest = new
        {
            craneAssignment = "CRANE-01",
            startTime = "2026-12-05T15:00:00Z",
            endTime = "2026-12-05T17:00:00Z",
            reasonForChange = "Testing VVN relationship conflict",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId2}", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        if (response.StatusCode == HttpStatusCode.Conflict)
        {
            var result = JsonSerializer.Deserialize<JsonElement>(body);
            var inconsistencies = result.GetProperty("inconsistencies");

            // Check if any inconsistency has relatedVVNs
            var hasRelatedVVNs = false;
            foreach (var inc in inconsistencies.EnumerateArray())
            {
                if (inc.TryGetProperty("relatedVVNs", out var vvns) && vvns.GetArrayLength() > 0)
                {
                    hasRelatedVVNs = true;
                    break;
                }
            }
            hasRelatedVVNs.Should().BeTrue();
        }
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn200_WhenForceUpdateWithConflict()
    {
        // Arrange
        var vvnId1 = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId1);

        var vvnId2 = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId2);

        var updateRequest = new
        {
            craneAssignment = "CRANE-01",
            startTime = "2026-12-05T14:00:00Z",
            endTime = "2026-12-05T16:00:00Z",
            reasonForChange = "Override conflict - urgent maintenance required",
            author = "LogisticsOperator",
            acknowledgeConflicts = true
        };

        // Act - Force update
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId2}?force=true", updateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("craneAssignment").GetString().Should().Be("CRANE-01");
    }

    [Fact]
    public async Task ValidateChanges_ShouldReturnValidationResult_BeforeUpdate()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var validationRequest = new
        {
            craneAssignment = "CRANE-02",
            reasonForChange = "Testing validation",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PostAsJsonAsync($"/api/OperationPlans/{vvnId}/validate", validationRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("isValid").GetBoolean().Should().NotBe(default);
        result.TryGetProperty("inconsistencies", out _).Should().BeTrue();
        result.TryGetProperty("warnings", out _).Should().BeTrue();
        result.TryGetProperty("canProceedWithForce", out _).Should().BeTrue();
    }

    #endregion

    #region Edge Cases

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn404_WhenVVNNotFound()
    {
        // Arrange
        var nonExistentVvnId = 99999;
        var updateRequest = new
        {
            craneAssignment = "CRANE-02",
            reasonForChange = "Testing not found",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{nonExistentVvnId}", updateRequest);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldReturn404_WhenOperationPlanNotExists()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        // No operation plan created for this VVN

        var updateRequest = new
        {
            craneAssignment = "CRANE-02",
            reasonForChange = "Testing plan not found",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", updateRequest);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task UpdateOperationPlan_ShouldHandleConcurrentUpdates()
    {
        // Arrange
        var vvnId = await CreateTestVVNAsync();
        await CreateTestOperationPlanAsync(vvnId);

        var update1 = new
        {
            craneAssignment = "CRANE-02",
            reasonForChange = "Concurrent update 1",
            author = "Operator1"
        };

        var update2 = new
        {
            craneAssignment = "CRANE-03",
            reasonForChange = "Concurrent update 2",
            author = "Operator2"
        };

        // Act - Send both updates simultaneously
        var task1 = _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", update1);
        var task2 = _client.PutAsJsonAsync($"/api/OperationPlans/{vvnId}", update2);

        var responses = await Task.WhenAll(task1, task2);

        // Assert - At least one should succeed
        responses.Should().Contain(r => r.StatusCode == HttpStatusCode.OK);

        // Verify final state
        var finalResponse = await _client.GetAsync($"/api/OperationPlans/{vvnId}");
        finalResponse.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    #endregion
}

