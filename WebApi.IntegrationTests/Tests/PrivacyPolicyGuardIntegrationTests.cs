using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using WebApi.IntegrationTests.Helpers;
using Xunit;

namespace WebApi.IntegrationTests.Tests;

public class PrivacyPolicyGuardIntegrationTests : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly IntegrationTestsWebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    private record PublishRequest(string Version, string Content);

    public PrivacyPolicyGuardIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = _factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false
        });
    }

    [Fact]
    public async Task Status_ShouldRequireAck_AfterPublish()
    {
        _factory.ResetDatabase();

        var publishResp = await _client.PostAsJsonAsync("/api/privacy-policy", new PublishRequest("1.0.0", "content"), JsonOpts);
        Assert.Equal(HttpStatusCode.Created, publishResp.StatusCode);

        var status = await _client.GetAsync("/api/privacy-policy/status");
        Assert.Equal(HttpStatusCode.OK, status.StatusCode);
        var payload = await status.Content.ReadFromJsonAsync<StatusDto>(JsonOpts);
        Assert.NotNull(payload);
        Assert.True(payload!.RequiresAcknowledgement);
    }

    [Fact]
    public async Task Acknowledge_ShouldClearFlag()
    {
        _factory.ResetDatabase();

        var publishResp = await _client.PostAsJsonAsync("/api/privacy-policy", new PublishRequest("1.0.0", "content"), JsonOpts);
        Assert.Equal(HttpStatusCode.Created, publishResp.StatusCode);
        var status1 = await _client.GetFromJsonAsync<StatusDto>("/api/privacy-policy/status", JsonOpts);
        Assert.NotNull(status1);
        Assert.True(status1!.RequiresAcknowledgement);

        var curr = await _client.GetFromJsonAsync<PolicyDto>("/api/privacy-policy/current", JsonOpts);
        Assert.NotNull(curr);

        var ack = await _client.PostAsync($"/api/privacy-policy/{curr!.Id}/acknowledge", null);
        Assert.Equal(HttpStatusCode.OK, ack.StatusCode);

        var status2 = await _client.GetFromJsonAsync<StatusDto>("/api/privacy-policy/status", JsonOpts);
        Assert.NotNull(status2);
        Assert.False(status2!.RequiresAcknowledgement);
    }

    private record PolicyDto(long Id, string Version, bool IsCurrent);
    private record StatusDto(string CurrentVersion, DateTime PublishedAt, bool RequiresAcknowledgement);
}
