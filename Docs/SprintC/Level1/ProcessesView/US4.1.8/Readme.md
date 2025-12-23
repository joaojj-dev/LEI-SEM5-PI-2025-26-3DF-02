# US 4.1.8 - Update of an In-Progress VVE With Actual Berth Time and Dock Used

================================================================================================================

# 1. Requirements

US 4.1.8 - As a Logistics Operator, I want to update an in progress VVE with the
actual berth time and dock used, so that discrepancies from the planned
dock assignment are recorded.


### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

*  Vessel Visit Executions (VVE) – recording actual vessel arrivals, departures, and the real execution of cargo operations.

**From the client clarifications:**

> There are no available questions for this User Story.

### 1.2 Acceptance Criteria:

* **AC1:** The REST API must support update of berth time and dock ID.
* **AC2:** If the assigned dock differs from the planned one, a warning or note must be automatically added.
* **AC3:** All updates must be timestamped and logged for auditability.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

<!-- ![System Sequence Diagram](svg/US4.1.8-SSD.svg) -->

# 3. Design

## 3.1 Sequence Diagram

<!-- ![Sequence Diagram](svg/US4.1.1-SSD.svg)-->

## 3.2 Class Diagram

<!-- ![Class Diagram](svg/US4.1.8-CD.svg)-->

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

