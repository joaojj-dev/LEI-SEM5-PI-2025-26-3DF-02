# US 4.1.6 - Query Resource Allocation Time

================================================================================================================

# 1. Requirements

US 4.1.6 - As a Logistics Operator, I want to query, for a given period, the total allocation time of a specific resource (e.g., crane, dock, or staff), so that I can assess resource utilization and workload distribution.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* Operation Plans – scheduling cargo loading/unloading operations for each VVN, allocating cranes, staff, docks, and time slots.
* Resources – physical and human assets (cranes, forklifts, staff) assigned to cargo operations.

**From the client clarifications:**

Nothing specified by now.

### 1.2 Acceptance Criteria:

* **AC1:** The REST API must provide endpoints aggregating Operation Plan data by resource and period.
* **AC2:** Returned data must include total allocated time and number of operations.
* **AC3:** The SPA must display results in a summary table.
* **AC4:** Data must only include saved Operation Plans.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.6-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.6-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.6-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the "4+1" standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

