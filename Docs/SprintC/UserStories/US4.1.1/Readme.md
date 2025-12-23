# US 4.1.1 - OEM as Independent Back-end Service

================================================================================================================

# 1. Requirements

US 4.1.1 - As a Project Manager, I want the team to develop the Operations & Execution Management (OEM) module as an independent back-end service so that the system architecture remains modular, decentralized, and maintainable, allowing each component to evolve independently while ensuring seamless integration with existing modules.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* OEM must be an independent back-end service, respecting modular architecture and REST-only integration.

**From the client clarifications:**

> There are no available questions for this User Story.

### 1.2 Acceptance Criteria:

* **AC1:** The module must follow architectural good practices.
* **AC2:** It must expose a REST-based API with endpoints for CRUD operations on all managed business concepts.
* **AC3:** The API must be properly documented (e.g., Swagger/OpenAPI).
* **AC4:** Inter-module communication must occur exclusively via REST API calls — no direct database access.
* **AC5:** Authentication and authorization must be integrated and comply with the IAM-based, RBAC and ABAC approaches taken in Sprint B.

### 1.3 Constraints and Dependencies

* Uses the existing IAM (RBAC/ABAC) stack from Sprint B; all routes guarded by JWT validation at gateway + service level.
* Consumption by other modules (Planning & Scheduling, Execution) is REST-only via API Gateway; DB is private to OEM.
* API documentation is published via Swagger/OpenAPI and must remain aligned with deployed endpoints.

### 1.4 Related Components

* API Gateway (routing, token introspection).
* OEM CRUD controllers/services/repositories.
* OpenAPI publisher + health endpoints for observability.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](../../Level1/ProcessesView/US4.1.1/svg/US4.1.1-SSD.svg)

# 3. Design

Main design choices:
* REST-only integration exposed through controllers; no shared database access across modules.
* Swagger/OpenAPI published for traceability and client generation.
* IAM guardrails enforced at gateway and service (AuthMiddleware with RBAC/ABAC).
* CRUD coverage for OEM business concepts (operation plans and related resources).

## 3.1 Sequence Diagram

![Sequence Diagram](../../Level3/ProcessesView/US4.1.1/svg/US4.1.1-SD.svg)

## 3.2 Class Diagram
![Class Diagram](../../Level3/ImplementationView/US4.1.1/svg/US4.1.1-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML, it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams. Security (JWT/RBAC/ABAC) and REST-only boundaries are highlighted to reinforce the modular, independent nature of the OEM service.
