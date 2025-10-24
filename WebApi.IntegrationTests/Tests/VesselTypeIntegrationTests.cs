using System.Net;
using System.Net.Http.Json;
using Application.DTO.VesselType;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class VesselTypeIntegrationTests 
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public VesselTypeIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
        }

        [Fact]
        public async Task GetAll_WhenCalled_ShouldReturnOkAndJson()
        {
            var response = await _client.GetAsync("/api/vessel-type");

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task GetById_ExistingId_ShouldReturnOk()
        {
            var dto = new CreateVesselTypeDto(
                "Tanker",
                "Oil tanker vessel",
                100000,
                10,
                8,
                7,
                250.0,
                350.0,
                4,
                30000.0,
                8000
            );

            var createResponse = await _client.PostAsJsonAsync("/api/vessel-type", dto);
            var created = await createResponse.Content.ReadFromJsonAsync<VesselTypeDto>();
            created.Should().NotBeNull();

            var getResponse = await _client.GetAsync($"/api/vessel-type/{created!.Id}");
            getResponse.StatusCode.Should().Be(HttpStatusCode.OK);

            var fetched = await getResponse.Content.ReadFromJsonAsync<VesselTypeDto>();
            fetched!.Name.Should().Be("Tanker");
        }

        [Fact]
        public async Task Create_ValidVesselType_ShouldReturnCreated()
        {
            var dto = new CreateVesselTypeDto(
                "Cargo Vessel",
                "Large cargo vessel for international shipping",
                120000,
                15,
                10,
                8,
                350.5,
                400.0,
                6,
                50000.0,
                10000
            );

            var response = await _client.PostAsJsonAsync("/api/vessel-type", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain("Cargo Vessel");
        }

        [Fact]
        public async Task Create_DuplicateName_ShouldReturnBadRequest()
        {
            var dto = new CreateVesselTypeDto(
                "DuplicateTest",
                "First vessel type",
                100000,
                15,
                10,
                8,
                350.5,
                400.0,
                6,
                50000.0,
                10000
            );

            var firstResponse = await _client.PostAsJsonAsync("/api/vessel-type", dto);
            firstResponse.StatusCode.Should().Be(HttpStatusCode.Created);

            var secondResponse = await _client.PostAsJsonAsync("/api/vessel-type", dto);
            var body = await secondResponse.Content.ReadAsStringAsync();

            secondResponse.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("already exists");
        }

        [Fact]
        public async Task Create_InvalidData_ShouldReturnBadRequest()
        {
            var invalidDto = new CreateVesselTypeDto(
                "", // Name vazio
                "Invalid vessel type",
                -1,
                0,
                0,
                0,
                -10.0,
                -20.0,
                0,
                -1.0,
                -100
            );

            var response = await _client.PostAsJsonAsync("/api/vessel-type", invalidDto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        }

        [Fact]
        public async Task Update_ExistingVesselType_ShouldReturnNoContent()
        {
            var createDto = new CreateVesselTypeDto(
                "UpdateTest",
                "Initial desc",
                50000,
                8,
                5,
                6,
                200.0,
                250.0,
                3,
                10000.0,
                4000
            );

            var createResponse = await _client.PostAsJsonAsync("/api/vessel-type", createDto);
            var created = await createResponse.Content.ReadFromJsonAsync<VesselTypeDto>();
            created.Should().NotBeNull();

            var updateDto = new UpdateVesselTypeDto(
                "UpdateTest-Edited",
                "Edited desc",
                60000,
                9,
                6,
                7,
                210.0,
                260.0,
                4,
                11000.0,
                4500
            );

            var putResponse = await _client.PutAsJsonAsync($"/api/vessel-type/update?id={created!.Id}", updateDto);
            putResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
        }

        [Fact]
        public async Task Update_NonExistingId_ShouldReturnBadRequest()
        {
            var updateDto = new UpdateVesselTypeDto(
                "NonExisting",
                "Should not work",
                10000,
                10,
                5,
                5,
                100,
                120,
                2,
                1000,
                500
            );

            var response = await _client.PutAsJsonAsync("/api/vessel-type/update?id=9999", updateDto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("not found");
        }
        
        [Fact]
        public async Task Search_WithValidTerm_ShouldReturnFilteredResults()
        {
            var dto = new CreateVesselTypeDto(
                "SearchableVessel",
                "Custom description",
                100000,
                12,
                10,
                8,
                320.0,
                350.0,
                6,
                25000.0,
                9000
            );

            await _client.PostAsJsonAsync("/api/vessel-type", dto);

            var response = await _client.GetAsync("/api/vessel-type/search?nameOrDescription=Searchable");
            response.StatusCode.Should().Be(HttpStatusCode.OK);

            var list = await response.Content.ReadFromJsonAsync<List<VesselTypeDto>>();
            list.Should().NotBeNull();
            list!.Should().Contain(v => v.Name.Contains("Searchable"));
        }
    }
}
