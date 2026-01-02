# US 4.1.5 - Identify VVNs Without Operation Plan

================================================================================================================

# 1. Requirements

US 4.1.5 - As a Logistics Operator, I want to identify Vessel Visit Notifications (VVNs) that do not yet have an Operation Plan, so that missing plans can be easily detected and generated.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* Operation Plans – scheduling cargo loading/unloading operations for each VVN, allocating cranes, staff, docks, and time slots.
* Vessel Visit Notifications (VVN) – advance notice (typically 72 hours) sent by the vessel operator informing the port of an expected visit, including vessel details, ETA, expected cargo, and requested services.

**From the client clarifications:**

Nothing specified by now.

### 1.2 Acceptance Criteria:

* **AC1:** The REST API must include an endpoint returning VVNs without an associated Operation Plan.
* **AC2:** The SPA must display these VVNs in a dedicated section or tab ("Missing Plans").
* **AC3:** If one or more VVNs of a given day are missing an Operation Plan, the operator must be able to trigger regeneration of all Operation Plans for that day using the selected scheduling algorithm.
* **AC4:** For regenerated plans, the system must record some metadata such as creation date, author, algorithm used.
* **AC5:** Operators must be warned that regeneration plans will overwrite any existing plans for that day as soon as they are confirmed.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.5-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.5-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.5-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the "4+1" standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

