# US 4.1.13 - Recording and Management of Operational Incidents

================================================================================================================

# 1. Requirements

US 4.1.13 - As a Logistics Operator, I want to record and manage incidents that affect the execution of port operations, so that delays and operational disruptions can be accurately tracked, scoped, and analyzed.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* The system must enable Logistics Operators to document, update, and track incidents impacting port operations.
* It must ensure accurate monitoring of disruptions and their effects on Vessel Visit Executions (VVEs).
* Each incident record must include a unique generated ID, a reference to its Incident Type, start and end timestamps, a severity level, a free-text description, and a responsible user.
* An incident may affect all ongoing VVEs, specific VVEs, or upcoming VVEs.

### 1.2 Acceptance Criteria:

* **AC1:** CRUD operations for incidents must be available via the REST API.
* **AC2:** The SPA must allow filtering and listing incidents by vessel, date range, severity, or status (active/resolved).
* **AC3:** The SPA must allow quickly associating or detaching affected VVEs.
* **AC4:** The SPA must highlight active incidents that are currently impacting operations.
* **AC5:** Each incident record must include:
    * a unique generated ID,
    * a reference to its Incident Type,
    * start and end timestamps (allowing ongoing incidents to remain marked as active),
    * a severity level (minor, major, critical),
    * a free-text description,
    * a responsible user (creator).
* **AC6:** An incident may affect:
    * all ongoing VVEs,
    * specific VVEs (manually selected),
    * upcoming VVEs planned for later execution.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.13-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.13-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.13-CD.svg)
