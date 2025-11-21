# US 3.2.6 - Complete First Access Securely Through Activation Link

================================================================================================================

# 1. Requirements

US 3.2.6 - As a System User receiving an activation link, I want to complete my first access securely through authentication, so that I can start using the system.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* "The activation link redirects the user to authenticate via IAM."
* "Once authenticated, the system must confirm that the authenticated user data matches the user identity related to the link being used."
* "In case of success, the system completes the activation process (status update)."
* "Otherwise, an error must be presented, preventing system access."
* "Expired or invalid links must show an error message."
* "After activation, the user gains role-based access."

**From the client clarifications:**

> **Question:** Should the activation link be sent via email automatically when a user is created?
> **Answer:** Yes, the activation link should be automatically generated and sent to the user's email address upon account creation by an administrator. The link must be secure, single-use, and time-limited (e.g., 24 hours).

> **Question:** What happens if a user tries to use an expired activation link?
> **Answer:** The system must display a clear error message indicating that the link has expired and provide instructions to contact the administrator for a new activation link.

> **Question:** How should the system verify that the authenticated user matches the activation token?
> **Answer:** The system must compare the IAM provider's user identifier (e.g., email or sub claim) with the user identifier associated with the activation token. If they don't match, access must be denied with an appropriate error message.

### 1.2 Acceptance Criteria:

* **AC1:** The activation link redirects the user to authenticate via IAM.
* **AC2:** Once authenticated, the system must confirm that the authenticated user data matches the user identity related to the link being used.
* **AC3:** In case of success, the system completes the activation process (status update).
* **AC4:** Otherwise, an error must be presented, preventing system access.
* **AC5:** Expired or invalid links must show an error message.
* **AC6:** After activation, the user gains role-based access.

### 1.3 Dependencies

* **US 3.2.1** - Authenticate using the external IAM provider (OAuth2/OpenID Connect integration must be functional)
* **US 3.2.5** - Admin creates user accounts (user must exist in the system before activation)

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US3.2.6-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US3.2.6-SD.svg)

## 3.2 Class Diagram

![Sequence Diagram](svg/US3.2.6-CD.svg)

