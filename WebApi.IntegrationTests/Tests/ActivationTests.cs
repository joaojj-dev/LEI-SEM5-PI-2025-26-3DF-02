using System;
using System.Net;
using System.Net.Http;
using System.Net.Http.Json;
using System.Threading.Tasks;
using Application.DTO;
using Domain.Model;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace WebApi.IntegrationTests.Tests;

/// <summary>
/// Integration tests for US 3.2.6: Secure user activation via link.
/// </summary>
public class ActivationTests : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    private readonly IntegrationTestsWebApplicationFactory<Program> _factory;

    public ActivationTests(IntegrationTestsWebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Activate_WithInvalidToken_ReturnsBadRequest()
    {
        // Arrange
        var invalidToken = "invalid-token-12345";

        // Act
        var response = await _client.GetAsync($"/api/activate?token={invalidToken}");

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        var content = await response.Content.ReadFromJsonAsync<dynamic>();
        Assert.NotNull(content);
    }

    [Fact]
    public async Task Activate_WithMissingToken_ReturnsBadRequest()
    {
        // Act
        var response = await _client.GetAsync("/api/activate");

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Activate_WithValidTokenUnauthenticated_ReturnsAuthorizationUrl()
    {
        // Arrange
        using var scope = _factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DataModel.Repository.AbsanteeContext>();

        // Create a test user
        var userDataModel = new DataModel.Model.UserDataModel
        {
            ExternalId = "test-external-id-001",
            Email = "testuser@example.com",
            Name = "Test User",
            Role = "Viewer",
            IsActive = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        context.Users.Add(userDataModel);
        await context.SaveChangesAsync();

        // Create activation token
        var token = GenerateRandomToken();
        var tokenDataModel = new DataModel.Model.ActivationTokenDataModel
        {
            Token = token,
            UserId = userDataModel.Id,
            UserExternalId = userDataModel.ExternalId,
            ExpiresAt = DateTime.UtcNow.AddHours(24),
            IsConsumed = false,
            CreatedAt = DateTime.UtcNow
        };
        context.ActivationTokens.Add(tokenDataModel);
        await context.SaveChangesAsync();

        // Act
        var response = await _client.GetAsync($"/api/activate?token={token}");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var content = await response.Content.ReadFromJsonAsync<dynamic>();
        Assert.NotNull(content);

        // Should return authorization URL since user is not authenticated
        var requiresAuth = content?.GetProperty("requiresAuthentication").GetBoolean();
        Assert.True(requiresAuth);

        var authUrl = content?.GetProperty("authorizationUrl").GetString();
        Assert.NotNull(authUrl);
        Assert.Contains("protocol/openid-connect/auth", authUrl);
    }

    [Fact]
    public async Task Activate_WithExpiredToken_ReturnsBadRequest()
    {
        // Arrange
        using var scope = _factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DataModel.Repository.AbsanteeContext>();

        // Create a test user
        var userDataModel = new DataModel.Model.UserDataModel
        {
            ExternalId = "test-external-id-002",
            Email = "expireduser@example.com",
            Name = "Expired User",
            Role = "Viewer",
            IsActive = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        context.Users.Add(userDataModel);
        await context.SaveChangesAsync();

        // Create expired activation token
        var token = GenerateRandomToken();
        var tokenDataModel = new DataModel.Model.ActivationTokenDataModel
        {
            Token = token,
            UserId = userDataModel.Id,
            UserExternalId = userDataModel.ExternalId,
            ExpiresAt = DateTime.UtcNow.AddHours(-1), // Expired 1 hour ago
            IsConsumed = false,
            CreatedAt = DateTime.UtcNow.AddHours(-2)
        };
        context.ActivationTokens.Add(tokenDataModel);
        await context.SaveChangesAsync();

        // Act
        var response = await _client.GetAsync($"/api/activate?token={token}");

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        var content = await response.Content.ReadFromJsonAsync<dynamic>();
        Assert.NotNull(content);

        var error = content?.GetProperty("error").GetString();
        Assert.Equal("invalid_token", error);
    }

    [Fact]
    public async Task CompleteActivation_WithMismatchedUser_ReturnsBadRequest()
    {
        // This test simulates the scenario where a different user tries to use
        // someone else's activation token - should be rejected

        // Arrange
        using var scope = _factory.Services.CreateScope();
        var activationService = scope.ServiceProvider.GetRequiredService<Application.Services.Activation.IActivationService>();
        var userRepo = scope.ServiceProvider.GetRequiredService<Domain.IRepository.IUserRepository>();

        // Create user
        var user = new User("user-external-id-003", "user3@example.com", "User 3", UserRole.Viewer, false);
        var savedUser = await userRepo.AddAsync(user);

        // Generate activation token
        var token = await activationService.GenerateActivationTokenAsync(
            savedUser.Id,
            savedUser.ExternalId,
            expirationHours: 24
        );

        // Act - Try to activate with different external ID
        var result = await activationService.CompleteActivationAsync(token, "different-external-id");

        // Assert
        Assert.False(result.Success);
        Assert.Equal("UNAUTHORIZED_USER", result.ErrorCode);
    }

    [Fact]
    public async Task CompleteActivation_WithMatchingUser_ActivatesAccount()
    {
        // Arrange
        using var scope = _factory.Services.CreateScope();
        var activationService = scope.ServiceProvider.GetRequiredService<Application.Services.Activation.IActivationService>();
        var userRepo = scope.ServiceProvider.GetRequiredService<Domain.IRepository.IUserRepository>();

        // Create inactive user
        var user = new User("user-external-id-004", "user4@example.com", "User 4", UserRole.Viewer, false);
        var savedUser = await userRepo.AddAsync(user);

        Assert.False(savedUser.IsActive); // Initially inactive

        // Generate activation token
        var token = await activationService.GenerateActivationTokenAsync(
            savedUser.Id,
            savedUser.ExternalId,
            expirationHours: 24
        );

        // Act - Activate with correct external ID
        var result = await activationService.CompleteActivationAsync(token, savedUser.ExternalId);

        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.User);
        Assert.True(result.User.IsActive);

        // Verify user is now active in database
        var activatedUser = await userRepo.GetByExternalIdAsync(savedUser.ExternalId);
        Assert.NotNull(activatedUser);
        Assert.True(activatedUser.IsActive);
    }

    [Fact]
    public async Task CompleteActivation_TokenCanOnlyBeUsedOnce()
    {
        // Arrange
        using var scope = _factory.Services.CreateScope();
        var activationService = scope.ServiceProvider.GetRequiredService<Application.Services.Activation.IActivationService>();
        var userRepo = scope.ServiceProvider.GetRequiredService<Domain.IRepository.IUserRepository>();

        // Create user
        var user = new User("user-external-id-005", "user5@example.com", "User 5", UserRole.Viewer, false);
        var savedUser = await userRepo.AddAsync(user);

        // Generate activation token
        var token = await activationService.GenerateActivationTokenAsync(
            savedUser.Id,
            savedUser.ExternalId,
            expirationHours: 24
        );

        // Act - First activation (should succeed)
        var firstResult = await activationService.CompleteActivationAsync(token, savedUser.ExternalId);
        Assert.True(firstResult.Success);

        // Act - Second activation with same token (should fail)
        var secondResult = await activationService.CompleteActivationAsync(token, savedUser.ExternalId);

        // Assert
        Assert.False(secondResult.Success);
        Assert.Equal("EXPIRED_TOKEN", secondResult.ErrorCode);
    }

    [Fact]
    public async Task GenerateActivationLink_ReturnsValidUrl()
    {
        // Arrange
        using var scope = _factory.Services.CreateScope();
        var activationService = scope.ServiceProvider.GetRequiredService<Application.Services.Activation.IActivationService>();
        var userRepo = scope.ServiceProvider.GetRequiredService<Domain.IRepository.IUserRepository>();

        // Create user
        var user = new User("user-external-id-006", "user6@example.com", "User 6", UserRole.Viewer, false);
        var savedUser = await userRepo.AddAsync(user);

        // Generate token
        var token = await activationService.GenerateActivationTokenAsync(
            savedUser.Id,
            savedUser.ExternalId,
            expirationHours: 24
        );

        // Act
        var link = activationService.GenerateActivationLink(token, "http://localhost:4200");

        // Assert
        Assert.NotNull(link);
        Assert.StartsWith("http://localhost:4200/activate?token=", link);
        Assert.Contains(token, link);
    }

    private static string GenerateRandomToken()
    {
        return Convert.ToBase64String(Guid.NewGuid().ToByteArray())
            .Replace('+', '-')
            .Replace('/', '_')
            .TrimEnd('=');
    }
}

