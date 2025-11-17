# US 3.1.3 - Show only the menus relevant to my permissions

================================================================================================================

# 1. Requirements

US 3.1.3 - As a System User with a specific role, I want the SPA to show only the menus relevant to my permissions, so that the interface remains clear and I can only access allowed features.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* "User authorization is managed internally by the system according to their profile and assigned permissions, enforcing role-based access control across all modules."
* "Each user profile interacts with the system through a Single Page Application (SPA), with access and features adapted to their responsibilities."

**From the client clarifications:**

> **Question:**  <br>
> () <br>
> **Answer:**  <br>

### 1.2 Acceptance Criteria:

* **AC1:** Menu options must be rendered dynamically based on the authenticated user’s role and associated permissions.
* **AC2:** The SPA must prevent navigation to unauthorized sections, even if the user manually enters a restricted URL.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US3.1.3-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US3.1.3-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US3.1.3-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

