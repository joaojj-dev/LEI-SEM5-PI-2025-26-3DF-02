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
    public class VesselVisitNotificationStateIntegrationTest
        : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;
        private readonly IntegrationTestsWebApplicationFactory<Program> _factory;

        public VesselVisitNotificationStateIntegrationTest(IntegrationTestsWebApplicationFactory<Program> factory)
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
            // Arrange - cria em InProgress
            var notificationId = await CreateInProgressNotificationAsync();

            // Act - submete para Pending
            var response = await _client.PatchAsync(
                $"/api/VesselVisitNotification/{notificationId}/submit",
                null
            );
            var body = await response.Content.ReadAsStringAsync();

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Pending");
        }

        [Fact]
        public async Task Approve_ShouldTransitionToApproved()
        {
            // Arrange - cria e submete para Pending
            var notificationId = await CreatePendingNotificationAsync();

            var approveRequest = new { officerId = 1 };

            // Act
            var response = await _client.PatchAsJsonAsync(
                $"/api/VesselVisitNotification/{notificationId}/approve",
                approveRequest
            );
            var body = await response.Content.ReadAsStringAsync();

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Approved");
        }

        [Fact]
        public async Task Reject_ShouldTransitionToRejected()
        {
            // Arrange
            var notificationId = await CreatePendingNotificationAsync();

            var rejectRequest = new { officerId = 1, reason = "Test rejection" };

            // Act
            var response = await _client.PatchAsJsonAsync(
                $"/api/VesselVisitNotification/{notificationId}/reject",
                rejectRequest
            );
            var body = await response.Content.ReadAsStringAsync();

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Rejected");
        }

        [Fact]
        public async Task Withdraw_ShouldTransitionToWithdrawn()
        {
            // Arrange
            var notificationId = await CreateInProgressNotificationAsync();

            // Act
            var response = await _client.PatchAsync(
                $"/api/VesselVisitNotification/{notificationId}/withdraw",
                null
            );
            var body = await response.Content.ReadAsStringAsync();

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("Withdrawn");
        }

        [Fact]
        public async Task Resume_ShouldTransitionToInProgress()
        {
            // Arrange - criar, submeter e depois retirar
            var notificationId = await CreateInProgressNotificationAsync();
            await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/withdraw", null);

            // Act
            var response = await _client.PatchAsync(
                $"/api/VesselVisitNotification/{notificationId}/resume",
                null
            );
            var body = await response.Content.ReadAsStringAsync();

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK, because: body);
            body.Should().Contain("InProgress");
        }

        [Fact]
        public async Task Submit_ShouldFailWhenNotInProgress()
        {
            // Arrange - criar já em Pending
            var notificationId = await CreatePendingNotificationAsync();

            // Act - tentar submeter novamente
            var response = await _client.PatchAsync(
                $"/api/VesselVisitNotification/{notificationId}/submit",
                null
            );

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        }

        [Fact]
        public async Task GetById_ShouldReflectStateChange()
        {
            // Arrange
            var notificationId = await CreateInProgressNotificationAsync();
            
            await _client.PatchAsync($"/api/VesselVisitNotification/{notificationId}/submit", null);

            // Act
            var response = await _client.GetAsync($"/api/VesselVisitNotification/{notificationId}");
            var body = await response.Content.ReadAsStringAsync();

            // Assert
            response.StatusCode.Should().Be(HttpStatusCode.OK);
            body.Should().Contain("Pending");
        }

        private async Task<int> CreateInProgressNotificationAsync()
        {
            // POST cria diretamente em InProgress (status default da factory)
            return await CreateNotificationAsync();
        }

        private async Task<int> CreatePendingNotificationAsync()
        {
            // Cria InProgress e depois submete
            var id = await CreateInProgressNotificationAsync();
            await _client.PatchAsync($"/api/VesselVisitNotification/{id}/submit", null);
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
        System.Diagnostics.Debug.WriteLine($"=== Response Body ===");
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