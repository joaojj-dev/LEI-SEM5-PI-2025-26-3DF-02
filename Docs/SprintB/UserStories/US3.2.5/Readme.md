# US 3.2.5 - Assign (or update) the internal role(s) of a given user

================================================================================================================

# 1. Requirements

US 3.2.5 - As an Administrator, I want to assign (or update) the internal role(s) of a
given user, so that they can access only the features appropriate to their
responsibilities.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* "User authorization is managed internally by the system according to their profile and assigned permissions, enforcing role-based access control across all modules."
* "Each user profile interacts with the system through a Single Page Application (SPA), with access and features adapted to their responsibilities."

**From the client clarifications:**

> There are no available questions for this User Story.

### 1.2 Acceptance Criteria:

* **AC1:** Users are identified by IAM-provided attributes (userId, email, name).
* **AC2:** When authorizing a user for the first time, a unique activation link is sent to their email. By default, the users are set to a “deactivated” status.
* **AC3:** Internal roles determine system access level.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US3.2.5-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US3.2.5-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US3.2.5-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

