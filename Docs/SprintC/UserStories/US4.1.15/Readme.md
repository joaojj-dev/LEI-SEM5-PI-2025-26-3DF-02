# US 4.1.15 - Recording and Management of Complementary Tasks During Vessel Visits

================================================================================================================

# 1. Requirements

US 4.1.15 - As a Logistics Operator, I want to record and manage Complementary Tasks performed during vessel visits, so that non-cargo activities (e.g., inspections, cleaning, maintenance) can be tracked and correlated with operational efficiency.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* The system must enable Logistics Operators to register, update, and track Complementary Tasks performed during vessel visits.
* This ensures proper documentation of non-cargo activities and their impact on cargo operations.
* A Complementary Task may run in parallel with ongoing cargo operations or temporarily suspend them.
* Each task record must include a unique generated ID, a reference to its Category, the responsible team, start and end timestamps, completion status, and the VVE.

### 1.2 Acceptance Criteria:

* **AC1:** A Complementary Task may:
    * run in parallel with ongoing cargo operations (e.g., inspection), or
    * temporarily suspend execution of cargo operations until completed (e.g., maintenance, safety procedures).
* **AC2:** CRUD operations for Complementary Tasks must be provided via the REST API.
* **AC3:** The SPA must provide:
    * a simple form to log or edit Complementary Tasks,
    * filtering and listing of tasks by vessel, date range, or status,
    * highlighting of ongoing tasks that are currently impacting operations.
* **AC4:** Each task record must include:
    * a unique generated ID,
    * a reference to its Category,
    * the responsible team or service,
    * start and end timestamps (time window),
    * the completion status (e.g., ongoing, completed),
    * the VVE on which the task is being performed.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.15-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.15-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.15-CD.svg)