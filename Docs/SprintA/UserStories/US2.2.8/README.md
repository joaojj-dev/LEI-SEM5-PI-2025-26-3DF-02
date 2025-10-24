# US2.2.8 - Create / Submit Vessel Visit Notification
=======================================

# 1. Requirements

US2.2.8 - As a Shipping Agent Representative, I want to create/submit a Vessel Visit Notification, so that the vessel berthing and subsequent (un)loading operations at the port are scheduled and planned in space and timely manner.

### Acceptance Criteria

• A notification must reference a Vessel, a Representative and a preferred Dock.  
• The notification must contain estimated arrival and departure times, cargo manifest and optional crew list.  
• The notification supports lifecycle operations: create, update (while editable), submit (for approval), withdraw, resume, approve and reject.

### 1.1 Specifications and feedback from client (examples)

> **Question:** What should be the minimal required fields for creating a Vessel Visit Notification?  
> **Answer:** A reference to an existing Vessel, the Representative creating the notification, preferred Dock (optional) and estimated arrival/departure times. Cargo manifest and crew list are optional but recommended.

> **Question:** Can a submitted notification be edited?  
> **Answer:** No. Once submitted, the notification moves to a workflow state where only specific actions (withdraw, approve, reject) are allowed. Updates are only allowed while in an editable state.

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.8-DM.svg)

The domain excerpt shows the `VesselVisitNotification` aggregate with value objects for times, manifest and references to external aggregates (Vessel, Representative, Dock). It includes domain operations like Submit, Approve, Reject, Withdraw and Resume.

## 2.2 Class Diagram (Level 3)

![Class Diagram - Level 3](../../Level3/ImplementationView/US2.2.8/svg/US2.2.8-CD.svg)

The simplified Class Diagram (Level 3) shows the main layers involved:
- Web API controller (`VesselVisitNotificationController`) exposing create/update/submit/withdraw/resume/approve/reject endpoints  
- Application service (`IVesselVisitNotificationService` / `VesselVisitNotificationService`) implementing business workflow rules  
- Domain aggregate (`VesselVisitNotification`) and value objects  
- Repository (`IVesselVisitNotificationRepository` / `VesselVisitNotificationRepository`) and DataModel

> PUML: `Docs/SprintA/Level3/ImplementationView/US2.2.8/puml/US2.2.8-CD.puml`

## 2.3 Sequence Diagram (Level 3)

![Sequence Diagram - Level 3](../../Level3/ProcessesView/US2.2.8/svg/US2.2.8-SD.svg)

> PUML: `Docs/SprintA/Level3/ProcessesView/US2.2.8/puml/US2.2.8-SD.puml`

## 2.4 System Sequence Diagram (Level 1 - SSD)

![System Sequence Diagram](../../Level1/ProcessesView/US2.2.8/svg/US2.2.8-SSD.svg)

> PUML: `Docs/SprintA/Level1/ProcessesView/US2.2.8/puml/US2.2.8-SSD.puml`

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](../../Level3/ProcessesView/US2.2.8/svg/US2.2.8-SD.svg)

Key flows:
1. Create notification: validate references (vessel, representative), create aggregate, persist.  
2. Submit notification: change status to Pending and persist.  
3. Approve/Reject: domain commands that change status accordingly.  
4. Withdraw/Resume: allowed transitions for the notifier.

## 3.2 Class Diagram

![Class Diagram](../../Level3/ImplementationView/US2.2.8/svg/US2.2.8-CD.svg)

## 3.3 Implementation Details

### 3.3.1 API Endpoints
- `POST /api/vesselvisitnotification` - Create notification  
- `PUT /api/vesselvisitnotification/{id}` - Update notification (only when editable)  
- `PATCH /api/vesselvisitnotification/{id}/submit` - Submit  
- `PATCH /api/vesselvisitnotification/{id}/withdraw` - Withdraw  
- `PATCH /api/vesselvisitnotification/{id}/resume` - Resume  
- `PATCH /api/vesselvisitnotification/{id}/approve` - Approve  
- `PATCH /api/vesselvisitnotification/{id}/reject` - Reject  
- `GET /api/vesselvisitnotification/{id}` - Get by id  
- `GET /api/vesselvisitnotification` - Get all  
- `GET /api/vesselvisitnotification/status/{status}` - Get by status

### 3.3.2 Key Classes
- `VesselVisitNotificationController` - handles HTTP requests  
- `IVesselVisitNotificationService` / `VesselVisitNotificationService` - business workflow rules  
- `VesselVisitNotification` - domain aggregate root  
- `VesselVisitNotificationFactory` - creates domain objects  
- `IVesselVisitNotificationRepository` / `VesselVisitNotificationRepository` - persistence  
- `VesselVisitNotificationMapper` - map domain <-> data model

### 3.3.3 Validation Rules
- Vessel, Representative (and preferred Dock if provided) must exist  
- Estimated arrival < estimated departure  
- Cargo manifest entries must reference known container types (if modeled)  
- Once submitted, the notification is not editable until withdrawn or rejected

## 3.4 Tests

### 3.4.1 Unit Tests
- Aggregate lifecycle tests (submit/approve/reject/withdraw/resume)  
- Factory and value object validation tests  
- Service tests for workflow transitions and validation

### 3.4.2 Integration Tests
- End-to-end API flows (create -> submit -> approve/reject)  
- Persistence and mapping tests

## 3.5 Database Schema (high-level)
- `VesselVisitNotifications` table with columns: Id, VesselId, RepresentativeId, PreferredDockId, EstimatedArrival, EstimatedDeparture, CargoManifest (json/text), CrewList (json/text), Status, CreatedAt, UpdatedAt
- Indexes on `VesselId`, `RepresentativeId` and `Status` to support queries

# 4. Notes & Next Steps
- The PUMLs for other levels are available in the `Docs/SprintA/Level*` folders referenced above.  
- If you want, I can generate/update the SVGs from PUML files and place them in the corresponding `svg/` folders.
