# US2.2.13 - Register and manage qualifications
=======================================

# 1. Requirements

US2.2.13 - As a Logistics Operator, I want to register and manage qualifications (create, update), so that staff members and resources can be consistently associated with the correct skills and certifications required for port operations.

### Acceptance Criteria

• Each qualification has a unique business code and a descriptive name.  
• Qualifications must be searchable and filterable by code or name.  
• A qualification must exist before it can be assigned to staff members or resources.  

### 1.1 Specifications and feedback from client (examples)

> **Question:** Should the qualification `code` be constrained to a specific format?  
> **Answer:** Use a short alphanumeric code (e.g., "STS-CRANE") but validation rules are simple: non-empty and unique.  

> **Question:** Can qualifications be deactivated instead of deleted?  
> **Answer:** Deactivation is preferable to deletion for auditability—however, this US only requires create/update/search; lifecycle operations (deactivate/reactivate) may be added in later US.

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](puml/US2.2.13-DM.puml)

The domain excerpt focuses on the `Qualification` aggregate with value objects for code, name and description and shows consumers (`StaffMember`, `Resource`). Qualifications are immutable value objects for their identity and the aggregate provides update methods.

## 2.2 Class Diagram

![Class Diagram](../../Level3/ImplementationView/US2.2.13/svg/US2.2.13-CD.svg)

The simplified Class Diagram (Level 3) shows the main layers involved:
- Web API controller (`QualificationController`) exposing create/update/get/search endpoints
- Application service (`IQualificationService` / `QualificationService`) implementing business rules (uniqueness of code)
- Domain aggregate (`Qualification`) and value objects
- Repository (`IQualificationRepository` / `QualificationRepository`) and DataModel

> PUML: `Docs/SprintA/Level3/ImplementationView/US2.2.13/puml/US2.2.13-CD.puml`

## 2.3 Sequence Diagram (Level 3)

![Sequence Diagram - Level 3](../../Level3/ProcessesView/US2.2.13/svg/US2.2.13-SD.svg)

> PUML: `Docs/SprintA/Level3/ProcessesView/US2.2.13/puml/US2.2.13-SD.puml`

## 2.4 System Sequence Diagram (Level 1 - SSD)

![System Sequence Diagram](../../Level1/ProcessesView/US2.2.13/svg/US2.2.13-SSD.svg)

> PUML: `Docs/SprintA/Level1/ProcessesView/US2.2.13/puml/US2.2.13-SSD.puml`

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](../../Level3/ProcessesView/US2.2.13/svg/US2.2.13-SD.svg)

Key flows:
1. Register qualification: validate uniqueness of code, create aggregate, persist.  
2. Update qualification: load aggregate, apply update methods, persist.  
3. Search qualifications: query repository with filters (code/name) and return results.

## 3.2 Class Diagram

![Class Diagram](../../Level3/ImplementationView/US2.2.13/svg/US2.2.13-CD.svg)

## 3.3 Implementation Details

### 3.3.1 API Endpoints
- `POST /api/qualification` - Create qualification  
- `PUT /api/qualification/{id}` - Update qualification  
- `GET /api/qualification` - Get all qualifications  
- `GET /api/qualification/{id}` - Get qualification by id  
- `GET /api/qualification/search?code=&name=` - Search qualifications

### 3.3.2 Key Classes
- `QualificationController` - handles HTTP requests  
- `IQualificationService` / `QualificationService` - business logic (ensure unique code)  
- `Qualification` - domain aggregate root  
- `QualificationFactory` - creates domain objects  
- `IQualificationRepository` / `QualificationRepository` - persistence  
- `QualificationMapper` - map domain <-> data model

### 3.3.3 Validation Rules
- `code` must be non-empty and unique  
- `name` must be non-empty  
- Description is optional but limited in length (e.g., 512 chars)

## 3.4 Tests

### 3.4.1 Unit Tests
- Value object validation tests (QualificationCode, QualificationName)  
- Factory creation tests  
- Service tests: uniqueness check, update flows  

### 3.4.2 Integration Tests
- API endpoint tests for create/update/search  
- Repository persistence tests

## 3.5 Database Schema (high-level)
- `Qualifications` table with columns: Id, Code (unique), Name, Description, CreatedAt, UpdatedAt
- Index on `Code` and `Name` to support search/filter operations

# 4. Notes & Next Steps
- The PUMLs for other levels are available in the `Docs/SprintA/Level*` folders referenced above.  
- If you want, I can generate/update the SVGs from PUML files and place them in the corresponding `svg/` folders.
