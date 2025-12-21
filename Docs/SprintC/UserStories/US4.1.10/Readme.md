# US 4.1.10 - Search and Listing of Vessel Visit Executions

================================================================================================================

# 1. Requirements

US 4.1.10 - As a Logistics Operator, I want to search and list VVEs over a given period or for a specific vessel, so that I can review execution history and analyze performance.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

*  Vessel Visit Executions (VVE) – recording actual vessel arrivals, departures, and the real execution of cargo operations.

**From the client clarifications:**

Nothing specified by now.

### 1.2 Acceptance Criteria:

* **AC1:** The REST API must support filtering VVEs by date range, vessel, or execution status.
* **AC2:** The SPA must present this data in a tabular or timeline view.
* **AC3:** Results must include key execution metrics (e.g., total turnaround time, berth occupancy time, waiting time for berthing, delays in arrival, departures and operations).

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.10-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.10-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.10-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

