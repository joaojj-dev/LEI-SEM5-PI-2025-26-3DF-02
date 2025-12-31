using Application.Services.Privacy;
using Domain.IRepository;
using Domain.Model;
using Moq;
using Xunit;

namespace Application.Tests;

public class PrivacyPolicyServiceTests
{
    [Fact]
    public async Task ArchiveAsync_ShouldThrow_WhenPolicyIsCurrent()
    {
        var repo = new Mock<IPrivacyPolicyRepository>();
        var ackRepo = new Mock<IPolicyAcknowledgementRepository>();
        var policy = new PrivacyPolicy("1.0.0", "content", null, "test") { Id = 1 };
        repo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(policy);

        var svc = new PrivacyPolicyService(repo.Object, ackRepo.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(() => svc.ArchiveAsync(1));
        repo.Verify(r => r.ArchiveAsync(It.IsAny<long>()), Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_ShouldThrow_WhenPolicyIsCurrent()
    {
        var repo = new Mock<IPrivacyPolicyRepository>();
        var ackRepo = new Mock<IPolicyAcknowledgementRepository>();
        var policy = new PrivacyPolicy("1.0.0", "content", null, "test") { Id = 1 };
        repo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(policy);

        var svc = new PrivacyPolicyService(repo.Object, ackRepo.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(() => svc.DeleteAsync(1));
        repo.Verify(r => r.DeleteAsync(It.IsAny<long>()), Times.Never);
    }

    [Fact]
    public async Task ArchiveAsync_ShouldCallRepo_WhenNotCurrent()
    {
        var repo = new Mock<IPrivacyPolicyRepository>();
        var ackRepo = new Mock<IPolicyAcknowledgementRepository>();
        var policy = new PrivacyPolicy("1.0.0", "content", null, "test") { Id = 1 };
        policy.Archive(); // mark not current
        repo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(policy);

        var svc = new PrivacyPolicyService(repo.Object, ackRepo.Object);
        await svc.ArchiveAsync(1);

        repo.Verify(r => r.ArchiveAsync(1), Times.Once);
        repo.Verify(r => r.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_ShouldCallRepo_WhenNotCurrent()
    {
        var repo = new Mock<IPrivacyPolicyRepository>();
        var ackRepo = new Mock<IPolicyAcknowledgementRepository>();
        var policy = new PrivacyPolicy("1.0.0", "content", null, "test") { Id = 1 };
        policy.Archive();
        repo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(policy);

        var svc = new PrivacyPolicyService(repo.Object, ackRepo.Object);
        await svc.DeleteAsync(1);

        repo.Verify(r => r.DeleteAsync(1), Times.Once);
        repo.Verify(r => r.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task GetHistory_ShouldRequestNonArchived_ByDefault()
    {
        var repo = new Mock<IPrivacyPolicyRepository>();
        var ackRepo = new Mock<IPolicyAcknowledgementRepository>();
        repo.Setup(r => r.GetHistoryAsync(false)).ReturnsAsync(Enumerable.Empty<PrivacyPolicy>());

        var svc = new PrivacyPolicyService(repo.Object, ackRepo.Object);
        var result = await svc.GetHistoryAsync();

        Assert.NotNull(result);
        repo.Verify(r => r.GetHistoryAsync(false), Times.Once);
    }

    [Fact]
    public async Task GetHistory_ShouldIncludeArchived_WhenRequested()
    {
        var repo = new Mock<IPrivacyPolicyRepository>();
        var ackRepo = new Mock<IPolicyAcknowledgementRepository>();
        repo.Setup(r => r.GetHistoryAsync(true)).ReturnsAsync(Enumerable.Empty<PrivacyPolicy>());

        var svc = new PrivacyPolicyService(repo.Object, ackRepo.Object);
        var result = await svc.GetHistoryAsync(true);

        Assert.NotNull(result);
        repo.Verify(r => r.GetHistoryAsync(true), Times.Once);
    }
}
