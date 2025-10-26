# US 2.2.1 - Create and update vessel types

================================================================================================================

# 1. Requirements

US 2.2.1 - As a Port Authority Officer, I want to create and update vessel types, so that vessels can be classified consistently and their operational constraints are properly defined.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* Ports accommodate a broad range of vessels, from small feeder vessels to large ocean-going container carriers. <br>
* The size, type, and carrying capacity of a vessel greatly affect its operational requirements at the port—such as the length of berth it requires, the number of ship-to-shore (STS) cranes that can be operated simultaneously, and the total volume of containers to be handled. <br>
* The vessel type also determines the maximum number of rows, bays, and tiers it can accommodate, which in turn defines its overall TEU capacity. <br>

**From the client clarifications:**

> **Question:** The vessel type defines the dimensions, capacity and cargo disposition of all vessels of that type or is some variation possible within the same type? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=652) <br>
> **Answer:** For simplicity, you should consider that no variation is possible. <br>

> **Question:** And which are the max dimensions and cargo disposition for each type?  <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=652) <br>
> **Answer:** Such dimensions are defined by the user, i.e., the Port Authority Officer.<br> Some examples of vessel types are mentioned of the system description document. Moreover, it states that "The type of vessel determines the maximum number of rows, bays, and tiers, and therefore its maximum TEU capacity." (mentioned in specifications document) <br>

> **Question:** Nesta parte do enunciado - "The size, type, and cargo capacity of a vessel strongly influence its operational needs at the port, such as the length of  dock required, the number of STS cranes that can be engaged, and the volume of containers to be handled." <br>
> Temos uma dúvida: qual é a diferença entre “cargo capacity” e “volume of containers”? A nossa percepção é que deveriam representar atributos distintos, mas não temos certeza. <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=684) <br>
> **Answer:** Ambas as expressões referem-se ao número máximo de contentores (e.g.: 18000) na unidade de medida adotada (TEU). <br>

> **Question:** Can there be more than one vessel type with the same name? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=984) <br>
> **Answer:** No! Names are unique. <br>

> **Question:** Name é o identificador de vessel type? Se sim é alfanumérico? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1039) <br>
> **Answer:** I've already answered this before. <br>

> **Question:** When you state "Vessel types must include attributes such as name, description, capacity, and operational constraints (e.g.: maximum number of rows, bays, and tiers).", is the description something general and always the same for each vessel type ? Or is it unique to each record ? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1221) <br>
> **Answer:** I'm not sure I understood the question. The "description" is the description of the vessel type being registered. A different vessel type has, naturally, a different description. But, this doesn't mean that descriptions of vessel types are unique. What is the doubt, here? <br>

> **Question:** I meant unique to each type. I.e. the description for a panamax vessel is always the same to all panamax vessels or can the vessels, being the same type, have different descriptions ? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1221) <br>
> **Answer:** You are mixing distinct things... Each Vessel Type has a name, description capacity, etc... (check US 2.2.1). Each Vessel has a IMO number, vessel name, operator/owner and is classified by a (vessel) type (check US 2.2.2). Several vessels may be classified by the same type. <br>

> **Question:** As stated in a previous question to the client, your response to the question "Can there be more than one vessel type with the same name?" was "No! Names are unique". Does this mean we can use the name as a business identifier for the Vessel Type or is there another concept to identify it? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1198) <br>
> **Answer:** Definitely, yes! <br> 

> **Question:** Good afternoon, The 4 examples of vessel types (feeder, panamax, ...) that the system specification gives us are the only ones that our app is working with ? Or should we assume that, further ahead, more types can be introduced/created by the user through the app ? <br>
> <https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1337) <br>
> **Answer:** The question is a bit pointless. Obviously, those vessel types are just examples... Notice that there is a US (US 2.2.1) that allows users to create any type of vessel they want, so they are not limited to these four examples. <br>

### 1.2 Acceptance Criteria:

* **AC1:** Vessel types must include attributes such as name, description, capacity, and operational constraints (e.g.: maximum number of rows, bays, and tiers).
* **AC2:** Vessel types must be available for reference when registering vessel records.
* **AC3:** Vessel types must be searchable and filterable by name and description.
* **AC4:** The system must prevent the creation of duplicate vessel types based on name.
* **AC5:** The system must validate all input data for creating and updating vessel types to ensure data integrity.

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.1-DM.svg)

## 2.2 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US2.2.1-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US2.2.1-SD.svg)

## 3.2 Class Diagram

![Sequence Diagram](svg/US2.2.1-CD.svg)

# 4. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.


