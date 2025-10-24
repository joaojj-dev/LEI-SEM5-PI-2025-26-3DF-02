using System.Net;
using System.Net.Http.Json;
using Application.DTO.Organization;
using Application.DTO.Representative;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class RepresentativeIntegrationTests 
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public RepresentativeIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
        }

        // Helper para criar uma organização válida
        private async Task<long> CreateValidOrganizationAsync()
        {
            var random = new Random();
            var uniqueId = Guid.NewGuid().ToString()[..8];

            var orgDto = new CreateOrganizationDTO(
                $"Org-{uniqueId}",
                $"Alt-{uniqueId}",
                $"PT50{random.Next(1000000, 9999999)}", // Tax number europeu e único
                $"IDS-{uniqueId}", // ID São único
                new List<CreateRepresentativeDTO>
                {
                    new CreateRepresentativeDTO(
                        $"Rep-{uniqueId}",
                        $"PT{random.Next(100000000, 999999999)}", // Citizen ID europeu e único
                        "Portuguesa",
                        $"rep{uniqueId}@example.com",
                        $"91{random.Next(1000000, 9999999)}",
                        0,
                        true
                    )
                }
            );

            var orgResponse = await _client.PostAsJsonAsync("/api/organization", orgDto);
            var body = await orgResponse.Content.ReadAsStringAsync();
            System.Diagnostics.Debug.WriteLine($"Organization Response: {body}");

            orgResponse.StatusCode.Should().Be(HttpStatusCode.Created, because: body);

            var createdOrg = await orgResponse.Content.ReadFromJsonAsync<OrganizationDTO>();
            createdOrg.Should().NotBeNull();

            return createdOrg!.Id;
        }

        [Fact]
        public async Task GetAll_ShouldReturnOkAndJson()
        {
            var response = await _client.GetAsync("/api/representative");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task Post_ShouldCreateRepresentative_Successfully()
        {
            var orgId = await CreateValidOrganizationAsync();

            var dto = new CreateRepresentativeDTO(
                "João Ferreira",
                "PT999888777",
                "Portuguesa",
                "joao.ferreira@example.com",
                "912345678",
                orgId,
                true
            );

            var response = await _client.PostAsJsonAsync("/api/representative", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain("joao.ferreira@example.com");
        }

        [Fact]
        public async Task Post_ShouldReturnBadRequest_WhenOrganizationDoesNotExist()
        {
            var dto = new CreateRepresentativeDTO(
                "Maria Lopes",
                "PT112233445",
                "Portuguesa",
                "maria.lopes@example.com",
                "911223344",
                99999,
                true
            );

            var response = await _client.PostAsJsonAsync("/api/representative", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Organization not found");
        }

        [Fact]
        public async Task Post_ShouldReturnBadRequest_WhenEmailIsInvalid()
        {
            var orgId = await CreateValidOrganizationAsync();

            var dto = new CreateRepresentativeDTO(
                "Invalido",
                "PT334455667",
                "Portuguesa",
                "email_invalido",
                "910000000",
                orgId,
                true
            );

            var response = await _client.PostAsJsonAsync("/api/representative", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Invalid email format");
        }

        [Fact]
        public async Task Post_ShouldReturnBadRequest_WhenDuplicateEmail()
        {
            var orgId = await CreateValidOrganizationAsync();

            var dto = new CreateRepresentativeDTO(
                "Carlos Santos",
                "PT445566778",
                "Portuguesa",
                "carlos.santos@example.com",
                "911111111",
                orgId,
                true
            );

            var response1 = await _client.PostAsJsonAsync("/api/representative", dto);
            response1.StatusCode.Should().Be(HttpStatusCode.Created);

            var response2 = await _client.PostAsJsonAsync("/api/representative", dto);
            var body = await response2.Content.ReadAsStringAsync();

            response2.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("same email");
        }

        [Fact]
        public async Task GetById_ShouldReturnRepresentative_WhenExists()
        {
            var orgId = await CreateValidOrganizationAsync();

            var dto = new CreateRepresentativeDTO(
                "Rita Almeida",
                "PT556677889",
                "Portuguesa",
                "rita.almeida@example.com",
                "913333333",
                orgId,
                true
            );

            var postResponse = await _client.PostAsJsonAsync("/api/representative", dto);
            var created = await postResponse.Content.ReadFromJsonAsync<RepresentativeDTO>();

            var getResponse = await _client.GetAsync($"/api/representative/{created!.Id}");
            getResponse.StatusCode.Should().Be(HttpStatusCode.OK);

            var fetched = await getResponse.Content.ReadFromJsonAsync<RepresentativeDTO>();
            fetched!.Name.Should().Be("Rita Almeida");
        }

        [Fact]
        public async Task GetById_ShouldReturnNotFound_WhenDoesNotExist()
        {
            var response = await _client.GetAsync("/api/representative/99999");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        [Fact]
        public async Task Put_ShouldUpdateRepresentative_Successfully()
        {
            var orgId = await CreateValidOrganizationAsync();

            var dto = new CreateRepresentativeDTO(
                "Bruno Martins",
                "PT667788990",
                "Portuguesa",
                "bruno.martins@example.com",
                "914444444",
                orgId,
                true
            );

            var postResponse = await _client.PostAsJsonAsync("/api/representative", dto);
            var created = await postResponse.Content.ReadFromJsonAsync<RepresentativeDTO>();

            var updateDto = new UpdateRepresentativeDTO(
                "Bruno Martins Jr",
                "PT667788990",
                "Portuguesa",
                "bruno.martinsjr@example.com",
                "915555555",
                orgId,
                true
            );

            var putResponse = await _client.PutAsJsonAsync($"/api/representative/{created!.Id}", updateDto);
            putResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
        }

        [Fact]
        public async Task Put_ShouldReturnBadRequest_WhenOrganizationNotFound()
        {
            var orgId = await CreateValidOrganizationAsync();

            var dto = new CreateRepresentativeDTO(
                "Test Rep",
                "PT778899001",
                "Portuguesa",
                "test.rep@example.com",
                "919000000",
                orgId,
                true
            );

            var postResponse = await _client.PostAsJsonAsync("/api/representative", dto);
            var created = await postResponse.Content.ReadFromJsonAsync<RepresentativeDTO>();

            var invalidUpdate = new UpdateRepresentativeDTO(
                "Test Updated",
                "PT778899001",
                "Portuguesa",
                "test.rep2@example.com",
                "919999999",
                99999,
                true
            );

            var putResponse = await _client.PutAsJsonAsync($"/api/representative/{created!.Id}", invalidUpdate);
            var body = await putResponse.Content.ReadAsStringAsync();

            putResponse.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Organization not found");
        }

        [Fact]
        public async Task Patch_ShouldDeactivateRepresentative()
        {
            var orgId = await CreateValidOrganizationAsync();

            var dto = new CreateRepresentativeDTO(
                "Pedro Costa",
                "PT998877665",
                "Portuguesa",
                "pedro.costa@example.com",
                "916666666",
                orgId,
                true
            );

            var postResponse = await _client.PostAsJsonAsync("/api/representative", dto);
            var created = await postResponse.Content.ReadFromJsonAsync<RepresentativeDTO>();

            var patchResponse = await _client.PatchAsync($"/api/representative/{created!.Id}/deactivate", null);
            patchResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
        }

        [Fact]
        public async Task Patch_ShouldReturnBadRequest_WhenRepresentativeNotFound()
        {
            var response = await _client.PatchAsync("/api/representative/99999/deactivate", null);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Representative not found");
        }
    }
}
