# US 3.1.5 - SPA pages and forms for authorized actions
=======================================

# 1. Requirements

US 3.1.5 - As a System User, I want the SPA to provide suitable pages/forms to perform the actions I am authorized to, so that I can interact with the system through a graphical interface.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* "User authorization is managed internally by the system according to their profile and assigned permissions, enforcing role-based access control across all modules."
* "Each user profile interacts with the system through a Single Page Application (SPA), with access and features adapted to their responsibilities."
* "The SPA must provide the necessary pages, forms and list views so that users can perform their daily tasks without needing to call the backoffice or use technical tools."  

**From the client clarifications:**

> **Question:**  <br>
> (Q1) Should the SPA support the full set of operations of the domain, or is it acceptable to focus on the most frequently used operations first? <br>
> **Answer:**  <br>
> The SPA should prioritize the most relevant and frequently used operations; the remaining operations can be added progressively in subsequent sprints, as long as the underlying REST APIs already exist.

> **Question:**  <br>
> (Q2) Should all forms behave consistently regarding validation and error feedback? <br>
> **Answer:**  <br>
> Yes. All forms must validate required fields before submission and must provide clear feedback to the user when validation fails or when the API returns an error.

> **Question:**  <br>
> (Q3) How should the role-based menus relate to the pages/forms of this user story? <br>
> **Answer:**  <br>
> The menus defined in US 3.1.3 must be the entry point to these pages and forms, and navigation must respect the same role-based access rules.

### 1.2 Acceptance Criteria

* **AC1:** Forms must validate required fields before submission.
* **AC2:** Navigation to these pages must follow the role-based menu rules defined in US 3.1.3.
* **AC3:** Data must be fetched from and persisted to the corresponding REST API.
* **AC4:** List views must support filtering and searching as defined in Sprint A.
* **AC5:** Priority should be given to the following (from highest to lowest) functions:
  * US 2.2.7/8/9/10, related to Vessel Visit Notifications.
  * US 2.2.4, related with Storage Areas.
  * US 2.2.12, related with Physical Resources.
  * US 2.2.3, related with Docks.
  * US 2.2.2, related with Vessels.
  * US 2.2.5, related with Shipping Agent Organizations and Representatives.

# 2. Analysis

## 2.1 System Sequence Diagram (Level 1 - SSD)

![System Sequence Diagram](../../Level1/ProcessesView/US3.1.5/svg/US3.1.5-SSD.svg)

> PUML: `Docs/SprintB/Level1/ProcessesView/US3.1.5/puml/US3.1.5-SSD.puml`

# 3. Design

## 3.1 Sequence Diagram (Level 3)

![Sequence Diagram - Level 3](../../Level3/ProcessesView/US3.1.5/svg/US3.1.5-SD.svg)

> PUML: `Docs/SprintB/Level3/ProcessesView/US3.1.5/puml/US3.1.5-SD.puml`

## 3.2 Class Diagram (Level 3)

![Class Diagram - Level 3](../../Level3/ImplementationView/US3.1.5/svg/US3.1.5-CD.svg)

> PUML: `Docs/SprintB/Level3/ImplementationView/US3.1.5/puml/US3.1.5-CD.puml`

# 4. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the "4+1" standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.
