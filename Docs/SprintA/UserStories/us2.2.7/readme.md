# US 2.2.7 - Review pending Vessel Visit Notifications and approve or reject them

=======================================

# 1. Requirements

US 2.2.7 - . As a Port Authority Officer, I want to review pending Vessel Visit
Notifications and approve or reject them, so that docking schedules remain
under port control.



### 1.1 Specifications and feedback from client

> **Question:** What vessel attributes can be changed in a vessel record?
  (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=796)<br>
> **Answer:** Most often, it is the operator/owner.
Other information such as name and type is rare and most of the type due user input mistakes.<br>


### 1.2 Acceptance Criteria / Comments:
• When a notification is approved, the officer must assign a (temporarily) dock on which the
vessel should berth.

• When a notification is rejected, the officer must provide a reason for rejection (e.g.,
information is missing).

• If rejected, the shipping agent representative might review / update the notification for
further new decision.

• All decisions (approve/reject) must be logged with timestamp, officer ID, and decision
outcome for auditing purposes.

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/domain-model.svg)

## 2.2 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US315-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US315-SD.svg)

## 3.2 Tests

```java
    @Test
    public void testAddVideoLink() {
        LocalDate date = LocalDate.now().plusDays(1);
        LocalTime time = LocalTime.of(14, 30);
        ShowRequest showRequest = showRequestTemplate();
        int totalDrones = 5;
        String collaboratorName = "Test Collaborator";
        ShowProposal proposal = new ShowProposal(date, time, ShowProposalStatus.PENDING, showRequest, totalDrones, collaboratorName);
    
        String videoLink = "https://example.com/video";
    
        proposal.addVideoLink(videoLink);
    
        assertEquals(videoLink, proposal.videoLink());
    }
```

### Acceptance Criteria Tests

![Add Video To Proposal Test](AddVideoToProposalTest.png)


