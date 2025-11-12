# US 3.1.4 - Receive clear feedback for actions in SPA

================================================================================================================

# 1. Requirements

US 3.1.4 - As a System User, I want to receive clear feedback when actions succeed or fail in the SPA, so that I understand what happened and can react accordingly.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

> As a System User, I want to receive clear feedback when actions succeed or fail in the SPA, so that I understand what happened and can react accordingly.

**From the client clarifications:**

>

### 1.2 Acceptance Criteria:

* **AC1:** Success messages must be shown after completing actions like save, update, or deactivate.
* **AC2:** Validation errors must be shown near the affected input fields.
* **AC3:** Loading indicators must be used during asynchronous operations.
* **AC4:** Errors (e.g. due API calls) must be captured and displayed in a user-friendly format.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US3.1.4-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US3.1.4-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US3.1.4-CD.svg)

# 4. Observations
.