﻿using Application.DTOs.VesselVisitNotification;
using Application.IService;
using Application.Mappers;
using Domain.Factory;
using Domain.IRepository;
using Domain.Model.VesselVisitNotification;
using Domain.Model.Representative;
using Domain.Model.Dock;

namespace Application.Service;

public class VesselVisitNotificationService : IVesselVisitNotificationService
{
    private readonly IVesselVisitNotificationRepository _repository;
    private readonly IVesselRepository _vesselRepository;
    private readonly IRepresentativeRepository _representativeRepository;
    private readonly IDockRepository _dockRepository;
    private readonly IVesselVisitNotificationFactory _factory;

    public VesselVisitNotificationService(
        IVesselVisitNotificationRepository repository,
        IVesselRepository vesselRepository,
        IRepresentativeRepository representativeRepository,
        IDockRepository dockRepository,
        IVesselVisitNotificationFactory factory)
    {
        _repository = repository;
        _vesselRepository = vesselRepository;
        _representativeRepository = representativeRepository;
        _dockRepository = dockRepository;
        _factory = factory;
    }

    public async Task<VesselVisitNotificationResponseDTO> CreateNotification(CreateVesselVisitNotificationDTO dto)
    {
        var vessel = await _vesselRepository.GetVesselById(dto.VesselId);
        if (vessel == null)
            throw new ArgumentException($"Vessel with ID {dto.VesselId} not found");

        var representative = _representativeRepository.GetById(new RepresentativeId(dto.RepresentativeId));
        if (representative == null)
            throw new ArgumentException($"Representative with ID {dto.RepresentativeId} not found");

        var preferredDock = await _dockRepository.GetById(new DockId(dto.PreferredDockId));
        if (preferredDock == null)
            throw new ArgumentException($"Dock with ID {dto.PreferredDockId} not found");

        var estimatedArrival = new EstimatedArrival(dto.EstimatedArrival);
        var estimatedDeparture = new EstimatedDeparture(dto.EstimatedDeparture);
        var cargoManifest = VesselVisitNotificationMapper.ToCargoManifestDomain(dto.CargoManifest);
        var crewList = dto.CrewList != null ? VesselVisitNotificationMapper.ToCrewListDomain(dto.CrewList) : null;

        var notification = _factory.CreateNotification(
            vessel,
            representative,
            preferredDock,
            estimatedArrival,
            estimatedDeparture,
            cargoManifest,
            crewList
        );

        await _repository.Add(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }

    public async Task<VesselVisitNotificationResponseDTO?> UpdateNotification(int id, UpdateVesselVisitNotificationDTO dto)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return null;

        if (dto.EstimatedArrival.HasValue)
            notification.UpdateEstimatedArrival(new EstimatedArrival(dto.EstimatedArrival.Value));

        if (dto.EstimatedDeparture.HasValue)
            notification.UpdateEstimatedDeparture(new EstimatedDeparture(dto.EstimatedDeparture.Value));

        if (dto.PreferredDockId.HasValue)
        {
            var dock = await _dockRepository.GetById(new DockId(dto.PreferredDockId.Value));
            if (dock != null)
                notification.UpdatePreferredDock(dock);
        }

        if (dto.CargoManifest != null)
        {
            var cargoManifest = VesselVisitNotificationMapper.ToCargoManifestDomain(dto.CargoManifest);
            notification.UpdateCargoManifest(cargoManifest);
        }

        if (dto.CrewList != null)
        {
            var crewList = VesselVisitNotificationMapper.ToCrewListDomain(dto.CrewList);
            notification.UpdateCrewList(crewList);
        }

        await _repository.Update(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }

    public async Task<bool> DeleteNotification(int id)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return false;

        await _repository.Delete(notification);
        return true;
    }

    public async Task<VesselVisitNotificationResponseDTO?> GetById(int id)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        return notification == null ? null : VesselVisitNotificationMapper.ToDto(notification);
    }

    public async Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetAll()
    {
        var notifications = await _repository.GetAll();
        return notifications.Select(VesselVisitNotificationMapper.ToDto);
    }

    public async Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetByStatus(NotificationStatus status)
    {
        var notifications = await _repository.GetByStatus(status);
        return notifications.Select(VesselVisitNotificationMapper.ToDto);
    }

    public async Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetByVesselId(int vesselId)
    {
        var notifications = await _repository.GetByVesselId(vesselId);
        return notifications.Select(VesselVisitNotificationMapper.ToDto);
    }

    public async Task<IEnumerable<VesselVisitNotificationResponseDTO>> GetByRepresentativeId(long representativeId)
    {
        var notifications = await _repository.GetByRepresentativeId(representativeId);
        return notifications.Select(VesselVisitNotificationMapper.ToDto);
    }

    public async Task<VesselVisitNotificationResponseDTO?> ApproveNotification(int id)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return null;

        notification.Approve();
        await _repository.Update(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }

    public async Task<VesselVisitNotificationResponseDTO?> RejectNotification(int id)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return null;

        notification.Reject();
        await _repository.Update(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }

    public async Task<VesselVisitNotificationResponseDTO?> SubmitNotification(int id)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return null;

        notification.Submit();
        await _repository.Update(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }

    public async Task<VesselVisitNotificationResponseDTO?> WithdrawNotification(int id)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return null;

        notification.Withdraw();
        await _repository.Update(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }

    public async Task<VesselVisitNotificationResponseDTO?> ResumeNotification(int id)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return null;

        notification.Resume();
        await _repository.Update(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }
    
public async Task<VesselVisitNotificationResponseDTO?> UpdateStatus(int id, NotificationStatus status)
    {
        var notification = await _repository.GetById(new VesselVisitNotificationId(id));
        if (notification == null)
            return null;
    
        notification.ChangeStatus(status);
        await _repository.Update(notification);
        return VesselVisitNotificationMapper.ToDto(notification);
    }
    
}