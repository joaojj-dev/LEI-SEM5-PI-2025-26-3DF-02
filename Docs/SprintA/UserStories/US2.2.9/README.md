US2.2.9 - Change/complete a Vessel Visit Notification
=======================================

# 1. Requirements

US2.2.9 - As a Shipping Agent Representative, I want to change / complete a Vessel Visit Notification while it is still in progress, so that I can correct errors or withdraw requests if necessary.

### Acceptance Criteria

• Status can be maintained "in progress" or changed to "submitted / approval pending" by the representative.

### 1.1 Specifications and feedback from client

> **Question:** Boa tarde, Reparei que na US 2.2.8 refere, no acceptance criteria, que informação pode ser adicionada no futuro. 
> Apenas deu o exemplo de adicionar informação da carga. Informação de tripulantes ou outros dados podem ser alterados ou adicionados mais tarde? Ou apenas certas informações 
> podem ser adicionadas/alteradas. Cumprimentos, Grupo 03.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=661)<br>
> **Answer:** [PT] Enquanto o estado do Vessel Visit Notification for "in progress" (US 2.2.8 e US 2.2.9) todos os seus dados podem ser alterados/adicionados.
Depois de ser submetido, já não pode ser alterado pelo Shipping Agent Representative.[EN]
While the Vessel Visit Notification status is "in progress" (US 2.2.8 and US 2.2.9), all its data can be changed/added.
Once submitted, it can no longer be changed by the Shipping Agent Representative.<br>

> **Question:** In the US, the term "withdraw request" is often used. Could you clarify what this action consists of? Specifically:
When an order is withdrawn, can it later be restored, or does it disappear permanently? If the status of a notification is "submitted", is it possible to withdraw that request?.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=661)<br>
> **Answer:** Under the US 2.2.9, the mention to "withdraw request" refers to the ability of the Shipping Agent Representative to mark a 
> given Vessel Visit Notification as having no intention to complete it til the point of submitting it for approval. As so, (s)he does not
> see that Notification as being "in progress" anymore. However, the Notification should not be deleted since, occasionally, (s)he may change her/his mind a resume it from there. 
> After being submitted, the Shipping Agent Representative cannot change the Notification.<br>

> **Question:** Should the shipping agent representative who requests to modify or remove a Vessel Visit Notification be allowed to 
> change only the notifications they created, or any notification in the system, regardless of who created it?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=661)<br>
> **Answer:** Most of the time, Shipping Agent Representative work on the Vessel Visit Notifications created by themselves.
However, it may be possible to work on Vessel Visit Notifications submitted by other representatives working for the same shipping agent organization.<br>

> **Question:** "As a Shipping Agent Representative, I want to change / complete a Vessel Visit Notification while it is still in progress, so that I can correct errors or
withdraw requests if necessary.", is there any field not possible to change/correct while in progress?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1015)<br>
> **Answer:** I've already answered this before.<br>

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.9-DM.svg)

# 3. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.