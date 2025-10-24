using System.Net;
using System.Net.Http.Json;
using Application.DTO.Organization;
using Application.DTO.Representative;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class OrganizationIntegrationTests
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public OrganizationIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
        }

        [Fact]
        public async Task GetAll_WhenCalled_ShouldReturnOkAndJson()
        {
            var response = await _client.GetAsync("/api/organization");

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task Create_ValidOrganization_ShouldReturnCreated()
        {
            var representative = new CreateRepresentativeDTO(
                "Maria Silva",
                "123456789",
                "Portuguesa",
                "maria.silva@example.com",
                "912345678",
                0 // OrganizationId ignored on creation
            );

            var dto = new CreateOrganizationDTO(
                "Porto Shipping SA",
                "PortoShip",
                "509123456",
                "IDS-001",
                new List<CreateRepresentativeDTO> { representative }
            );

            var response = await _client.PostAsJsonAsync("/api/organization", dto);
            var body = await response.Content.ReadAsStringAsync();
            System.Diagnostics.Debug.WriteLine(body);

            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain("Porto Shipping SA");
        }

        [Fact]
        public async Task Create_MissingRequiredFields_ShouldReturnBadRequest()
        {
            var dto = new CreateOrganizationDTO(
                "", // LegalName vazio
                "", // AlternateName vazio
                "509000000",
                "IDS-002",
                new List<CreateRepresentativeDTO> // Representante ainda presente
                {
                    new CreateRepresentativeDTO(
                        "João Silva",
                        "987654321",
                        "Portuguesa",
                        "joao.silva@example.com",
                        "910000000",
                        0
                    )
                }
            );

            var response = await _client.PostAsJsonAsync("/api/organization", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("LegalName and AlternateName are required");
        }

        [Fact]
        public async Task Create_NoRepresentatives_ShouldReturnBadRequest()
        {
            var dto = new CreateOrganizationDTO(
                "EmptyOrg",
                "EmptyAlt",
                "509222333",
                "IDS-003",
                new List<CreateRepresentativeDTO>() // lista vazia
            );

            var response = await _client.PostAsJsonAsync("/api/organization", dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("at least one representative");
        }

        [Fact]
        public async Task Create_DuplicateTaxNumber_ShouldReturnBadRequest()
        {
            var representative = new CreateRepresentativeDTO(
                "Ana Pereira",
                "111111111",
                "Portuguesa",
                "ana.pereira@example.com",
                "913333333",
                0
            );

            var dto = new CreateOrganizationDTO(
                "Lisboa Shipping",
                "LisShip",
                "501000000", // TaxNumber duplicado
                "IDS-004",
                new List<CreateRepresentativeDTO> { representative }
            );

            // Cria a primeira
            var first = await _client.PostAsJsonAsync("/api/organization", dto);
            first.StatusCode.Should().Be(HttpStatusCode.Created);

            // Tenta criar outra com o mesmo TaxNumber
            var second = await _client.PostAsJsonAsync("/api/organization", dto);
            var body = await second.Content.ReadAsStringAsync();

            second.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("already exists");
        }

        [Fact]
        public async Task GetById_ExistingId_ShouldReturnOk()
        {
            // Arrange — cria um representante para incluir na organização
            var representative = new CreateRepresentativeDTO(
                "Ricardo Gomes",
                "PT123456789", // cidadão europeu válido
                "Portuguesa",
                "ricardo.gomes@example.com",
                "919999999",
                0
            );

            // Gera um TaxNumber europeu único
            var uniqueTaxNumber = $"PT5{new Random().Next(100000000, 999999999)}";

            var orgDto = new CreateOrganizationDTO(
                "Aveiro Logistics",
                "AveiroLog",
                uniqueTaxNumber,
                "IDS-005",
                new List<CreateRepresentativeDTO> { representative }
            );

            // Act — cria a organização
            var createResponse = await _client.PostAsJsonAsync("/api/organization", orgDto);
            var createBody = await createResponse.Content.ReadAsStringAsync();
            System.Diagnostics.Debug.WriteLine("Create Response Body: " + createBody);

            createResponse.StatusCode.Should().Be(HttpStatusCode.Created, because: createBody);

            var createdOrg = await createResponse.Content.ReadFromJsonAsync<OrganizationDTO>();
            createdOrg.Should().NotBeNull();

            // Act — faz o GET pelo ID
            var getResponse = await _client.GetAsync($"/api/organization/{createdOrg!.Id}");
            var responseBody = await getResponse.Content.ReadAsStringAsync();
            System.Diagnostics.Debug.WriteLine("GetById Response Body: " + responseBody);

            // Assert — deve retornar 200 OK
            getResponse.StatusCode.Should().Be(HttpStatusCode.OK, because: responseBody);

            // Apenas tenta ler JSON se for sucesso
            if (getResponse.IsSuccessStatusCode)
            {
                var fetchedOrg = await getResponse.Content.ReadFromJsonAsync<OrganizationDTO>();
                fetchedOrg.Should().NotBeNull();
                fetchedOrg!.LegalName.Should().Be("Aveiro Logistics");
            }
        }

        [Fact]
        public async Task GetById_NonExisting_ShouldReturnNotFound()
        {
            var response = await _client.GetAsync("/api/organization/9999");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }
        
        [Fact]
        public async Task Update_ExistingOrganization_ShouldReturnNoContent()
        {
            var representative = new CreateRepresentativeDTO(
                "Manuel Costa",
                "555555555",
                "Portuguesa",
                "manuel.costa@example.com",
                "917777777",
                0
            );

            var createDto = new CreateOrganizationDTO(
                "Setubal Marine",
                "SetMarine",
                "507000000",
                "IDS-006",
                new List<CreateRepresentativeDTO> { representative }
            );

            var createResponse = await _client.PostAsJsonAsync("/api/organization", createDto);
            var created = await createResponse.Content.ReadFromJsonAsync<OrganizationDTO>();
            created.Should().NotBeNull();

            var updateDto = new UpdateOrganizationDTO(
                "Setubal Marine Updated",
                "SetMarine Updated",
                "507000000",
                "IDS-006"
            );

            var updateResponse = await _client.PutAsJsonAsync($"/api/organization/{created!.Id}/update", updateDto);
            updateResponse.StatusCode.Should().Be(HttpStatusCode.NoContent);
        }
    }
}
