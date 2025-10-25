using System.Net;
using System.Net.Http.Json;
using Application.DTO.Organization;
using Application.DTO.Representative;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class StaffIntegrationTests 
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public StaffIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
        }

        // Cria organização válida
        private async Task<long> CreateValidOrganizationAsync()
        {
            var random = new Random();
            var unique = Guid.NewGuid().ToString()[..8];

            var orgDto = new CreateOrganizationDTO(
                $"Org-{unique}",
                $"Alt-{unique}",
                $"PT50{random.Next(1000000, 9999999)}",
                $"IDS-{unique}",
                new List<CreateRepresentativeDTO>
                {
                    new CreateRepresentativeDTO(
                        $"Rep-{unique}",
                        $"PT{random.Next(100000000, 999999999)}",
                        "Portuguesa",
                        $"rep{unique}@example.com",
                        $"91{random.Next(1000000, 9999999)}",
                        0,
                        true
                    )
                }
            );

            var orgResponse = await _client.PostAsJsonAsync("/api/organization", orgDto);
            var body = await orgResponse.Content.ReadAsStringAsync();
            orgResponse.StatusCode.Should().Be(HttpStatusCode.Created, because: body);

            var createdOrg = await orgResponse.Content.ReadFromJsonAsync<OrganizationDTO>();
            return createdOrg!.Id;
        }

        // Cria OperationalWindow default
        private static object CreateDefaultOperationalWindow()
        {
            var slot = new { StartTime = "08:00", EndTime = "16:00" };
            var weekday = new { TimeSlots = new[] { slot } };
            var dayOff = new { TimeSlots = Array.Empty<object>() };

            return new
            {
                Monday = weekday,
                Tuesday = weekday,
                Wednesday = weekday,
                Thursday = weekday,
                Friday = weekday,
                Saturday = dayOff,
                Sunday = dayOff
            };
        }

        // Cria payload Staff
        private static object BuildCreateStaffPayload(long orgId,
            string mecanographic = "123321",
            string shortName = "Ana Silva",
            string email = "ana.silva@example.com",
            string phone = "912345678")
        {
            return new
            {
                MecanographicNumber = mecanographic,
                ShortName = shortName,
                Email = email,
                Phone = phone,
                OrganizationId = orgId,
                OperationalWindow = CreateDefaultOperationalWindow(),
                QualificationIds = new List<int>()
            };
        }

        [Fact]
        public async Task GetAll_ShouldReturnOkAndJson()
        {
            var response = await _client.GetAsync("/api/staff");
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task Post_ShouldCreateStaff_Successfully()
        {
            var orgId = await CreateValidOrganizationAsync();
            var dto = BuildCreateStaffPayload(orgId);

            var response = await _client.PostAsJsonAsync("/api/staff", dto);
            var body = await response.Content.ReadAsStringAsync();
            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain("ana.silva@example.com");
        }

        [Fact]
        public async Task Post_ShouldReturnBadRequest_WhenEmailInvalid()
        {
            var orgId = await CreateValidOrganizationAsync();
            var dto = BuildCreateStaffPayload(orgId, email: "email_invalido");

            var response = await _client.PostAsJsonAsync("/api/staff", dto);
            var body = await response.Content.ReadAsStringAsync();
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Invalid email format");
        }

        [Fact]
        public async Task Post_ShouldReturnBadRequest_WhenOrganizationNotFound()
        {
            var dto = BuildCreateStaffPayload(9999, email: "semorg@example.com");

            var response = await _client.PostAsJsonAsync("/api/staff", dto);
            var body = await response.Content.ReadAsStringAsync();
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Organization not found");
        }

        [Fact]
        public async Task GetById_ShouldReturnStaff_WhenExists()
        {
            var orgId = await CreateValidOrganizationAsync();

            var unique = Guid.NewGuid().ToString()[..6];
            var phone = $"91{new Random().Next(1000000, 9999999)}";
            var dto = BuildCreateStaffPayload(
                orgId,
                mecanographic: $"STF-{unique}",
                shortName: $"Carlos Mendes {unique}",
                email: $"carlos.mendes{unique}@example.com",
                phone: phone
            );

            // Cria o staff
            var createResponse = await _client.PostAsJsonAsync("/api/staff", dto);
            var createBody = await createResponse.Content.ReadAsStringAsync();
            createResponse.StatusCode.Should().Be(HttpStatusCode.Created, because: createBody);

            using var createdDoc = System.Text.Json.JsonDocument.Parse(createBody);
            var mecanographicNumber = createdDoc.RootElement.GetProperty("mecanographicNumber").GetString();
            mecanographicNumber.Should().NotBeNullOrEmpty();

            // Obtém o staff criado
            var getResponse = await _client.GetAsync($"/api/staff/mecanographic/{mecanographicNumber}");
            var getBody = await getResponse.Content.ReadAsStringAsync();

            getResponse.StatusCode.Should().Be(HttpStatusCode.OK, because: getBody);

            var json = System.Text.Json.JsonDocument.Parse(getBody);
            json.RootElement.GetProperty("shortName").GetString().Should().Contain("Carlos Mendes");
            json.RootElement.GetProperty("phone").GetString().Should().Be(phone);
        }


        [Fact]
        public async Task GetById_ShouldReturnNotFound_WhenNotExists()
        {
            var response = await _client.GetAsync("/api/staff/99999");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        [Fact]
        public async Task Put_ShouldUpdateStaff_Successfully()
        {
            var orgId = await CreateValidOrganizationAsync();

            var unique = Guid.NewGuid().ToString()[..6];
            var phone = $"91{new Random().Next(1000000, 9999999)}";
            var dto = BuildCreateStaffPayload(
                orgId,
                mecanographic: $"PT{unique}",
                shortName: $"Miguel Costa {unique}",
                email: $"miguel.costa{unique}@example.com",
                phone: phone
            );

            // Cria Staff
            var postResponse = await _client.PostAsJsonAsync("/api/staff", dto);
            var postBody = await postResponse.Content.ReadAsStringAsync();
            postResponse.StatusCode.Should().Be(HttpStatusCode.Created, because: postBody);

            using var doc = System.Text.Json.JsonDocument.Parse(postBody);
            var mecanographicNumber = doc.RootElement.GetProperty("mecanographicNumber").GetString();
            mecanographicNumber.Should().NotBeNullOrEmpty();

            // Atualiza Staff
            var updatePhone = $"91{new Random().Next(1000000, 9999999)}";
            var updateDto = new
            {
                ShortName = "Miguel C. Updated",
                Email = $"miguel.updated{unique}@example.com",
                Phone = updatePhone,
                OperationalWindow = CreateDefaultOperationalWindow(),
                QualificationIds = new List<int>()
            };

            var putResponse = await _client.PutAsJsonAsync($"/api/staff/{mecanographicNumber}/update", updateDto);
            var putBody = await putResponse.Content.ReadAsStringAsync();
            putResponse.StatusCode.Should().Be(HttpStatusCode.NoContent, because: putBody);

            // Verifica que foi realmente atualizado
            var getResponse = await _client.GetAsync($"/api/staff/mecanographic/{mecanographicNumber}");
            var getBody = await getResponse.Content.ReadAsStringAsync();
            var getJson = System.Text.Json.JsonDocument.Parse(getBody);

            getJson.RootElement.GetProperty("shortName").GetString().Should().Be("Miguel C. Updated");
            getJson.RootElement.GetProperty("phone").GetString().Should().Be(updatePhone);
        }

        [Fact]
        public async Task Put_ShouldReturnBadRequest_WhenStaffNotFound()
        {
            var updateDto = new
            {
                ShortName = "Nome X",
                Email = "nomex@example.com",
                Phone = "910000000",
                OperationalWindow = CreateDefaultOperationalWindow(),
                QualificationIds = new List<int>()
            };

            var response = await _client.PutAsJsonAsync("/api/staff/STAFF999/update", updateDto);
            var body = await response.Content.ReadAsStringAsync();
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Staff member not found");
        }

        [Fact]
        public async Task Patch_ShouldDeactivateAndReactivateStaff()
        {
            var orgId = await CreateValidOrganizationAsync();

            var unique = Guid.NewGuid().ToString()[..6];
            var phone = $"91{new Random().Next(1000000, 9999999)}";
            var dto = BuildCreateStaffPayload(
                orgId,
                mecanographic: $"PT{unique}",
                shortName: $"Tiago Sousa {unique}",
                email: $"tiago.sousa{unique}@example.com",
                phone: phone
            );

            // Cria staff
            var postResponse = await _client.PostAsJsonAsync("/api/staff", dto);
            var postBody = await postResponse.Content.ReadAsStringAsync();
            postResponse.StatusCode.Should().Be(HttpStatusCode.Created, because: postBody);

            using var doc = System.Text.Json.JsonDocument.Parse(postBody);
            var mecanographicNumber = doc.RootElement.GetProperty("mecanographicNumber").GetString();
            mecanographicNumber.Should().NotBeNullOrEmpty();

            // Desativar
            var deactivateResponse = await _client.PatchAsync($"/api/staff/{mecanographicNumber}/deactivate", null);
            var deactivateBody = await deactivateResponse.Content.ReadAsStringAsync();
            deactivateResponse.StatusCode.Should().Be(HttpStatusCode.NoContent, because: deactivateBody);

            // Verificar status no GET
            var getDeactivated = await _client.GetAsync($"/api/staff/mecanographic/{mecanographicNumber}");
            var getDeactivatedBody = await getDeactivated.Content.ReadAsStringAsync();
            getDeactivatedBody.Should().Contain("Unavailable");

            // Reativar
            var reactivateResponse = await _client.PatchAsync($"/api/staff/{mecanographicNumber}/reactivate", null);
            var reactivateBody = await reactivateResponse.Content.ReadAsStringAsync();
            reactivateResponse.StatusCode.Should().Be(HttpStatusCode.NoContent, because: reactivateBody);

            // Confirmar que voltou a Available
            var getReactivated = await _client.GetAsync($"/api/staff/mecanographic/{mecanographicNumber}");
            var getReactivatedBody = await getReactivated.Content.ReadAsStringAsync();
            getReactivatedBody.Should().Contain("Available");
        }


        [Fact]
        public async Task Patch_ShouldReturnBadRequest_WhenDeactivateStaffNotFound()
        {
            var response = await _client.PatchAsync("/api/staff/STAFF404/deactivate", null);
            var body = await response.Content.ReadAsStringAsync();
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Staff member not found");
        }

        [Fact]
        public async Task Patch_ShouldReturnBadRequest_WhenReactivateStaffNotFound()
        {
            var response = await _client.PatchAsync("/api/staff/STAFF404/reactivate", null);
            var body = await response.Content.ReadAsStringAsync();
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
            body.Should().Contain("Staff member not found");
        }
    }
}
