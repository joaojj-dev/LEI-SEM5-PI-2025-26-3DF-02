# US 2.2.7 - Review Vessel Notifications

================================================================================================================

# 1. Requirements

2.2.7. As a Port Authority Officer, I want to review pending Vessel Visit
Notifications and approve or reject them, so that docking schedules remain
under port control.
### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

• When a notification is approved, the officer must assign a (temporarily) dock on which the
vessel should berth.

• When a notification is rejected, the officer must provide a reason for rejection (e.g.,
information is missing).

• If rejected, the shipping agent representative might review / update the notification for
further new decision.

• All decisions (approve/reject) must be logged with timestamp, officer ID, and decision
outcome for auditing purposes.
**From the client clarifications:**

> **Question:** Hello!
Knowing that a Vessel Visit Notification (VVN) can be modified after being rejected (and this may happen multiple times for the same VVN), is it necessary for the system to store the information of the VVN for each update stage it goes through?
I am not referring to the log with timestamp, officer ID, and decision outcome for auditing purposes, but rather to the VVN’s actual information, so that in the case of historical review, one can know the VVN’s details at each of its stages.
Thank you <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1152) <br>
> **Answer:** It would be a nice feature.
I'll only consider it later, as a system improvement. <br>



### 1.2 Acceptance Criteria:

* **AC1:** When a notification is approved, the officer must assign a (temporarily) dock on which the
  vessel should berth.
* **AC2:** When a notification is rejected, the officer must provide a reason for rejection (e.g.,
  information is missing).
* **AC3:** If rejected, the shipping agent representative might review / update the notification for
  further new decision.
* **AC4:** All decisions (approve/reject) must be logged with timestamp, officer ID, and decision
  outcome for auditing purposes.

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.7-DM.svg)

## 2.2 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US2.2.7-SSD-.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US2.2.7-SD.svg)

## 3.2 Class Diagram

![Sequence Diagram](svg/US2.2.7-CD.svg)



