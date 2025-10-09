# US2.2.4 - Register and update storage areas
=======================================

# 1. Requirements

US2.2.4 - As a Port Authority Officer, I want to register and update storage areas, so that (un)loading and storage operations can be assigned to the correct locations.

### Acceptance Criteria

• Each storage area must have a unique identifier, type (e.g., yard, warehouse), and location within the port. <br>
• Storage areas must specify maximum capacity (in TEUs) and current occupancy. <br>
• By default, a storage area serves the entire port (i.e., all docks). However, some storage areas
(namely yards) may be constrained to serve only a few docks, usually the closest ones. <br>
• Complementary information, such as the distance between docks and storage areas, must be
manually recorded to support future logistics planning and optimization. <br>
• Updates to storage areas must not allow the current occupancy to exceed maximum capacity.

### 1.1 Specifications and feedback from client

> **Question:** When a Port Authority Officer is registering a storage area in the system he must manually insert information such distance between docks and storage areas. 
> My question is if the distance that he must insert is to all the docks., it means, if the port has 5 docks he must insert 5 distances? Other question is if it's necessary to keep the distance between storage areas.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=695)<br>
> **Answer:** Q1. If the storage area serves all docks, you need to know those distances. Q2. By the moment, that is not necessary.<br>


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