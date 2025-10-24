# US2.2.8 - Create / Submit Vessel Visit Notification

## 1. Requisitos

US2.2.8 - As a Shipping Agent Representative, I want to create/submit a Vessel Visit Notification, so that the vessel berthing and subsequent (un)loading operations at the port are scheduled and planned in space and timely manner.

### Acceptance Criteria

- A notification must reference a Vessel, a Representative and a preferred Dock.
- The notification must contain estimated arrival and departure times, cargo manifest and optional crew list.
- The notification supports lifecycle operations: create, update (while editable), submit (for approval), withdraw, resume, approve and reject.

## 2. Analysis

### 2.1 Excerpt from Domain Model (DM)

![Domain Model](svg/US2.2.13-DM.svg)

O excerto do Domain Model mostra o agregado `VesselVisitNotification` com os principais value objects e referências externas (Vessel, Representative, Dock). As operações de domínio principais (Submit, Approve, Reject, Withdraw, Resume) e métodos de atualização de campos estão expostos como métodos do agregado.

### 2.2 Class Diagram (Level 3)

Para o diagrama de classes simplificado (Level 3) usar:

![Class Diagram - Level 3](../../Level3/ImplementationView/US2.2.8/svg/US2.2.8-CD.svg)

### 2.3 Sequence Diagram (Level 3)

Para o diagrama de sequência detalhado (Level 3) usar:

![Sequence Diagram - Level 3](../../Level3/ProcessesView/US2.2.8/svg/US2.2.8-SD.svg)

### 2.4 System Sequence Diagram (Level 1 - SSD)

Visão simplificada do sistema (SSD - Level 1):

![System Sequence Diagram - Level 1](../../Level1/ProcessesView/US2.2.8/svg/US2.2.8-SSD.svg)

## 3. Design

Resumo das camadas envolvidas:

- Controller: `VesselVisitNotificationController` — expõe endpoints para criar, actualizar, submeter, retirar, retomar e gerir notificações.
- Application: `IVesselVisitNotificationService` / `VesselVisitNotificationService` — orquestra validações, resoluções de referências, fabrico do agregado e persistência.
- Domain: `VesselVisitNotification` (aggregate root) com value objects `EstimatedArrival`, `EstimatedDeparture`, `CargoManifest`, `CrewList` e enum `NotificationStatus`.
- Infrastructure: `IVesselVisitNotificationRepository` / `VesselVisitNotificationRepository`, `VesselVisitNotificationMapper`, `VesselVisitNotificationDataModel` e `AbsanteeContext`.

## 4. Endpoints (exemplos)

- `POST /api/vesselvisitnotification` - Create notification
- `PUT /api/vesselvisitnotification/{id}` - Update notification
- `PATCH /api/vesselvisitnotification/{id}/submit` - Submit
- `PATCH /api/vesselvisitnotification/{id}/withdraw` - Withdraw
- `PATCH /api/vesselvisitnotification/{id}/resume` - Resume
- `PATCH /api/vesselvisitnotification/{id}/approve` - Approve
- `PATCH /api/vesselvisitnotification/{id}/reject` - Reject
- `GET /api/vesselvisitnotification/{id}` - Get by id
- `GET /api/vesselvisitnotification` - Get all
- `GET /api/vesselvisitnotification/status/{status}` - Get by status

## 5. Notes & Next Steps

- Os ficheiros PUML estão disponíveis em `Docs/SprintA/Level3/ImplementationView/US2.2.8/puml/` e `Docs/SprintA/Level3/ProcessesView/US2.2.8/puml/` (CD e SD respetivamente) e o SSD em `Docs/SprintA/Level1/ProcessesView/US2.2.8/puml/`.
- Se quiseres, posso gerar os SVGs correspondentes e colocá‑los nas respetivas pastas `svg/` com o mesmo nome do PUML (faço isso se confirmares que queres que eu gere aqui).
