// csharp
// File: `Domain.Tests/VesselVisitNotificationTest.cs`
namespace Domain.Tests;

using System;
using System.Collections.Generic;
using Domain.Model.VesselVisitNotification;
using Domain.Model.Vessel;
using Domain.Model.VesselType;
using Domain.Model.Representative;
using Domain.Model.Dock;
using Domain.Model.Organization;
using Domain.Model;
using Xunit;

public class VesselVisitNotificationTest
{
    private static string MakeFullContainerId(string baseId10)
    {
        // calculate ISO 6346 check digit for first 10 characters and return full 11-char id
        var letterValues = new Dictionary<char, int>
        {
            {'A',10}, {'B',12}, {'C',13}, {'D',14}, {'E',15}, {'F',16}, {'G',17}, {'H',18},
            {'J',20}, {'K',21}, {'L',23}, {'M',24}, {'N',25}, {'P',27}, {'Q',28}, {'R',29},
            {'S',30}, {'T',31}, {'U',32}, {'V',34}, {'W',35}, {'X',36}, {'Y',37}, {'Z',38}
        };

        int sum = 0;
        for (int i = 0; i < 10; i++)
        {
            char ch = char.ToUpperInvariant(baseId10[i]);
            int value = char.IsLetter(ch) ? letterValues[ch] : (ch - '0');
            sum += value * (1 << i);
        }
        int check = (sum % 11) % 10;
        return baseId10 + check.ToString();
    }

    private VesselType CreateSampleVesselType() =>
        new VesselType(
            new VesselTypeName("Container Ship"),
            new VesselTypeDescription("Large container vessel"),
            new Capacity(5000),
            new MaxRows(10),
            new MaxBays(20),
            new MaxTiers(8),
            new Size(100.5),
            new MinDockLength(250.0),
            new MaxSTSNumber(4),
            new VolumeOfContainers(150.0),
            new MaxTEUCapacity(6000)
        );

    private Representative CreateSampleRepresentative() =>
        new Representative(
            new RepresentativeId(1),
            new Name("Agent One"),
            new CitizenId("123456789"),
            new Nationality("Portuguese"),
            new Email("agent@example.com"),
            new Phone("+351912345678"),
            new OrganizationId(1)
        );

    private Dock CreateSampleDock() =>
        new Dock(
            new DockId(1),
            new DockName("Dock A"),
            new DockLocation("North Quay"),
            new DockLength(300.0),
            new DockDepth(12.5),
            new DockMaxDraft(11.0),
            new AllowedVesselTypes(new List<VesselType> { CreateSampleVesselType() })
        );

    [Fact]
    public void WhenCreatingVesselVisitNotification_WithValidData_ShouldInstantiateAndTransitionStates()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();

        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1,1,1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        // Act
        var now = DateTime.UtcNow;
        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel,
            rep,
            dock,
            arrival,
            departure,
            manifest,
            null,
            NotificationStatus.InProgress,
            now,
            now
        );

        // Assert initial
        Assert.NotNull(vvn);
        Assert.Equal(NotificationStatus.InProgress, vvn.Status);
        Assert.True(vvn.CanBeEdited());

        // Submit and approve (use officerId 1)
        vvn.Submit();
        Assert.Equal(NotificationStatus.Pending, vvn.Status);

        vvn.Approve(1);
        Assert.Equal(NotificationStatus.Approved, vvn.Status);
    }

    [Fact]
    public void WhenCreatingWithInvalidTimes_ShouldThrow()
    {
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();

        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(1)); // before arrival

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1,1,1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        Assert.Throws<ArgumentException>(() => {
            var _ = new VesselVisitNotification(
                new VesselVisitNotificationId(),
                vessel,
                rep,
                dock,
                arrival,
                departure,
                manifest,
                null,
                NotificationStatus.InProgress,
                DateTime.UtcNow,
                DateTime.UtcNow
            );
        });
    }

    //US2.2.9

    [Fact]
    public void WhenSubmitting_FromInProgress_ShouldChangeToPending()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();
        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1, 1, 1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel, rep, dock, arrival, departure, manifest, null,
            NotificationStatus.InProgress, DateTime.UtcNow, DateTime.UtcNow
        );

        // Act
        vvn.Submit();

        // Assert
        Assert.Equal(NotificationStatus.Pending, vvn.Status);
    }

    [Fact]
    public void WhenSubmitting_FromNonInProgressStatus_ShouldThrowException()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();
        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1, 1, 1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel, rep, dock, arrival, departure, manifest, null,
            NotificationStatus.InProgress, DateTime.UtcNow, DateTime.UtcNow
        );

        vvn.Submit();

        // Act & Assert
        var exception = Assert.Throws<InvalidOperationException>(() => vvn.Submit());
        Assert.Contains("Can only submit notifications with InProgress status", exception.Message);
    }

    [Fact]
    public void WhenWithdrawing_FromInProgress_ShouldChangeToWithdrawn()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();
        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1, 1, 1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel, rep, dock, arrival, departure, manifest, null,
            NotificationStatus.InProgress, DateTime.UtcNow, DateTime.UtcNow
        );

        // Act
        vvn.Withdraw();

        // Assert
        Assert.Equal(NotificationStatus.Withdrawn, vvn.Status);
    }

    [Fact]
    public void WhenWithdrawing_FromNonInProgressStatus_ShouldThrowException()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();
        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1, 1, 1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel, rep, dock, arrival, departure, manifest, null,
            NotificationStatus.InProgress, DateTime.UtcNow, DateTime.UtcNow
        );

        vvn.Submit();

        // Act & Assert
        var exception = Assert.Throws<InvalidOperationException>(() => vvn.Withdraw());
        Assert.Contains("Can only withdraw notifications with InProgress status", exception.Message);
    }

    [Fact]
    public void WhenResuming_FromWithdrawn_ShouldChangeToInProgress()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();
        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1, 1, 1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel, rep, dock, arrival, departure, manifest, null,
            NotificationStatus.InProgress, DateTime.UtcNow, DateTime.UtcNow
        );

        vvn.Withdraw();

        // Act
        vvn.Resume();

        // Assert
        Assert.Equal(NotificationStatus.InProgress, vvn.Status);
    }

    [Fact]
    public void WhenResuming_FromNonWithdrawnStatus_ShouldThrowException()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();
        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1, 1, 1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel, rep, dock, arrival, departure, manifest, null,
            NotificationStatus.InProgress, DateTime.UtcNow, DateTime.UtcNow
        );

        // Act & Assert (status inicial é InProgress)
        var exception = Assert.Throws<InvalidOperationException>(() => vvn.Resume());
        Assert.Contains("Can only resume withdrawn notifications", exception.Message);
    }

    [Fact]
    public void WhenSubmitting_ShouldUpdateTimestamp()
    {
        // Arrange
        var vesselType = CreateSampleVesselType();
        var vessel = new Vessel("1234567", "Evergreen", vesselType, "Maersk");
        var rep = CreateSampleRepresentative();
        var dock = CreateSampleDock();
        var arrival = new EstimatedArrival(DateTime.UtcNow.AddDays(2));
        var departure = new EstimatedDeparture(DateTime.UtcNow.AddDays(3));

        var container = new Container(
            new ContainerId(MakeFullContainerId("CSQU305438")),
            ContainerType.Dry,
            new ContainerWeight(1000),
            new ContainerPosition(1, 1, 1)
        );

        var manifest = new CargoManifest(new List<Container>(), new List<Container> { container });

        var vvn = new VesselVisitNotification(
            new VesselVisitNotificationId(),
            vessel, rep, dock, arrival, departure, manifest, null,
            NotificationStatus.InProgress, DateTime.UtcNow, DateTime.UtcNow
        );

        var originalUpdatedAt = vvn.UpdatedAt;
        System.Threading.Thread.Sleep(10);

        // Act
        vvn.Submit();

        // Assert
        Assert.True(vvn.UpdatedAt > originalUpdatedAt);
    }

}
