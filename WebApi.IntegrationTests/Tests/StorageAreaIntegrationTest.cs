using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using DataModel.Repository;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using WebApi.IntegrationTests.Helpers;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class StorageAreaIntegrationTest
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;
        private readonly IntegrationTestsWebApplicationFactory<Program> _factory;

        public StorageAreaIntegrationTest(IntegrationTestsWebApplicationFactory<Program> factory)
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
            var db = scope.ServiceProvider.GetRequiredService<AbsanteeContext>();
            Utilities.ReinitializeDbForTests(db);
        }
        
        private async Task<HttpResponseMessage> PostStorageAreaAsync(object objDTO)
        {
            var json = JsonSerializer.Serialize(objDTO, new JsonSerializerOptions
            {
                DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingDefault,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });
            
            var jsonDoc = JsonDocument.Parse(json);
            var properties = new Dictionary<string, object>();

            foreach (var prop in jsonDoc.RootElement.EnumerateObject())
            {
                properties[prop.Name] = prop.Value.ValueKind switch
                {
                    JsonValueKind.String => prop.Value.GetString(),
                    JsonValueKind.Number => prop.Value.GetInt32(),
                    JsonValueKind.Array => JsonSerializer.Deserialize<List<int>>(prop.Value.GetRawText()),
                    JsonValueKind.Object => JsonSerializer.Deserialize<Dictionary<string, double>>(prop.Value.GetRawText()),
                    _ => prop.Value.GetRawText()
                };
            }
            
            properties["id"] = 999;

            var finalJson = JsonSerializer.Serialize(properties, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

            var content = new StringContent(finalJson, System.Text.Encoding.UTF8, "application/json");
            return await _client.PostAsync("/api/StorageArea", content);
        }
        

        [Fact]
        public async Task GetAll_ShouldReturnOkAndJson()
        {
            var response = await _client.GetAsync("/api/StorageArea");

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task Post_ShouldCreateStorageArea()
        {
            var dto = new
            {
                name = "Reefer Zone",
                type = "Yard",
                location = "North Yard",
                maxCapacity = 1000,
                currentOccupancy = 0,
                servedDocks = new List<int> { 1, 2 },
                distancesToDocks = new Dictionary<string, double>
                {
                    { "Dock 1", 120.5 },
                    { "Dock 2", 200.0 }
                },
                complementaryInfo = "24/7 temperature monitoring"
            };

            var response = await PostStorageAreaAsync(dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain("Reefer Zone");
        }

        [Fact]
        public async Task Put_ShouldUpdateStorageArea()
        {
            var id = await CreateStorageAreaAndGetIdAsync();

            var updateDto = new
            {
                id = id,
                name = "Reefer Zone - A",
                type = "Warehouse",
                location = "North Yard A",
                maxCapacity = 1200,
                currentOccupancy = 10,
                servedDocks = new List<int> { 1, 2 },
                distancesToDocks = new Dictionary<string, double>
                {
                    { "Dock 1", 110.0 },
                    { "Dock 2", 240.0 }
                },
                complementaryInfo = "Updated notes"
            };

            var response = await _client.PutAsJsonAsync($"/api/StorageArea/{id}", updateDto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Reefer Zone - A");
            body.Should().Contain("1200");
        }


        [Fact]
        public async Task Post_ShouldFailValidation_WhenInvalidPayload()
        {
            var invalid = new
            {
                name = "",
                type = "InvalidType",
                location = "Yard",
                maxCapacity = -1,
                currentOccupancy = -5,
                servedDocks = new List<int>(),
                distancesToDocks = new Dictionary<string, double>()
            };

            var response = await _client.PostAsJsonAsync("/api/StorageArea", invalid);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest, because: body);
        }

        [Fact]
        public async Task GetById_ShouldReturnNotFound_WhenUnknown()
        {
            var response = await _client.GetAsync("/api/StorageArea/999999");
            response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        }

        private async Task<int> CreateStorageAreaAndGetIdAsync()
        {
            var dto = new
            {
                name = "Temp Area " + Guid.NewGuid().ToString("N").Substring(0, 6),
                type = "Yard",
                location = "Block T",
                maxCapacity = 1500,
                currentOccupancy = 0,
                servedDocks = new List<int> { 1, 2 },
                distancesToDocks = new Dictionary<string, double>
                {
                    { "Dock 1", 100.0 },
                    { "Dock 2", 150.0 }
                },
                complementaryInfo = "Initial setup"
            };

            var response = await PostStorageAreaAsync(dto);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);

            return ExtractIdFromResponse(body);
        }

        private int ExtractIdFromResponse(string body)
        {
            try
            {
                using var doc = JsonDocument.Parse(body);
                if (doc.RootElement.TryGetProperty("id", out var idProp))
                    return idProp.GetInt32();
            }
            catch { }

            throw new InvalidOperationException("Could not extract ID from response");
        }
    }
}