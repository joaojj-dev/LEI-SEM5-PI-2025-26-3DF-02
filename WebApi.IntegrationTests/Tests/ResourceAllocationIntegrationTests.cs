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
/// US 4.1.6 - Integration Tests for Resource Allocation Query
/// Tests the complete flow of querying resource allocation time through the API
///
/// ⚠️ IMPORTANT: These tests are SKIPPED because the endpoints are not yet implemented.
/// To activate these tests, implement the controllers and remove [Fact(Skip = "...")].
/// </summary>
public class ResourceAllocationIntegrationTests
    : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    private readonly IntegrationTestsWebApplicationFactory<Program> _factory;

    public ResourceAllocationIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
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

    #region AC1: REST API Aggregating Operation Plan Data

    [Fact(Skip = "API endpoint /api/resources/allocation not yet implemented")]
    public async Task GetResourceAllocation_ShouldReturn200_WithCraneData()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("resourceType").GetString().Should().Be("crane");
        result.GetProperty("resourceId").GetString().Should().Be("CRANE-01");
        result.GetProperty("totalAllocatedTime").GetDouble().Should().BeGreaterThanOrEqualTo(0);
        result.GetProperty("operationCount").GetInt32().Should().BeGreaterThanOrEqualTo(0);
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldReturn200_WithDockData()
    {
        // Arrange
        var resourceType = "dock";
        var resourceId = "DOCK-1";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("resourceType").GetString().Should().Be("dock");
        result.GetProperty("resourceId").GetString().Should().Be("DOCK-1");
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldReturn200_WithStaffData()
    {
        // Arrange
        var resourceType = "staff";
        var resourceId = "STAFF-001";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("resourceType").GetString().Should().Be("staff");
        result.GetProperty("resourceId").GetString().Should().Be("STAFF-001");
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldIncludeTotalAllocatedTime()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.TryGetProperty("totalAllocatedTime", out var totalTime).Should().BeTrue();
        totalTime.GetDouble().Should().BeGreaterThanOrEqualTo(0);
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldIncludeOperationCount()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.TryGetProperty("operationCount", out var count).Should().BeTrue();
        count.GetInt32().Should().BeGreaterThanOrEqualTo(0);
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldFilterByDateRange()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-01";
        var endDate = "2026-12-10";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("period").GetProperty("startDate").GetString().Should().Contain("2026-12-01");
        result.GetProperty("period").GetProperty("endDate").GetString().Should().Contain("2026-12-10");
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldOnlyIncludeSavedPlans()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        // Verify data only includes saved plans (implementation detail)
        result.TryGetProperty("onlySavedPlans", out var savedOnly).Should().BeTrue();
        savedOnly.GetBoolean().Should().BeTrue();
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldReturn400_WhenResourceTypeInvalid()
    {
        // Arrange
        var resourceType = "invalid-type";
        var resourceId = "TEST-001";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.ToLower().Should().Contain("resource type");
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldReturn400_WhenDateRangeInvalid()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-31";
        var endDate = "2026-12-01"; // End before start

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.ToLower().Should().Contain("date");
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldReturn404_WhenResourceNotFound()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "NON-EXISTENT-CRANE";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    #endregion

    #region AC2: Summary Table Data

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetAllResourcesAllocation_ShouldReturn200_WithSummaryData()
    {
        // Arrange
        var resourceType = "crane";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation/summary?type={resourceType}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.ValueKind.Should().Be(JsonValueKind.Array);

        if (result.GetArrayLength() > 0)
        {
            var firstItem = result[0];
            firstItem.TryGetProperty("resourceId", out _).Should().BeTrue();
            firstItem.TryGetProperty("totalAllocatedTime", out _).Should().BeTrue();
            firstItem.TryGetProperty("operationCount", out _).Should().BeTrue();
        }
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetAllResourcesAllocation_ShouldIncludeUtilizationRate()
    {
        // Arrange
        var resourceType = "crane";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation/summary?type={resourceType}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        if (result.GetArrayLength() > 0)
        {
            var firstItem = result[0];
            firstItem.TryGetProperty("utilizationRate", out var rate).Should().BeTrue();
            rate.GetDouble().Should().BeInRange(0, 100);
        }
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetAllResourcesAllocation_ShouldSupportMultipleResourceTypes()
    {
        // Test for cranes
        var responseCranes = await _client.GetAsync(
            "/api/resources/allocation/summary?type=crane&startDate=2026-12-01&endDate=2026-12-31"
        );
        responseCranes.StatusCode.Should().Be(HttpStatusCode.OK);

        // Test for docks
        var responseDocks = await _client.GetAsync(
            "/api/resources/allocation/summary?type=dock&startDate=2026-12-01&endDate=2026-12-31"
        );
        responseDocks.StatusCode.Should().Be(HttpStatusCode.OK);

        // Test for staff
        var responseStaff = await _client.GetAsync(
            "/api/resources/allocation/summary?type=staff&startDate=2026-12-01&endDate=2026-12-31"
        );
        responseStaff.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    #endregion

    #region Additional Features

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldIncludeWorkloadDistribution()
    {
        // Arrange
        var resourceType = "crane";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation/summary?type={resourceType}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        if (result.GetArrayLength() > 0)
        {
            var firstItem = result[0];
            firstItem.TryGetProperty("workloadStatus", out _).Should().BeTrue();
            // Status could be: "Normal", "Overloaded", "Underutilized"
        }
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldSupportExport()
    {
        // Arrange
        var resourceType = "crane";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";
        var format = "csv";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation/export?type={resourceType}&startDate={startDate}&endDate={endDate}&format={format}"
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        response.Content.Headers.ContentType?.MediaType.Should().Contain("csv");
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldIncludeBreakdownByVVN()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";
        var includeBreakdown = true;

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}&includeBreakdown={includeBreakdown}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.TryGetProperty("breakdown", out var breakdown).Should().BeTrue();
        breakdown.ValueKind.Should().Be(JsonValueKind.Array);
    }

    #endregion

    #region Edge Cases

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldReturnZero_WhenNoOperations()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "UNUSED-CRANE";
        var startDate = "2026-12-01";
        var endDate = "2026-12-31";

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );
        var body = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = JsonSerializer.Deserialize<JsonElement>(body);
        result.GetProperty("totalAllocatedTime").GetDouble().Should().Be(0);
        result.GetProperty("operationCount").GetInt32().Should().Be(0);
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldHandleLargeDataSets()
    {
        // Arrange - Large date range
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-01-01";
        var endDate = "2026-12-31"; // Full year

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        // Should complete in reasonable time (performance test)
    }

    [Fact(Skip = "API endpoint not yet implemented")]
    public async Task GetResourceAllocation_ShouldHandleSameDayRange()
    {
        // Arrange
        var resourceType = "crane";
        var resourceId = "CRANE-01";
        var startDate = "2026-12-15";
        var endDate = "2026-12-15"; // Same day

        // Act
        var response = await _client.GetAsync(
            $"/api/resources/allocation?type={resourceType}&id={resourceId}&startDate={startDate}&endDate={endDate}"
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    #endregion
}

