// csharp
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using WebApi.IntegrationTests.Helpers;
using Xunit;
using DataModel.Repository;

namespace WebApi.IntegrationTests.Tests
{
    public class VesselVisitNotificationIntegrationTests
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;
        private readonly IntegrationTestsWebApplicationFactory<Program> _factory;

        public VesselVisitNotificationIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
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
            var scopedServices = scope.ServiceProvider;
            var db = scopedServices.GetRequiredService<AbsanteeContext>();
            Utilities.ReinitializeDbForTests(db);
        }

        [Fact]
        public async Task Submit_ShouldTransitionToPending()
        {
            var notificationId = await CreateInProgressNotificationAsync();

            var response = await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/submit", null);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Pending");
        }

        [Fact]
        public async Task Approve_ShouldTransitionToApproved()
        {
            var notificationId = await CreatePendingNotificationAsync();
            var approveRequest = new { officerId = 1 };

            var response = await _client.PatchAsJsonAsync($"/api/VesselVisitNotification/{notificationId}/approve", approveRequest);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Approved");
        }

        [Fact]
        public async Task Reject_ShouldTransitionToRejected()
        {
            var notificationId = await CreatePendingNotificationAsync();
            var rejectRequest = new { officerId = 1, reason = "Test rejection" };

            var response = await _client.PatchAsJsonAsync($"/api/VesselVisitNotification/{notificationId}/reject", rejectRequest);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Rejected");
        }

        [Fact]
        public async Task Withdraw_ShouldTransitionToWithdrawn()
        {
            var notificationId = await CreateInProgressNotificationAsync();

            var response = await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/withdraw", null);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Withdrawn");
        }

        [Fact]
        public async Task Resume_ShouldTransitionToInProgress()
        {
            var notificationId = await CreateInProgressNotificationAsync();
            await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/withdraw", null);

            var response = await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/resume", null);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("InProgress");
        }

        [Fact]
        public async Task Submit_ShouldFailWhenNotInProgress()
        {
            var notificationId = await CreatePendingNotificationAsync();

            var response = await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/submit", null);

            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task GetById_ShouldReflectStateChange()
        {
            var notificationId = await CreateInProgressNotificationAsync();
            await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/submit", null);

            var response = await _client.GetAsync($"/api/VesselVisitNotification/{notificationId}");
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            body.Should().Contain("Pending");
        }

        // --- Novos testes que verificam DecisionLogs ---

        [Fact]
        public async Task Approve_ShouldSetApprovedAndAddDecisionLog()
        {
            var notificationId = await CreatePendingNotificationAsync();
            var approveRequest = new { officerId = 42L };

            var response = await _client.PatchAsJsonAsync($"/api/VesselVisitNotification/{notificationId}/approve", approveRequest);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Approved");

            using var doc = JsonDocument.Parse(body);
            if (doc.RootElement.TryGetProperty("decisionLogs", out var logs) && logs.GetArrayLength() > 0)
            {
                var first = logs[0];
                first.GetProperty("officerId").GetInt64().Should().Be(42);
                first.GetProperty("outcome").GetString().Should().Be("Approved");
            }
            else
            {
                Assert.False(true, "DecisionLogs not present after approve");
            }
        }

        [Fact]
        public async Task Reject_ShouldSetRejectedAndAddDecisionLogWithReason()
        {
            var notificationId = await CreatePendingNotificationAsync();
            var rejectRequest = new { officerId = 99L, reason = "Invalid papers" };

            var response = await _client.PatchAsJsonAsync($"/api/VesselVisitNotification/{notificationId}/reject", rejectRequest);
            var body = await response.Content.ReadAsStringAsync();

            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Rejected");

            using var doc = JsonDocument.Parse(body);
            if (doc.RootElement.TryGetProperty("decisionLogs", out var logs) && logs.GetArrayLength() > 0)
            {
                var first = logs[0];
                first.GetProperty("officerId").GetInt64().Should().Be(99);
                first.GetProperty("outcome").GetString().Should().Be("Rejected");
                first.GetProperty("reason").GetString().Should().Be("Invalid papers");
            }
            else
            {
                Assert.False(true, "DecisionLogs not present after reject");
            }
        }

        // --- Helpers ---

        private async Task<int> CreateInProgressNotificationAsync()
        {
            return await CreateNotificationAsync();
        }

        private async Task<int> CreatePendingNotificationAsync()
        {
            var id = await CreateInProgressNotificationAsync();
            var submitResp = await _client.PatchAsync($"/api/VesselVisitNotification/{id}/submit", null);
            submitResp.EnsureSuccessStatusCode();
            return id;
        }

        private async Task<int> CreateNotificationAsync()
        {
            var dto = new
            {
                vesselId = 1,
                representativeId = 1,
                preferredDockId = 1,
                estimatedArrival = DateTime.UtcNow.AddDays(7).ToString("yyyy-MM-ddTHH:mm:ss"),
                estimatedDeparture = DateTime.UtcNow.AddDays(10).ToString("yyyy-MM-ddTHH:mm:ss"),
                cargoManifest = new
                {
                    containersToUnload = new[]
                    {
                        new
                        {
                            containerId = "CSQU3054383",
                            type = "DRY",
                            weightKg = 100,
                            bay = 2,
                            row = 3,
                            tier = 1
                        }
                    },
                    containersToLoad = new[]
                    {
                        new
                        {
                            containerId = "MSCU6639870",
                            type = "DRY",
                            weightKg = 100,
                            bay = 2,
                            row = 3,
                            tier = 1
                        }
                    }
                },
                crewList = new[]
                {
                    new
                    {
                        name = "John Doe",
                        citizenId = "314538732",
                        nationality = "PORTUGAL"
                    }
                }
            };

            System.Diagnostics.Debug.WriteLine("=== Sending POST request ===");
            System.Diagnostics.Debug.WriteLine(JsonSerializer.Serialize(dto, new JsonSerializerOptions { WriteIndented = true }));

            var response = await _client.PostAsJsonAsync("/api/VesselVisitNotification", dto);
            var body = await response.Content.ReadAsStringAsync();

            System.Diagnostics.Debug.WriteLine($"=== Response Status: {response.StatusCode} ===");
            System.Diagnostics.Debug.WriteLine("=== Response Body ===");
            System.Diagnostics.Debug.WriteLine(body);
            System.Diagnostics.Debug.WriteLine("=== End Response ===");

            if (!response.IsSuccessStatusCode)
            {
                throw new InvalidOperationException(
                    $"Failed to create notification. Status: {response.StatusCode}, Body: {body}"
                );
            }

            response.StatusCode.Should().Be(HttpStatusCode.Created, because: body);

            return ExtractIdFromResponse(body);
        }

        private int ExtractIdFromResponse(string body)
        {
            using var doc = JsonDocument.Parse(body);
            if (doc.RootElement.TryGetProperty("id", out var idProp))
                return idProp.GetInt32();

            throw new InvalidOperationException("Could not extract ID from response");
        }
    }
}
