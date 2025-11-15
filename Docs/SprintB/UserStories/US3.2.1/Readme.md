# US 3.2.1 - Authenticate using the external IAM provider

================================================================================================================

# 1. Requirements

US 3.2.1 - As a (Non-Authenticated) System User, I want to authenticate using the external IAM provider, so that I can securely access the system without managing separate credentials.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* "User authentication relies on an external Identity and Access Management (IAM) provider (e.g., Google, Microsoft, Facebook), ensuring secure and centralized user verification."
* "The system must not manage user authentication internally, as user authorization is handled separately according to their profile and assigned permissions."

**From the client clarifications:**

> **Question:** "As a (Non-Authenticated) System User, I want to authenticate using the external IAM provider, so that I can securely access the system without managing separate credentials".
> I would like to ask whether there are any specific recommendations regarding the IAM provider to be used, or if further details about this User Story will be provided. <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1687) <br>
> **Answer:** It is team responsibility to select the external IAM to integrate to as long as it serves the intended purpose.
> For instance, integration with Google, Facebook, Microsoft or similar ones fit the project purposes.
> Standard protocols must be supported by the IAM. Pay attention to the acceptance criteria.
> Integration procedures are dependent of the selected IAM. As so, you should take that into consideration while selecting the IAM. <br>


### 1.2 Acceptance Criteria:

* **AC1:** The SPA must integrate with the selected IAM (e.g., via OAuth2/OpenID Connect).
* **AC2:** Unauthenticated users must be redirected to the IAM login page.
* **AC3:** The system must not handle the password storage.
* **AC4:** After successful authentication, a valid access token must be available to the front-end.
* **AC5:** Logout must also be supported, clearing tokens/session data.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US3.2.1-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US3.2.1-SD.svg)

## 3.2 Class Diagram

![Sequence Diagram](svg/US3.2.1-CD.svg)

# 4. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.


