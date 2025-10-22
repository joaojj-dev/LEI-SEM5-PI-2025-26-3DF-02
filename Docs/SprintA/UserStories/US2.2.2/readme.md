# US 2.2.2 - Register and update vessel records

=======================================

# 1. Requirements

US 2.2.2 - As a Port Authority Officer, I want to register and update vessel records, so that valid vessels can be referenced in visit notifications.


### 1.1 Specifications and feedback from client

> **Question:** What vessel attributes can be changed in a vessel record?
  (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=796)<br>
> **Answer:** Most often, it is the operator/owner.
Other information such as name and type is rare and most of the type due user input mistakes.<br>

> **Question:** Good afternoon,
When u refer to "Vessel records must be searchable by IMO number, name, or operator.", i understand that the IMO number and the name are unique, but is the operator/owner unique aswell ? Or can one operator/owner have multiple vessels ?
Thank you for your time and consideration,
(https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1220)<br>
> **Answer:** No! The same entity/organization may operate or own several vessels.
Moreover, search by, for instance, name (e.g. "Saint") may return/show several vessels, i.e. all the vessels having the word "saint" in its name.<br>

### 1.2 Acceptance Criteria:
•Each vessel record must include key attributes such as IMO number, vessel name, vessel type
and operator/owner.

• The system must validate that the IMO number follows the official format (seven digits with
a check digit), otherwise reject it.

• Vessel records must be searchable by IMO number, name, or operator.
# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/domain-model.svg)

## 2.2 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US2.2.2-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US2.2.2-SD.svg)

## 3.2 Class Diagram

![Sequence Diagram](svg/US2.2.2.svg)

## 3.3 Tests

```java

```

### Acceptance Criteria Tests

![Test](Test.png)


