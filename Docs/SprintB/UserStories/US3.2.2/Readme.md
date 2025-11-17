# US 3.2.2 - Load Internal Authorization Role

================================================================================================================

# 1. Requirements

US 3.2.2 - As a System User, I want the system to automatically load my internal authorization role after authentication, so that I gain access only to my permitted features.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* "User authorization is managed internally by the system according to their profile and assigned permissions, enforcing role-based access control across all modules."
* "Each user profile interacts with the system through a Single Page Application (SPA), with access and features adapted to their responsibilities."

**From the client clarifications:**

> **Question:**  <br>
> () <br>
> **Answer:**  <br>


### 1.2 Acceptance Criteria:

* **AC1:** After IAM login, the SPA must call a backend endpoint to retrieve the user’s assigned role and render the respective menu options.
* **AC2:** If the user has no assigned role or it is inactive, access must be denied with an appropriate message.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US3.2.2-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US3.2.2-SD.svg)

## 3.2 Class Diagram

![Sequence Diagram](svg/US3.2.2-CD.svg)

# 4. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.


