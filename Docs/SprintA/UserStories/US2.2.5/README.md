#US2.2.5 - Register new shipping agent organizations
=======================================

# 1. Requirements

US2.2.5 - As a Port Authority Officer, I want to register new shipping agent organizations, so that they can operate within the port’s digital system.
### Acceptance Criteria

• Each organization must have at least an identifier, legal and alternative names, an address, its
tax number.</br>
• Each organization must include at least one representative at the time of registration.</br>
• Representatives must be registered with name, citizen ID, nationality, email, and phone
number. Email and phone number are used for system notifications, including approval
decisions and the authentication process
### 1.1 Specifications and feedback from client

> **Question 1:** Should the identifier be provided by the user when creating a new Organization or should it be generated? What pattern should it follow?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=941)<br>
> **Answer:** Q1. The identifier is provided by the user. Alphanumeric code (max. length 10).<br>
> **Question 2:** How many legal or alternative names are there? (1 legal name and multiple alternatives names?)<br>
>  (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=941)<br>
> **Answer:** Q2. One legal name and one alternative is enough.<br>
> **Question 3:** Must the tax number follow any specific pattern? <br/>
>  (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=941)<br>
> **Answer:** Q3. The system must support Tax Numbers of every European Country.<br>



# 2. Analysis

## 2.1 Excerpt from Domain Model

<!-- ![Domain Model](svg/US2_2_5-DM.svg) -->

## 2.2 System Sequence Diagram (SSD)

<!-- ![System Sequence Diagram](svg/US2_2_5-SSD.svg) -->


# 3. Design

## 3.1 Sequence Diagram

<!-- ![Sequence Diagram](svg/US2_2_5-SD.svg) -->

## 3.2 Tests (unitários)

### Acceptance Criteria Tests

### Shipping Agent Organization Registered Successfully

