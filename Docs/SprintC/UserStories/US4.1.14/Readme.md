# US 4.1.14 - Management of Complementary Task Categories

================================================================================================================

# 1. Requirements

US 4.1.14 - As a Port Operations Supervisor, I want to manage the catalog of Complementary Task Categories so that non-cargo-related activities are consistently classified and can be properly recorded during vessel visits.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* The system must allow Port Operations Supervisors to maintain a structured catalog of Complementary Task Categories.
* This ensures consistent classification of non-cargo activities during vessel visits.
* Each category must include a unique code, a name, and a brief description.
* Categories may optionally define a default duration or expected impact.

### 1.2 Acceptance Criteria:

* **AC1:** CRUD operations for Complementary Task Categories must be available via the REST API.
* **AC2:** The SPA must allow users to view, search, and manage these categories efficiently.
* **AC3:** Each category must include:
    * a unique code (e.g., CTC001),
    * a name (e.g., Security Check, Hull Maintenance),
    * a brief description of the task type or context.
* **AC4:** Categories may optionally define a default duration or expected impact (e.g., typically 1h delay).
* **AC5:** Examples of possible categories include:
    * Safety and Security: Onboard Security Check, Customs Inspection
    * Maintenance: Hull Maintenance, Crane Repair

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.14-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.14-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.14-CD.svg)
