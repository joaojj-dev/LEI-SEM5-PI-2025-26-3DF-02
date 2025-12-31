using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using WebApi.IntegrationTests.Helpers;
using Xunit;

namespace WebApi.IntegrationTests.Tests;

public class DataRightsIntegrationTests : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly IntegrationTestsWebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    private record CreateDto(string RequestType, string? ContactEmail, string? ContactName, string? RequestedFields, string? AdditionalDetails);
    private record RequestDto(long Id, string RequestType, string Status, string Channel);

    public DataRightsIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = _factory.CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
    }

    [Fact]
    public async Task NonUser_Request_ShouldLog()
    {
        _factory.ResetDatabase();
        var dto = new CreateDto("Access", "test@example.com", "Tester", "email", "Need a copy");

        var resp = await _client.PostAsJsonAsync("/api/data-rights/non-user-request", dto, JsonOpts);
        Assert.Equal(HttpStatusCode.OK, resp.StatusCode);

        var created = await resp.Content.ReadFromJsonAsync<RequestDto>(JsonOpts);
        Assert.NotNull(created);
        Assert.Equal("Access", created!.RequestType);
        var status = created.Status ?? string.Empty;
        Assert.True(status.Equals("logged", StringComparison.OrdinalIgnoreCase) ||
                    status.Equals("acknowledged", StringComparison.OrdinalIgnoreCase),
            $"Unexpected status: {created.Status}");
        var channel = (created.Channel ?? string.Empty).ToLowerInvariant();
        Assert.True(string.IsNullOrWhiteSpace(channel) || channel == "external" || channel == "user",
            $"Unexpected channel: {created.Channel}");
    }

    [Fact]
    public async Task Export_ShouldReturnJson()
    {
        _factory.ResetDatabase();
        var resp = await _client.GetAsync("/api/data-rights/export?format=json");
        Assert.Equal(HttpStatusCode.OK, resp.StatusCode);
        Assert.Equal("application/json", resp.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Export_ShouldReturnPdf()
    {
        _factory.ResetDatabase();
        var resp = await _client.GetAsync("/api/data-rights/export?format=pdf");
        Assert.Equal(HttpStatusCode.OK, resp.StatusCode);
        Assert.Equal("application/pdf", resp.Content.Headers.ContentType?.MediaType);
    }
}
