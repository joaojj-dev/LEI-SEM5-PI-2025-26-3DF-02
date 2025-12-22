# US 4.1.11 - Completion of a Vessel Visit Execution

================================================================================================================

# 1. Requirements

US 4.1.11 - As a Logistics Operator, I want to mark a VVE as completed by recording the vessel’s unberth time and port departure time, so that the visit lifecycle is correctly closed and operational statistics can be derived.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

*  Vessel Visit Executions (VVE) – recording actual vessel arrivals, departures, and the real execution of cargo operations.

**From the client clarifications:**

Nothing specified by now.

### 1.2 Acceptance Criteria:

* **AC1:** The SPA must provide an option to mark a VVE as “Completed.”
* **AC2:** To complete a VVE, the following information must be recorded:
    * Actual unberth time (when the vessel leaves the dock).
    * Actual port departure time (when the vessel exits port limits).
* **AC3:** Completion is only allowed if all associated cargo operations are recorded as finished.
* **AC4:** Once completed, the VVE becomes read-only, except for authorized corrections by admin users.
* **AC5:** The action must be logged (timestamp, user, any changes made) for audit purposes.


# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.11-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.11-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.11-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

