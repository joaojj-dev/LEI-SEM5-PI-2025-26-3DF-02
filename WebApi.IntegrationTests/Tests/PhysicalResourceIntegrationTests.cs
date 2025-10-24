using System.Net;
using System.Net.Http.Json;
using Application.DTO.PhysicalResource;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class PhysicalResourceIntegrationTests 
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public PhysicalResourceIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
        }

        private CreatePhysicalResourceDto BuildResourceDto(string? code = null, string kind = "FixedCrane")
        {
            code ??= $"RES-{Guid.NewGuid():N}".Substring(0, 10); // sempre único

            return new CreatePhysicalResourceDto
            {
                Code = code,
                Description = "Industrial cutting machine",
                Kind = kind,
                OperationalCapacityValue = 10.5,
                OperationalCapacityUnit = "tons/hour",
                AssignedArea = "Cutting Zone",
                Status = "Active",
                SetupTimeMinutes = 15,
                QualificationRequirements = new List<int>()
            };
        }

        [Fact]
        public async Task GetAll_ShouldReturnOkAndJson()
        {
            var response = await _client.GetAsync("/api/physicalresource");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task Post_ShouldCreatePhysicalResource_Successfully()
        {
            var dto = BuildResourceDto($"MACHINE-{Guid.NewGuid():N}".Substring(0, 8));

            var response = await _client.PostAsJsonAsync("/api/physicalresource", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain(dto.Code);
        }

        [Fact]
        public async Task Post_ShouldReturnConflict_WhenCodeAlreadyExists()
        {
            var uniqueCode = $"MACHINE-{Guid.NewGuid():N}".Substring(0, 10);
            var dto = BuildResourceDto(uniqueCode);

            // Primeiro deve criar
            var response1 = await _client.PostAsJsonAsync("/api/physicalresource", dto);
            var body1 = await response1.Content.ReadAsStringAsync();
            response1.StatusCode.Should().Be(HttpStatusCode.Created, because: body1);

            // Segundo deve falhar (duplicado)
            var response2 = await _client.PostAsJsonAsync("/api/physicalresource", dto);
            var body2 = await response2.Content.ReadAsStringAsync();
            response2.StatusCode.Should().Be(HttpStatusCode.Conflict, because: body2);
            body2.Should().Contain("already exists");
        }

        [Fact]
        public async Task Post_ShouldReturnBadRequest_WhenInvalidQualificationId()
        {
            var dto = BuildResourceDto($"RES-{Guid.NewGuid():N}".Substring(0, 8));
            dto.QualificationRequirements = new List<int> { 99999 };

            var response = await _client.PostAsJsonAsync("/api/physicalresource", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("do not exist");
        }

        [Fact]
        public async Task GetByCode_ShouldReturnResource_WhenExists()
        {
            var code = $"RESOURCE-{Guid.NewGuid():N}".Substring(0, 8);
            var dto = BuildResourceDto(code);

            var createResponse = await _client.PostAsJsonAsync("/api/physicalresource", dto);
            createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

            var getResponse = await _client.GetAsync($"/api/physicalresource/code/{code}");
            var body = await getResponse.Content.ReadAsStringAsync();

            getResponse.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain(code);
        }

        [Fact]
        public async Task GetByCode_ShouldReturnNotFound_WhenDoesNotExist()
        {
            var response = await _client.GetAsync("/api/physicalresource/code/DOESNOTEXIST");
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.NotFound, because: body);
        }

        [Fact]
        public async Task Put_ShouldUpdateResource_Successfully()
        {
            var code = $"RES-{Guid.NewGuid():N}".Substring(0, 8);
            var dto = BuildResourceDto(code);

            var createResponse = await _client.PostAsJsonAsync("/api/physicalresource", dto);
            createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

            var updateDto = new UpdatePhysicalResourceDto
            {
                Description = "Updated cutting machine",
                OperationalCapacityValue = 12.0,
                OperationalCapacityUnit = "tons/hour",
                AssignedArea = "Maintenance Zone",
                SetupTimeMinutes = 20,
                QualificationRequirements = new List<int>()
            };

            var response = await _client.PutAsJsonAsync($"/api/physicalresource/{code}", updateDto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.NoContent, because: body);
        }

        [Fact]
        public async Task Put_ShouldReturnNotFound_WhenResourceDoesNotExist()
        {
            var dto = new UpdatePhysicalResourceDto
            {
                Description = "Does not exist",
                OperationalCapacityValue = 5,
                OperationalCapacityUnit = "units/hour",
                AssignedArea = "Test",
                SetupTimeMinutes = 10
            };

            var response = await _client.PutAsJsonAsync("/api/physicalresource/NONEXISTENT", dto);
            var body = await response.Content.ReadAsStringAsync();
            response.StatusCode.Should().Be(HttpStatusCode.NotFound, because: body);
            body.Should().Contain("not found");
        }

        [Fact]
        public async Task Patch_ShouldDeactivateReactivateAndSetMaintenance()
        {
            var code = $"EQP-{Guid.NewGuid():N}".Substring(0, 8);
            var dto = BuildResourceDto(code);

            var createResponse = await _client.PostAsJsonAsync("/api/physicalresource", dto);
            createResponse.StatusCode.Should().Be(HttpStatusCode.Created);

            var deactivateResponse = await _client.PatchAsync($"/api/physicalresource/{code}/deactivate", null);
            deactivateResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);

            var reactivateResponse = await _client.PatchAsync($"/api/physicalresource/{code}/reactivate", null);
            reactivateResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);

            var maintenanceResponse = await _client.PatchAsync($"/api/physicalresource/{code}/maintenance", null);
            maintenanceResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
        }

        [Fact]
        public async Task Patch_ShouldReturnNotFound_WhenInvalidCode()
        {
            var deactivate = await _client.PatchAsync("/api/physicalresource/INVALID/deactivate", null);
            deactivate.StatusCode.Should().Be(HttpStatusCode.NotFound);

            var reactivate = await _client.PatchAsync("/api/physicalresource/INVALID/reactivate", null);
            reactivate.StatusCode.Should().Be(HttpStatusCode.NotFound);

            var maintenance = await _client.PatchAsync("/api/physicalresource/INVALID/maintenance", null);
            maintenance.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }
    }
}
