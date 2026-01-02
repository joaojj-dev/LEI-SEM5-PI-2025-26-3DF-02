# US 4.1.4 - Manually Update Operation Plan of a VVN

================================================================================================================

# 1. Requirements

US 4.1.4 - As a Logistics Operator, I want to manually update the Operation Plan of a given VVN, so that last-minute adjustments (e.g., resource or timing changes) can be made when needed.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* Operation Plans – scheduling cargo loading/unloading operations for each VVN, allocating cranes, staff, docks, and time slots.

**From the client clarifications:**

Nothing specified by now.

### 1.2 Acceptance Criteria:

* **AC1:** The REST API must provide update endpoints.
* **AC2:** The SPA must allow editing key plan fields (e.g., crane assignment, start/end time, staff).
* **AC3:** Changes must be validated and logged (date, author, reason for change).
* **AC4:** The system must alert the user if the updated plans introduce possible inconsistencies with related VVNs and resource availability (e.g., cranes or staff).

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.4-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.4-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.4-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the "4+1" standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

