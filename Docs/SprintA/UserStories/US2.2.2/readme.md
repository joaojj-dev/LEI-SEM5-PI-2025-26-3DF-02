# US 2.2.2 - Register and update vessel records

=======================================

# 1. Requirements

US 2.2.2 - As a Port Authority Officer, I want to register and update vessel records, so that valid vessels can be referenced in visit notifications.


### 1.1 Specifications and feedback from client

> **Question:** What vessel attributes can be changed in a vessel record?
  (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=796)<br>
> **Answer:** Most often, it is the operator/owner.
Other information such as name and type is rare and most of the type due user input mistakes.<br>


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


