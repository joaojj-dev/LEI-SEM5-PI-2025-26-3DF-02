using System;
using System.Net;
using System.Net.Http.Json;
using Application.DTO.Dock;
using Application.DTO.VesselType;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using System.Text.Json;
using Xunit;

namespace WebApi.IntegrationTests.Tests;

public class DockIntegrationTest : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public DockIntegrationTest(IntegrationTestsWebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false
        });
    }

    
    public async Task GetAll_WhenCalled_ShouldReturnOkAndJson()
    {
        var response = await _client.GetAsync("/api/dock");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        response.Content.Headers.ContentType!.ToString()
            .Should().Be("application/json; charset=utf-8");
    }

    [Fact]
    public async Task GetById_ExistingId_ShouldReturnOk()
    {
        var vesselTypeName = $"Container Ship {Guid.NewGuid():N}".Substring(0, 20);
        // First create vessel types that the dock will reference
        var vesselTypeDto = new CreateVesselTypeDto(
            vesselTypeName,
            "Large container vessel",
            150000,
            20,
            15,
            10,
            400.0,
            450.0,
            8,
            60000.0,
            12000
        );

        var vesselTypeResponse = await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);
        vesselTypeResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        // Now create a dock
        var dockDto = new CreateDockDto
        {
            Name = "Dock A1",
            Location = "North Terminal",
            Length = 300.0,
            Depth = 15.0,
            MaxDraft = 12.0,
            AllowedVesselTypeNames = new List<string> { vesselTypeName }
        };

        var createResponse = await _client.PostAsJsonAsync("/api/dock", dockDto);
        var json = await createResponse.Content.ReadAsStringAsync();
        var jsonDoc = JsonDocument.Parse(json);
        var dockId = jsonDoc.RootElement.GetProperty("id").GetInt32();

        // Now get the dock by ID
        var getResponse = await _client.GetAsync($"/api/dock/{dockId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var fetchedJson = await getResponse.Content.ReadAsStringAsync();
        var fetchedDoc = JsonDocument.Parse(fetchedJson);
        var name = fetchedDoc.RootElement.GetProperty("name").GetString();
        name.Should().Be("Dock A1");
        var location = fetchedDoc.RootElement.GetProperty("location").GetString();
        location.Should().Be("North Terminal");
        var allowedVesselTypeNames = fetchedDoc.RootElement.GetProperty("allowedVesselTypeNames").EnumerateArray().Select(x => x.GetString()).ToList();
        allowedVesselTypeNames.Should().Contain(vesselTypeName);
    }

    [Fact]
    public async Task GetById_NonExistingId_ShouldReturnNotFound()
    {
        var response = await _client.GetAsync("/api/dock/9999");
        var body = await response.Content.ReadAsStringAsync();

        response.StatusCode.Should().Be(HttpStatusCode.NotFound, because: body);
        body.Should().Contain("not found");
    }

    [Fact]
    public async Task Create_ValidDock_ShouldReturnCreated()
    {
        // Create vessel type first
        var vesselTypeDto = new CreateVesselTypeDto(
            "Bulk Carrier",
            "Bulk cargo vessel",
            80000,
            12,
            8,
            6,
            250.0,
            280.0,
            4,
            25000.0,
            6000
        );

        var vesselTypeResponse = await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);
        vesselTypeResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        // Create dock
        var dockDto = new CreateDockDto
        {
            Name = "Dock B2",
            Location = "South Terminal",
            Length = 250.0,
            Depth = 12.0,
            MaxDraft = 10.0,
            AllowedVesselTypeNames = new List<string> { "Bulk Carrier" }
        };

        var response = await _client.PostAsJsonAsync("/api/dock", dockDto);
        var body = await response.Content.ReadAsStringAsync();

        response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
        body.Should().Contain("Dock B2");
        body.Should().Contain("South Terminal");
        body.Should().Contain("Bulk Carrier");
    }

    [Fact]
    public async Task Create_InvalidVesselTypeName_ShouldReturnBadRequest()
    {
        var dockDto = new CreateDockDto
        {
            Name = "Dock C3",
            Location = "East Terminal",
            Length = 200.0,
            Depth = 10.0,
            MaxDraft = 8.0,
            AllowedVesselTypeNames = new List<string> { "NonExistentVesselType" }
        };

        var response = await _client.PostAsJsonAsync("/api/dock", dockDto);
        var body = await response.Content.ReadAsStringAsync();

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.Should().Contain("do not exist");
    }

    [Fact]
    public async Task Create_EmptyVesselTypeList_ShouldReturnBadRequest()
    {
        var dockDto = new CreateDockDto
        {
            Name = "Dock D4",
            Location = "West Terminal",
            Length = 180.0,
            Depth = 9.0,
            MaxDraft = 7.0,
            AllowedVesselTypeNames = new List<string>() // Empty list
        };

        var response = await _client.PostAsJsonAsync("/api/dock", dockDto);
        var body = await response.Content.ReadAsStringAsync();

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.Should().Contain("At least one vessel type name must be specified");
    }

    [Fact]
    public async Task Create_InvalidData_ShouldReturnBadRequest()
    {
        // Create vessel type first
        var vesselTypeDto = new CreateVesselTypeDto(
            "Test Vessel",
            "Test vessel type",
            50000,
            10,
            5,
            5,
            200.0,
            220.0,
            3,
            15000.0,
            3000
        );

        var vesselTypeResponse = await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);
        vesselTypeResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var invalidDockDto = new CreateDockDto
        {
            Name = "", // Empty name
            Location = "", // Empty location
            Length = -10.0, // Negative length
            Depth = -5.0, // Negative depth
            MaxDraft = -8.0, // Negative max draft
            AllowedVesselTypeNames = new List<string> { "Test Vessel" }
        };

        var response = await _client.PostAsJsonAsync("/api/dock", invalidDockDto);
        var body = await response.Content.ReadAsStringAsync();

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
    }

    [Fact]
    public async Task Update_ExistingDock_ShouldReturnOk()
    {
        // Create vessel types first
        var vesselType1Dto = new CreateVesselTypeDto(
            "Tanker",
            "Oil tanker",
            100000,
            15,
            10,
            8,
            300.0,
            320.0,
            5,
            35000.0,
            8000
        );

        var vesselType2Dto = new CreateVesselTypeDto(
            "Cargo Ship",
            "General cargo ship",
            60000,
            10,
            6,
            5,
            180.0,
            200.0,
            3,
            18000.0,
            4000
        );

        await _client.PostAsJsonAsync("/api/vessel-type", vesselType1Dto);
        await _client.PostAsJsonAsync("/api/vessel-type", vesselType2Dto);

        // Create dock
        var createDockDto = new CreateDockDto
        {
            Name = "Update Test Dock",
            Location = "Test Terminal",
            Length = 220.0,
            Depth = 11.0,
            MaxDraft = 9.0,
            AllowedVesselTypeNames = new List<string> { "Tanker" }
        };

        var createResponse = await _client.PostAsJsonAsync("/api/dock", createDockDto);
        createResponse.StatusCode.Should().Be(HttpStatusCode.Created);
        var createBody = await createResponse.Content.ReadAsStringAsync();
        var json = await createResponse.Content.ReadAsStringAsync();
        var jsonDoc = JsonDocument.Parse(json);
        var dockId = jsonDoc.RootElement.GetProperty("id").GetInt32();

        // Update dock
        var updateDockDto = new UpdateDockDto
        {
            Name = "Updated Dock",
            Location = "Updated Terminal",
            Length = 240.0,
            Depth = 12.0,
            MaxDraft = 10.0,
            AllowedVesselTypeNames = new List<string> { "Tanker", "Cargo Ship" }
        };

        var updateResponse = await _client.PutAsJsonAsync($"/api/dock/{dockId}", updateDockDto);
        updateResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var updatedJson = await updateResponse.Content.ReadAsStringAsync();
        var updatedDoc = JsonDocument.Parse(updatedJson);
        var name = updatedDoc.RootElement.GetProperty("name").GetString();
        name.Should().Be("Updated Dock");
        var location = updatedDoc.RootElement.GetProperty("location").GetString();
        location.Should().Be("Updated Terminal");
        var allowedVesselTypeNames = updatedDoc.RootElement.GetProperty("allowedVesselTypeNames").EnumerateArray().Select(x => x.GetString()).ToList();
        allowedVesselTypeNames.Should().Contain(new[] { "Tanker", "Cargo Ship" });
    }

    [Fact]
    public async Task Update_NonExistingId_ShouldReturnNotFound()
    {
        // Ensure a valid vessel type exists so vessel-type validation doesn't block the not-found scenario
        var vesselTypeDto = new CreateVesselTypeDto(
            "MSC Vessel",
            "Vessel type used only for this non-existing dock update test",
            50000,
            10,
            5,
            5,
            200.0,
            220.0,
            3,
            15000.0,
            3000
        );

        var vtResponse = await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);
        vtResponse.StatusCode.Should().Be(HttpStatusCode.Created);

        var updateDockDto = new UpdateDockDto
        {
            Name = "Non Existing",
            Location = "Nowhere",
            Length = 100.0,
            Depth = 5.0,
            MaxDraft = 4.0,
            AllowedVesselTypeNames = new List<string> { "MSC Vessel" }
        };

        var response = await _client.PutAsJsonAsync("/api/dock/9999", updateDockDto);
        var body = await response.Content.ReadAsStringAsync();

        response.StatusCode.Should().Be(HttpStatusCode.NotFound, because: body);
        body.Should().Contain("not found");
    }

    [Fact]
    public async Task Update_InvalidVesselTypeName_ShouldReturnBadRequest()
    {
        // Create vessel type and dock first
        var vesselTypeDto = new CreateVesselTypeDto(
            "Valid Type Update Test",
            "Valid vessel type for update test",
            40000,
            8,
            4,
            4,
            150.0,
            170.0,
            2,
            12000.0,
            2500
        );

        await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);

        var createDockDto = new CreateDockDto
        {
            Name = "Test Dock Update",
            Location = "Test Location Update",
            Length = 160.0,
            Depth = 8.0,
            MaxDraft = 6.0,
            AllowedVesselTypeNames = new List<string> { "Valid Type Update Test" }
        };

        var createResponse = await _client.PostAsJsonAsync("/api/dock", createDockDto);
        var json = await createResponse.Content.ReadAsStringAsync();
        var jsonDoc = JsonDocument.Parse(json);
        var dockId = jsonDoc.RootElement.GetProperty("id").GetInt32();

        // Ensure the dock exists
        var getResponse = await _client.GetAsync($"/api/dock/{dockId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        // Try to update with invalid vessel type
        var updateDockDto = new UpdateDockDto
        {
            Name = "Updated Test Dock",
            Location = "Updated Location",
            Length = 170.0,
            Depth = 9.0,
            MaxDraft = 7.0,
            AllowedVesselTypeNames = new List<string> { "Invalid Type" }
        };

        var updateResponse = await _client.PutAsJsonAsync($"/api/dock/{dockId}", updateDockDto);
        var body = await updateResponse.Content.ReadAsStringAsync();

        updateResponse.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        body.Should().Contain("do not exist");
    }

    [Fact]
    public async Task Delete_ExistingDock_ShouldReturnNoContent()
    {
        // Create vessel type and dock first
        var vesselTypeDto = new CreateVesselTypeDto(
            "Delete Test Type",
            "Type for delete test",
            30000,
            6,
            3,
            3,
            120.0,
            140.0,
            2,
            8000.0,
            1500
        );

        await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);

        var createDockDto = new CreateDockDto
        {
            Name = "Delete Test Dock",
            Location = "Delete Terminal",
            Length = 140.0,
            Depth = 7.0,
            MaxDraft = 5.0,
            AllowedVesselTypeNames = new List<string> { "Delete Test Type" }
        };

        var createResponse = await _client.PostAsJsonAsync("/api/dock", createDockDto);
        var json = await createResponse.Content.ReadAsStringAsync();
        var jsonDoc = JsonDocument.Parse(json);
        var dockId = jsonDoc.RootElement.GetProperty("id").GetInt32();

        // Delete the dock
        var deleteResponse = await _client.DeleteAsync($"/api/dock/{dockId}");
        deleteResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);

        // Verify it's gone
        var getResponse = await _client.GetAsync($"/api/dock/{dockId}");
        getResponse.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Delete_NonExistingId_ShouldReturnNotFound()
    {
        var response = await _client.DeleteAsync("/api/dock/9999");
        var body = await response.Content.ReadAsStringAsync();

        response.StatusCode.Should().Be(HttpStatusCode.NotFound, because: body);
        body.Should().Contain("not found");
    }

    [Fact]
    public async Task Search_ByName_ShouldReturnFilteredResults()
    {
        // Create vessel type
        var vesselTypeDto = new CreateVesselTypeDto(
            "Search Test Type",
            "Type for search test",
            35000,
            7,
            4,
            4,
            130.0,
            150.0,
            2,
            9000.0,
            1800
        );

        await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);

        // Create dock
        var createDockDto = new CreateDockDto
        {
            Name = "Searchable Dock",
            Location = "Search Terminal",
            Length = 150.0,
            Depth = 8.0,
            MaxDraft = 6.0,
            AllowedVesselTypeNames = new List<string> { "Search Test Type" }
        };

        await _client.PostAsJsonAsync("/api/dock", createDockDto);

        // Search by name
        var searchResponse = await _client.GetAsync("/api/dock/search?name=Searchable");
        searchResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var resultsJson = await searchResponse.Content.ReadAsStringAsync();
        var resultsDoc = JsonDocument.Parse(resultsJson);
        var results = resultsDoc.RootElement.EnumerateArray().ToList();
        results.Should().HaveCountGreaterThan(0);

        var firstResult = results.First();
        var name = firstResult.GetProperty("name").GetString();
        name.Should().Contain("Searchable");
    }

    [Fact]
    public async Task Search_ByLocation_ShouldReturnFilteredResults()
    {
        // Create vessel type
        var vesselTypeDto = new CreateVesselTypeDto(
            "Location Search Type",
            "Type for location search",
            45000,
            9,
            5,
            5,
            160.0,
            180.0,
            3,
            13000.0,
            2800
        );

        await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);

        // Create dock
        var createDockDto = new CreateDockDto
        {
            Name = "Location Dock",
            Location = "Unique Location",
            Length = 170.0,
            Depth = 9.0,
            MaxDraft = 7.0,
            AllowedVesselTypeNames = new List<string> { "Location Search Type" }
        };

        await _client.PostAsJsonAsync("/api/dock", createDockDto);

        // Search by location
        var searchResponse = await _client.GetAsync("/api/dock/search?location=Unique");
        searchResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var resultsJson = await searchResponse.Content.ReadAsStringAsync();
        var resultsDoc = JsonDocument.Parse(resultsJson);
        var results = resultsDoc.RootElement.EnumerateArray().ToList();
        results.Should().HaveCountGreaterThan(0);

        var firstResult = results.First();
        var location = firstResult.GetProperty("location").GetString();
        location.Should().Contain("Unique");
    }

    [Fact]
    public async Task Search_ByVesselTypeName_ShouldReturnFilteredResults()
    {
        // Create vessel type
        var vesselTypeDto = new CreateVesselTypeDto(
            "Unique Vessel Type",
            "Unique type for search",
            55000,
            11,
            7,
            6,
            190.0,
            210.0,
            4,
            16000.0,
            3500
        );

        await _client.PostAsJsonAsync("/api/vessel-type", vesselTypeDto);

        // Create dock
        var createDockDto = new CreateDockDto
        {
            Name = "Vessel Type Dock",
            Location = "Type Terminal",
            Length = 190.0,
            Depth = 10.0,
            MaxDraft = 8.0,
            AllowedVesselTypeNames = new List<string> { "Unique Vessel Type" }
        };

        await _client.PostAsJsonAsync("/api/dock", createDockDto);

        // Search by vessel type name
        var searchResponse = await _client.GetAsync("/api/dock/search?vesselTypeName=Unique");
        searchResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var resultsJson = await searchResponse.Content.ReadAsStringAsync();
        var resultsDoc = JsonDocument.Parse(resultsJson);
        var results = resultsDoc.RootElement.EnumerateArray().ToList();
        results.Should().HaveCountGreaterThan(0);

        var firstResult = results.First();
        var allowedVesselTypeNames = firstResult.GetProperty("allowedVesselTypeNames").EnumerateArray().Select(x => x.GetString()).ToList();
        allowedVesselTypeNames.Should().Contain("Unique Vessel Type");
    }
}
