# US 4.1.3 - Search and List Operation Plans for a Given Day or Period

================================================================================================================

# 1. Requirements

US 4.1.3 - As a Logistics Operator, I want to search and list Operation Plans for a given day or period, so that I can quickly review all scheduled activities within that timeframe.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* The REST API must support querying Operation Plans by date range and/or vessel identifier.
* The SPA must provide a searchable and filterable table showing plan summaries (vessel, dock, start/end time, assigned resources).
* Results must be sortable (e.g., by start time, vessel name, expected delay).

**From the client clarifications:**

> There are no available questions for this User Story.

### 1.2 Acceptance Criteria:

* **AC1:** The REST API must support querying Operation Plans by date range and/or vessel identifier.
* **AC2:** The SPA must provide a searchable and filterable table showing plan summaries, including vessel, dock, start/end times, and assigned resources.
* **AC3:** Results must be sortable (e.g., by start time, vessel name, expected delay).

### 1.3 Constraints and Dependencies

* REST filters: `from`, `to`, `vesselId`; protected by IAM (plan:read) via gateway + service.
* Sorting and additional client filters (vessel, dock, resources, createdBy, algorithm) handled in SPA for responsiveness.
* OEM API aggregates start/end, resources, and delay from operations; DB is read-only to other modules via REST.
* Swagger/OpenAPI must document query parameters and sortable fields for discoverability.

### 1.4 Related Components

* SPA OperationPlansListComponent (filters, sort toggles, inline search fields).
* OEM OperationPlanController/Service/Repository (range + vessel queries).
* IAM/Gateway for secured access.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](../../Level1/ProcessesView/US4.1.3/svg/US4.1.3-SSD.svg)

# 3. Design

Design notes:
* Server supports range/vessel filtering; SPA enriches with client-side filtering/sorting for UX speed.
* Table shows vessel, dock, start/end, resources, delay, createdBy, algorithm; sortable headers.
* IAM guards access; REST-only integration to OEM service.

## 3.1 Sequence Diagram

![Sequence Diagram](../../Level3/ProcessesView/US4.1.3/svg/US4.1.3-SD.svg)

## 3.2 Class Diagram
![Class Diagram](../../Level3/ImplementationView/US4.1.3/svg/US4.1.3-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML, it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams. The UI responsibilities (client filters/sort) and API responsibilities (range/vessel filtering) are explicitly separated.
