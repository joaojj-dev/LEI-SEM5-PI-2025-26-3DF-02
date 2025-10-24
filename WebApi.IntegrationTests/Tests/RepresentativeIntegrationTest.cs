using System.Net;
using System.Net.Http.Json;
using Application.DTO.Representative;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class RepresentativeIntegrationTest 
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;

        public RepresentativeIntegrationTest(IntegrationTestsWebApplicationFactory<Program> factory)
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
            var response = await _client.GetAsync("/api/representative");

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            response.Content.Headers.ContentType!.ToString()
                .Should().Be("application/json; charset=utf-8");
        }

        [Fact]
        public async Task Post_ShouldCreateRepresentative()
        {
            // Arrange
            var dto = new CreateRepresentativeDTO(
                "Maria Costa",
                "30205040",
                "Portuguesa",
                "maria.costa@msc.pt",
                "912913914",
                1,
                true
            );

            // Act
            var response = await _client.PostAsJsonAsync("/api/representative", dto);
            var body = await response.Content.ReadAsStringAsync();

            // Debugging help
            System.Diagnostics.Debug.WriteLine("Response body: " + body);

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);
            body.Should().Contain("maria.costa@msc.pt");
        }
    }
}
