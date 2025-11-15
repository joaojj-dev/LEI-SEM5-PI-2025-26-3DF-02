﻿// csharp
using System.Net;
using System.Net.Http.Json;
using Application.DTO.Vessel;
using Application.DTO.VesselType;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class VesselIntegrationAdditionalTests
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public VesselIntegrationAdditionalTests(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
        }

        [Fact]
        public async Task GetAll_WhenCalled_ShouldReturnOkAndJson()
        {
            var response = await _client.GetAsync("/api/vessels");

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task GetById_Existing_ShouldReturnOk()
        {
            // Arrange: criar VesselType
            var vt = new CreateVesselTypeDto(
                "VT-ForGetById",
                "Type for GetById",
                50000, 8, 5, 5, 200.0, 220.0, 3, 10000.0, 4000);
            var vtResp = await _client.PostAsJsonAsync("/api/vessel-type", vt);
            vtResp.EnsureSuccessStatusCode();

            // Arrange: criar Vessel
            var createDto = new CreateVesselDto("1234567", "Vessel-GetById", "VT-ForGetById", "Operator A");
            var postResp = await _client.PostAsJsonAsync("/api/vessels", createDto);
            postResp.EnsureSuccessStatusCode();
            var created = await postResp.Content.ReadFromJsonAsync<VesselDto>();
            created.Should().NotBeNull();

            // Act
            var getResp = await _client.GetAsync($"/api/vessels/{created!.Id}");

            // Assert
            getResp.StatusCode.Should().Be(HttpStatusCode.OK);
            var fetched = await getResp.Content.ReadFromJsonAsync<VesselDto>();
            fetched.Should().NotBeNull();
            fetched!.Name.Should().Be("Vessel-GetById");
        }

        [Fact]
        public async Task GetById_NonExisting_ShouldReturnNotFound()
        {
            var response = await _client.GetAsync($"/api/vessels/999999");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        [Fact]
        public async Task Create_DuplicateName_ShouldReturnBadRequest()
        {
            // Arrange VesselType
            var vt = new CreateVesselTypeDto(
                "VT-DupTest",
                "Type for duplicate test",
                60000, 10, 6, 6, 250.0, 270.0, 4, 15000.0, 5000);
            var vtResp = await _client.PostAsJsonAsync("/api/vessel-type", vt);
            vtResp.EnsureSuccessStatusCode();

            // Create first vessel
            var dto1 = new CreateVesselDto("1234567", "Vessel-Dup", "VT-DupTest", "Operator X");
            var first = await _client.PostAsJsonAsync("/api/vessels", dto1);
            first.EnsureSuccessStatusCode();

            // Create second with same name
            var dto2 = new CreateVesselDto("1234567", "Vessel-Dup", "VT-DupTest", "Operator Y");
            var second = await _client.PostAsJsonAsync("/api/vessels", dto2);
            var body = await second.Content.ReadAsStringAsync();

            second.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Vessel já existe");
        }

        [Fact]
        public async Task Create_MissingVesselType_ShouldReturnBadRequest()
        {
            var dto = new CreateVesselDto("1234567", "Vessel-NoType", "NonExistentType", "Operator Z");
            var response = await _client.PostAsJsonAsync("/api/vessels", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("não encontrado");
        }

        [Fact]
        public async Task Update_NonExisting_ShouldReturnBadRequest()
        {
            var updateDto = new UpdateVesselDto("Name-DoesntMatter", "SomeType", "Op");
            var resp = await _client.PutAsJsonAsync("/api/vessels/99999", updateDto);
            var body = await resp.Content.ReadAsStringAsync();

            resp.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Vessel não encontrado.");
        }

        [Fact]
        public async Task Update_InvalidType_ShouldReturnBadRequest()
        {
            // Arrange: criar VesselType e Vessel
            var vt = new CreateVesselTypeDto(
                "VT-ForUpdateInvalid",
                "Type for update invalid test",
                55000, 9, 6, 6, 230.0, 250.0, 4, 12000.0, 4500);
            var vtResp = await _client.PostAsJsonAsync("/api/vessel-type", vt);
            vtResp.EnsureSuccessStatusCode();

            var createDto = new CreateVesselDto("1234567", "Vessel-ToUpdateInvalid", "VT-ForUpdateInvalid", "Operator U");
            var postResp = await _client.PostAsJsonAsync("/api/vessels", createDto);
            postResp.EnsureSuccessStatusCode();
            var created = await postResp.Content.ReadFromJsonAsync<VesselDto>();
            created.Should().NotBeNull();

            // Attempt update with non-existing type
            var updateDto = new UpdateVesselDto("Vessel-NewName", "Type-DoesNotExist", "Operator New");
            var putResp = await _client.PutAsJsonAsync($"/api/vessels/{created!.Id}", updateDto);
            var body = await putResp.Content.ReadAsStringAsync();

            putResp.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("não encontrado");
        }
    }
}
