using System.Net;
using System.Net.Http.Json;
using Application.DTO.VesselType;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class VesselTypeIntegrationTest 
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public VesselTypeIntegrationTest(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                AllowAutoRedirect = false
            });
        }

        [Fact]
        public async Task GetAll_ShouldReturnOkAndJson()
        {
            // Act
            var response = await _client.GetAsync("/api/vessel-type");

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task Post_ShouldCreateVesselType()
        {
            // Arrange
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

            // Act
            var response = await _client.PostAsJsonAsync("/api/vessel-type", dto);
            var body = await response.Content.ReadAsStringAsync();
            System.Diagnostics.Debug.WriteLine(body);

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain("Cargo Vessel");
        }
    }
}
