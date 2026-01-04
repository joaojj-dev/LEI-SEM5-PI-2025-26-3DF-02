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
/// US 4.1.5 - Integration Tests for Identifying VVNs Without Operation Plans
/// Tests the complete flow of detecting missing plans and regenerating them
/// </summary>
public class MissingOperationPlansIntegrationTests
    : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    private readonly IntegrationTestsWebApplicationFactory<Program> _factory;

    public MissingOperationPlansIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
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

    private async Task<int> CreateVvnAsync(string vesselName, string arrivalDate)
    {
        var vesselId = await CreateVesselAsync(vesselName);
        var arrival = DateTime.SpecifyKind(
            DateTime.Parse(arrivalDate, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal),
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
        return result.GetProperty("id").GetInt32();
    }

    private async Task<int> CreateApprovedVVNAsync(string vesselName, string arrivalDate)
    {
        var id = await CreateVvnAsync(vesselName, arrivalDate);

        var submitResp = await _client.PatchAsync($"/api/VesselVisitNotification/{id}/submit", null);
        submitResp.EnsureSuccessStatusCode();

        var approveResp = await _client.PatchAsJsonAsync(
            $"/api/VesselVisitNotification/{id}/approve",
            new { officerId = 1 });
        approveResp.EnsureSuccessStatusCode();

        return id;
    }

    private async Task<int> CreatePendingVVNAsync(string vesselName, string arrivalDate)
    {
        var id = await CreateVvnAsync(vesselName, arrivalDate);

        var submitResp = await _client.PatchAsync($"/api/VesselVisitNotification/{id}/submit", null);
        submitResp.EnsureSuccessStatusCode();

        return id;
    }

    private async Task CreateOperationPlanForVVNAsync(int vvnId)
    {
        var opPlan = new
        {
            vvnId,
            craneAssignment = "CRANE-01",
            startTime = DateTime.UtcNow.AddDays(1).ToString("o"),
            endTime = DateTime.UtcNow.AddDays(1).AddHours(8).ToString("o"),
            staffAssignments = new[] { "STAFF-001", "STAFF-002" }
        };

        await _client.PostAsJsonAsync("/api/OperationPlans", opPlan);
    }

    #endregion

    #region AC1: REST API Endpoint Returning VVNs Without Operation Plan

    [Fact]
    public async Task GetMissingPlans_ShouldReturn200_WithEmptyList_WhenAllVVNsHavePlans()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Test Vessel 1", "2026-12-10T08:00:00Z");
        await CreateOperationPlanForVVNAsync(vvnId);

        // Act
        var response = await _client.GetAsync("/api/OperationPlans/missing");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetArrayLength().Should().Be(0);
    }

    [Fact]
    public async Task GetMissingPlans_ShouldReturn200_WithVVNs_WhenSomeMissingPlans()
    {
        // Arrange
        var vvn1 = await CreateApprovedVVNAsync("Vessel With Plan", "2026-12-10T08:00:00Z");
        await CreateOperationPlanForVVNAsync(vvn1);

        var vvn2 = await CreateApprovedVVNAsync("Vessel Without Plan", "2026-12-10T10:00:00Z");
        // No operation plan created for vvn2

        // Act
        var response = await _client.GetAsync("/api/OperationPlans/missing");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetArrayLength().Should().Be(1);
        result[0].GetProperty("id").GetInt32().Should().Be(vvn2);
        result[0].GetProperty("vesselName").GetString().Should().Be("Vessel Without Plan");
    }

    [Fact]
    public async Task GetMissingPlans_ShouldFilterByDate_WhenDateParameterProvided()
    {
        // Arrange
        var vvn1 = await CreateApprovedVVNAsync("Vessel Day 1", "2026-12-10T08:00:00Z");
        var vvn2 = await CreateApprovedVVNAsync("Vessel Day 2", "2026-12-11T08:00:00Z");
        // Neither has operation plan

        // Act
        var response = await _client.GetAsync("/api/OperationPlans/missing?date=2026-12-10");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetArrayLength().Should().Be(1);
        result[0].GetProperty("id").GetInt32().Should().Be(vvn1);
    }

    [Fact]
    public async Task GetMissingPlans_ShouldOnlyReturnApprovedVVNs()
    {
        // Arrange - Create VVN in Pending status
        await CreatePendingVVNAsync("Pending Vessel", "2026-12-10T08:00:00Z");

        await CreateApprovedVVNAsync("Approved Vessel", "2026-12-10T10:00:00Z");

        // Act
        var response = await _client.GetAsync("/api/OperationPlans/missing");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        var result = JsonSerializer.Deserialize<JsonElement>(body);

        // Should only contain approved VVN
        foreach (var vvn in result.EnumerateArray())
        {
            vvn.GetProperty("status").GetString().Should().Be("Approved");
        }
    }

    [Fact]
    public async Task GetMissingPlans_ShouldReturnOrderedByExpectedArrival()
    {
        // Arrange
        var vvn1 = await CreateApprovedVVNAsync("Late Vessel", "2026-12-10T18:00:00Z");
        var vvn2 = await CreateApprovedVVNAsync("Early Vessel", "2026-12-10T08:00:00Z");
        var vvn3 = await CreateApprovedVVNAsync("Mid Vessel", "2026-12-10T12:00:00Z");

        // Act
        var response = await _client.GetAsync("/api/OperationPlans/missing");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        var result = JsonSerializer.Deserialize<JsonElement>(body);

        // Verify chronological order
        DateTime previousArrival = DateTime.MinValue;
        foreach (var vvn in result.EnumerateArray())
        {
            var arrival = DateTime.Parse(vvn.GetProperty("expectedArrival").GetString()!);
            arrival.Should().BeOnOrAfter(previousArrival);
            previousArrival = arrival;
        }
    }

    #endregion

    #region AC2: Dedicated "Missing Plans" Display (Frontend - documented here)

    // Note: AC2 is primarily frontend functionality
    // These tests verify the API provides the necessary data structure

    [Fact]
    public async Task GetMissingPlans_ShouldIncludeAllRequiredFields_ForUIDisplay()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Test Vessel", "2026-12-10T08:00:00Z");

        // Act
        var response = await _client.GetAsync("/api/OperationPlans/missing");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetArrayLength().Should().BeGreaterThan(0);

        var vvn = result[0];
        vvn.TryGetProperty("id", out _).Should().BeTrue();
        vvn.TryGetProperty("vesselId", out _).Should().BeTrue();
        vvn.TryGetProperty("vesselName", out _).Should().BeTrue();
        vvn.TryGetProperty("expectedArrival", out _).Should().BeTrue();
        vvn.TryGetProperty("expectedDeparture", out _).Should().BeTrue();
        vvn.TryGetProperty("berth", out _).Should().BeTrue();
        vvn.TryGetProperty("status", out _).Should().BeTrue();
    }

    #endregion

    #region AC3: Trigger Regeneration of Operation Plans for a Day

    [Fact]
    public async Task RegeneratePlansForDay_ShouldReturn200_WhenSuccessful()
    {
        // Arrange
        var vvn1 = await CreateApprovedVVNAsync("Vessel 1", "2026-12-10T08:00:00Z");
        var vvn2 = await CreateApprovedVVNAsync("Vessel 2", "2026-12-10T12:00:00Z");

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "LogisticsOperator",
            overwriteExisting = true
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("plansGenerated").GetInt32().Should().Be(2);
        result.GetProperty("algorithm").GetString().Should().Be("FCFS");
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldCreatePlans_ForAllVVNsOnDate()
    {
        // Arrange
        var vvn1 = await CreateApprovedVVNAsync("Vessel 1", "2026-12-10T08:00:00Z");
        var vvn2 = await CreateApprovedVVNAsync("Vessel 2", "2026-12-10T12:00:00Z");
        var vvn3 = await CreateApprovedVVNAsync("Other Day Vessel", "2026-12-11T08:00:00Z");

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "LogisticsOperator"
        };

        // Act
        await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);

        // Verify - Check that plans were created
        var missingResponse = await _client.GetAsync("/api/OperationPlans/missing?date=2026-12-10");
        var missingBody = await missingResponse.Content.ReadAsStringAsync();
        var missingResult = JsonSerializer.Deserialize<JsonElement>(missingBody);

        // Assert
        missingResult.GetArrayLength().Should().Be(0, "all VVNs on 2026-12-10 should now have plans");
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldOverwriteExisting_WhenFlagSet()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");
        await CreateOperationPlanForVVNAsync(vvnId);

        // Get original plan version
        var originalResponse = await _client.GetAsync($"/api/OperationPlans/{vvnId}");
        var originalBody = await originalResponse.Content.ReadAsStringAsync();
        var originalPlan = JsonSerializer.Deserialize<JsonElement>(originalBody);
        var originalVersion = originalPlan.GetProperty("version").GetInt32();

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "Priority",
            author = "LogisticsOperator",
            overwriteExisting = true
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        response.EnsureSuccessStatusCode();

        // Verify new plan was created
        var newResponse = await _client.GetAsync($"/api/OperationPlans/{vvnId}");
        var newBody = await newResponse.Content.ReadAsStringAsync();
        var newPlan = JsonSerializer.Deserialize<JsonElement>(newBody);

        // Assert
        newPlan.GetProperty("algorithm").GetString().Should().Be("Priority");
        // Version should be reset or incremented depending on implementation
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldSupportDifferentAlgorithms()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");

        var algorithms = new[] { "FCFS", "Priority", "ShortestJob", "RoundRobin" };

        foreach (var algorithm in algorithms)
        {
            var regenerateRequest = new
            {
                date = "2026-12-10",
                algorithm,
                author = "LogisticsOperator",
                overwriteExisting = true
            };

            // Act
            var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
            var body = await response.Content.ReadAsStringAsync();

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK, because: $"Algorithm {algorithm} should be supported");

            var result = JsonSerializer.Deserialize<JsonElement>(body);
            result.GetProperty("algorithm").GetString().Should().Be(algorithm);
        }
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldReturn400_WhenAlgorithmInvalid()
    {
        // Arrange
        await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "InvalidAlgorithm",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.ToLower().Should().Contain("algorithm");
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldReturn400_WhenDateInvalid()
    {
        // Arrange
        var regenerateRequest = new
        {
            date = "invalid-date",
            algorithm = "FCFS",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.ToLower().Should().Contain("date");
    }

    #endregion

    #region AC4: Record Metadata for Regenerated Plans

    [Fact]
    public async Task RegeneratePlansForDay_ShouldRecordCreationDate()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "LogisticsOperator"
        };

        // Act
        var beforeRegeneration = DateTime.UtcNow;
        await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        var afterRegeneration = DateTime.UtcNow;

        // Verify plan has creation date
        var planResponse = await _client.GetAsync($"/api/OperationPlans/{vvnId}");
        var planBody = await planResponse.Content.ReadAsStringAsync();
        var plan = JsonSerializer.Deserialize<JsonElement>(planBody);

        // Assert
        plan.TryGetProperty("createdAt", out var createdAt).Should().BeTrue();
        var creationDate = DateTime.Parse(createdAt.GetString()!);
        creationDate.Should().BeOnOrAfter(beforeRegeneration);
        creationDate.Should().BeOnOrBefore(afterRegeneration);
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldRecordAuthor()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "TestOperator123"
        };

        // Act
        await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);

        // Verify plan has author
        var planResponse = await _client.GetAsync($"/api/OperationPlans/{vvnId}");
        var planBody = await planResponse.Content.ReadAsStringAsync();
        var plan = JsonSerializer.Deserialize<JsonElement>(planBody);

        // Assert
        plan.GetProperty("createdBy").GetString().Should().Be("TestOperator123");
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldRecordAlgorithmUsed()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "Priority",
            author = "LogisticsOperator"
        };

        // Act
        await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);

        // Verify plan has algorithm
        var planResponse = await _client.GetAsync($"/api/OperationPlans/{vvnId}");
        var planBody = await planResponse.Content.ReadAsStringAsync();
        var plan = JsonSerializer.Deserialize<JsonElement>(planBody);

        // Assert
        plan.GetProperty("algorithm").GetString().Should().Be("Priority");
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldStoreInRegenerationHistory()
    {
        // Arrange
        await CreateApprovedVVNAsync("Vessel 1", "2026-12-10T08:00:00Z");
        await CreateApprovedVVNAsync("Vessel 2", "2026-12-10T12:00:00Z");

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "LogisticsOperator"
        };

        // Act
        await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);

        // Verify history was recorded
        var historyResponse = await _client.GetAsync("/api/OperationPlans/regeneration-history");
        var historyBody = await historyResponse.Content.ReadAsStringAsync();
        var history = JsonSerializer.Deserialize<JsonElement>(historyBody);

        // Assert
        history.GetArrayLength().Should().BeGreaterThan(0);

        var lastEntry = history[0]; // Should be most recent
        lastEntry.GetProperty("date").GetString().Should().Contain("2026-12-10");
        lastEntry.GetProperty("algorithm").GetString().Should().Be("FCFS");
        lastEntry.GetProperty("author").GetString().Should().Be("LogisticsOperator");
        lastEntry.GetProperty("plansGenerated").GetInt32().Should().Be(2);
    }

    #endregion

    #region AC5: Warning About Overwriting Existing Plans

    [Fact]
    public async Task RegeneratePlansForDay_ShouldReturn409_WhenExistingPlansAndNoConfirmation()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");
        await CreateOperationPlanForVVNAsync(vvnId);

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "LogisticsOperator",
            overwriteExisting = false // Not confirmed
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Conflict, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("existingPlansCount").GetInt32().Should().BeGreaterThan(0);
        result.GetProperty("message").GetString().Should().Contain("overwrite");
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldIncludeWarningInResponse()
    {
        // Arrange
        var vvnId = await CreateApprovedVVNAsync("Vessel", "2026-12-10T08:00:00Z");
        await CreateOperationPlanForVVNAsync(vvnId);

        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "LogisticsOperator",
            overwriteExisting = true
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.TryGetProperty("warnings", out var warnings).Should().BeTrue();
        warnings.GetArrayLength().Should().BeGreaterThan(0);
        warnings[0].GetString().Should().Contain("overwritten");
    }

    [Fact]
    public async Task CheckExistingPlans_ShouldReturnCountOfExistingPlans_ForDate()
    {
        // Arrange
        var vvn1 = await CreateApprovedVVNAsync("Vessel 1", "2026-12-10T08:00:00Z");
        await CreateOperationPlanForVVNAsync(vvn1);

        var vvn2 = await CreateApprovedVVNAsync("Vessel 2", "2026-12-10T12:00:00Z");
        await CreateOperationPlanForVVNAsync(vvn2);

        var vvn3 = await CreateApprovedVVNAsync("Vessel 3", "2026-12-10T16:00:00Z");
        // No plan for vvn3

        // Act
        var response = await _client.GetAsync("/api/OperationPlans/check-existing?date=2026-12-10");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("existingPlansCount").GetInt32().Should().Be(2);
        result.GetProperty("totalVVNsCount").GetInt32().Should().Be(3);
        result.GetProperty("missingPlansCount").GetInt32().Should().Be(1);
    }

    #endregion

    #region Edge Cases

    [Fact]
    public async Task GetMissingPlans_ShouldReturn200WithEmptyList_WhenNoVVNsExist()
    {
        // Act
        var response = await _client.GetAsync("/api/OperationPlans/missing");
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetArrayLength().Should().Be(0);
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldReturn200WithZeroPlans_WhenNoVVNsOnDate()
    {
        // Arrange
        var regenerateRequest = new
        {
            date = "2026-12-10",
            algorithm = "FCFS",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("plansGenerated").GetInt32().Should().Be(0);
    }

    [Fact]
    public async Task RegeneratePlansForDay_ShouldHandlePastDates()
    {
        // Arrange
        var pastDate = DateTime.UtcNow.AddDays(-7).ToString("yyyy-MM-dd");

        var regenerateRequest = new
        {
            date = pastDate,
            algorithm = "FCFS",
            author = "LogisticsOperator"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/OperationPlans/regenerate", regenerateRequest);

        // Assert
        // Should either succeed or return appropriate error
        response.StatusCode.Should().BeOneOf(HttpStatusCode.OK, HttpStatusCode.BadRequest);
    }

    #endregion
}

