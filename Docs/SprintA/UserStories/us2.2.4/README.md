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

> **Question:** Good afternoon, Regarding the user story for registering and updating a dock, we are not sure what is meant by "location within the port." 
> Should this be stored as geographic coordinates, or as a relative/semantic position (e.g., area, zone) within the port? Best regards, Sebastião Freitas
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=856)<br>  
> **Answer:** In this case, you may consider the "location within the port" as a free text.<br>

> **Question:** Hello, I would like some clarification:Which fields of a dock are allowed to be updated once it is registered?
> Should the system maintain a log of dock updates, recording who made the changes and when? Thank you for your guidance. Best regards, Nilsa Gil
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1084)<br>  
> **Answer:** 1. All excepting the id. 2. Yes, for compliance with the statement "All user interactions must be carefully logged, producing 
> detailed records of every significant action performed in the system. These logs are not only essential for auditing and traceability but 
> also serve as an important tool for diagnosing issues and analyzing user behavior." (cf. System Description document, section 3.3)<br>

> **Question:** It is stated in the assignment that we must keep track of the capacity and occupancy of storage areas such as yards and warehouses:
> However, is the specific layout of said storage (in rows, bays, and tiers) also relevant? If said layout is relevant, do we assume that these 
> elements are organized in consistent grids (as in, the same amount of tiers across all rows and bays, the same amount of bays across 
> all rows and tiers, etc.), or can there be areas with more or less tiers, bays, etc.?
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=711)<br>  
> **Answer:** Yes, the layout may be relevant. However, you may assume a basic layout defined of a number of rows, bays and tiers. 
> All rows have the same bays and tiers.<br>

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.4-DM.svg)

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