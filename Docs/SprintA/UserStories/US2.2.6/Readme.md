# US 2.2.6 - Register and manage representatives 

================================================================================================================

# 1. Requirements

US 2.2.6 - As a Port Authority Officer, I want to register and manage representatives of a shipping agent organization (create, update, deactivate), so that the right individuals are authorized to interact with the system on behalf of their organization.

### 1.1 Customer Specifications and Clarifications

**From the client clarifications:**

> **Question:** Which attributes of a representative can be updated after registration? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=893) <br>
> **Answer:** Most often, it is the contact information (email and phone). Other data like name and citizen ID can be updated too, but mainly due to user input mistakes. However, deactivation (and activation) may occur regularly. <br>

> **Question:** Good morning, Does the Shipping Agent Representative's Citizen ID have to follow any specific format? Since all Shipping Agent Organizations' Tax Numbers must follow the formats for each european country (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=941), should the Citizen ID work the same way? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1179) <br>
> **Answer:** Definitely, yes. You are on the right path. <br>

> **Question:** According to the Shipping Representative information, is there any specific concept that could identify it in the business, for example, the email? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1199) <br>
> **Answer:** Shipping Agent Representatives may have several unique identifiers: - Citizen ID, more generally used; - Email, mainly used for authentication purposes. <br>

### 1.2 Acceptance Criteria:

* **AC1:** Each representative must be associated with exactly one shipping agent organization. <br>
* **AC2:** Required representative details include name, citizen ID, nationality, email, and phone number. <br>

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.6-DM.svg)

## 2.2 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US2.2.6-SSD.svg

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US2.2.6-SD.svg)

## 3.2 Class Diagram

![Sequence Diagram](svg/US2.2.6-CD.svg)

# 4. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

