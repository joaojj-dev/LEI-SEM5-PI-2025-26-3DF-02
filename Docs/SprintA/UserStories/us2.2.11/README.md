# US2.2.11 - Register and update storage areas
=======================================

# 1. Requirements

US2.2.11 - As a Logistics Operator, I want to register and manage operating staff members (create, update, deactivate), so that the system can accurately 
reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling.

### Acceptance Criteria

• Each staff member must have a unique mecanographic number (ID), short name, contact details (email, phone), qualifications, operational window, and
current status (e.g., available, unavailable). <br>
• Deactivation/reactivation must not delete staff data but preserve it for audit and historical planning purposes. <br>
• Staff members must be searchable and filterable by id, name, status, and qualifications.

### 1.1 Specifications and feedback from client

> **Question:** In US 2.2.11, the process of updating a staff member is mentioned. With the introduction of this action, a few questions have arisen: 
> When updating a staff member, can all previously entered information be modified? Is it possible to leave a staff member’s record incomplete — for example,
> register some information now and complete the rest later — given that this could occur with the update action? When a staff member is registered, do they
> automatically become available (with the status "available")?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=728)<br>
> **Answer:** The mecanographic number cannot be modified. Everything else might be modified. When registering a staff member, (s)he must be, by default, available.
Mandatory information comprehends, the mecanographic number, short name, contacts and status.<br>


# 2. Analysis

## 2.1 Excerpt from Domain Model

<!-- ![Domain Model](svg/US2.2.9-DM.svg) -->

## 2.2 System Sequence Diagram (SSD)

<!-- ![System Sequence Diagram](svg/US2.2.9-SSD.svg) -->


# 3. Design

## 3.1 Sequence Diagram

<!-- ![Sequence Diagram](svg/US2.2.9-SD.svg) -->

## 3.2 Tests (unitários)

### Acceptance Criteria Tests

<!-- ![Date Must Be in The Future Test](DateMustBeInTheFutureTest.png)-->

<br>

<!-- ![Time Must Be Valid Test](TimeMustBeValidTest.png)-->

### Show Proposal Registered Successfully

<!--![ShowProposal Registered Successfully](ShowProposalRegisteredSuccessfully.png)-->