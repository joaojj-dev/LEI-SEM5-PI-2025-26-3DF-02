using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using WebApi.IntegrationTests.Helpers;
using Xunit;

namespace WebApi.IntegrationTests.Tests;

public class PrivacyPolicyIntegrationTests : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly IntegrationTestsWebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    public PrivacyPolicyIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = _factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false
        });
    }

    private record PublishRequest(string Version, string Content);
    private record PolicyDto(long Id, string Version, bool IsCurrent, bool IsArchived);
    private record StatusDto(string CurrentVersion, DateTime PublishedAt, bool RequiresAcknowledgement);

    [Fact]
    public async Task Publish_Archive_ShouldHideFromPublicHistory()
    {
        // fresh db
        _factory.ResetDatabase();

        // publish v1
        var resp1 = await _client.PostAsJsonAsync("/api/privacy-policy", new PublishRequest("1.0.0", "content v1"), JsonOpts);
        Assert.Equal(HttpStatusCode.Created, resp1.StatusCode);
        var p1 = await resp1.Content.ReadFromJsonAsync<PolicyDto>(JsonOpts);
        Assert.NotNull(p1);

        // publish v1.0.1
        var resp2 = await _client.PostAsJsonAsync("/api/privacy-policy", new PublishRequest("1.0.1", "content v2"), JsonOpts);
        Assert.Equal(HttpStatusCode.Created, resp2.StatusCode);

        // public history: should list 2, none archived, current is last
        var publicHistory = await _client.GetFromJsonAsync<List<PolicyDto>>("/api/privacy-policy/history", JsonOpts);
        Assert.NotNull(publicHistory);
        Assert.Equal(2, publicHistory.Count);
        Assert.DoesNotContain(publicHistory, p => p!.IsArchived);

        // archive v1
        var archiveResp = await _client.PostAsync($"/api/privacy-policy/{p1!.Id}/archive", null);
        Assert.Equal(HttpStatusCode.OK, archiveResp.StatusCode);

        // public history now hides archived one
        var publicAfterArchive = await _client.GetFromJsonAsync<List<PolicyDto>>("/api/privacy-policy/history", JsonOpts);
        Assert.NotNull(publicAfterArchive);
        Assert.Single(publicAfterArchive);
        Assert.DoesNotContain(publicAfterArchive, p => p!.Id == p1.Id);

        // admin history includes archived
        var adminHistory = await _client.GetFromJsonAsync<List<PolicyDto>>("/api/privacy-policy/history/admin", JsonOpts);
        Assert.NotNull(adminHistory);
        Assert.Equal(2, adminHistory.Count);
        Assert.Contains(adminHistory, p => p!.Id == p1.Id && p.IsArchived);
    }

    [Fact]
    public async Task Acknowledge_Flow_ShouldClearFlag()
    {
        _factory.ResetDatabase();

        var publishResp = await _client.PostAsJsonAsync("/api/privacy-policy", new PublishRequest("1.0.0", "content v1"), JsonOpts);
        var published = await publishResp.Content.ReadFromJsonAsync<PolicyDto>(JsonOpts);
        Assert.NotNull(published);

        var status1 = await _client.GetFromJsonAsync<StatusDto>("/api/privacy-policy/status", JsonOpts);
        Assert.NotNull(status1);
        Assert.True(status1!.RequiresAcknowledgement);

        var ackResp = await _client.PostAsync($"/api/privacy-policy/{published!.Id}/acknowledge", null);
        Assert.Equal(HttpStatusCode.OK, ackResp.StatusCode);

        var status2 = await _client.GetFromJsonAsync<StatusDto>("/api/privacy-policy/status", JsonOpts);
        Assert.NotNull(status2);
        Assert.False(status2!.RequiresAcknowledgement);
    }
}
