# US 2.2.1 - Create and update vessel types

## 1. Requirements Engineering

### 1.1. User Story Description

As a Port Authority Officer, I want to create and update vessel types, so that vessels can be classified consistently and their operational constraints are properly defined

### 1.2. Customer Specifications and Clarifications

**From the specifications document:**

> Ports accommodate a broad range of vessels, from small feeder vessels to large ocean-going container carriers.

> The size, type, and carrying capacity of a vessel greatly affect its operational requirements at the port—such as the length of berth it requires, the number of ship-to-shore (STS) cranes that can be operated simultaneously, and the total volume of containers to be handled.

> The vessel type also determines the maximum number of rows, bays, and tiers it can accommodate, which in turn defines its overall TEU capacity.

**From the client clarifications:**

> **Question:** The vessel type defines the dimensions, capacity and cargo disposition of all vessels of that type or is some variation possible within the same type?
>
> **Answer:** For simplicity, you should consider that no variation is possible.

> **Question:** And which are the max dimensions and cargo disposition for each type?
>
> **Answer:** Such dimensions are defined by the user, i.e., the Port Authority Officer.<br>
> Some examples of vessel types are mentioned of the system description document.<br>
> Moreover, it states that "The type of vessel determines the maximum number of rows, bays, and tiers, and therefore its maximum TEU capacity.".
(mentioned in specifications document)

> **Question:** Nesta parte do enunciado - "The size, type, and cargo capacity of a vessel strongly influence its operational needs at the port, such as the length of  dock required, the number of STS cranes that can be engaged, and the volume of containers to be handled. "<br>
> Temos uma dúvida: qual é a diferença entre “cargo capacity” e “volume of containers”? A nossa percepção é que deveriam representar atributos distintos, mas não temos certeza.

> **Answer:** Ambas as expressões referem-se ao número máximo de contentores (e.g.: 18000) na unidade de medida adotada (TEU).

### 1.3. Acceptance Criteria

* **AC1:** Vessel types must include attributes such as name, description, capacity, and operational constraints (e.g.: maximum number of rows, bays, and tiers).
* **AC2:** Vessel types must be available for reference when registering vessel records.
* **AC3:** Vessel types must be searchable and filterable by name and description.
* **AC4:** The system must prevent the creation of duplicate vessel types based on name.
* **AC5:** The system must validate all input data for creating and updating vessel types to ensure data integrity.

### 1.4. Found out Dependencies

* There are no dependencies

### 1.5 Input and Output Data

**Input Data:**

* Typed data:
    * Vessel type name
    * Vessel type description
    * Vessel type capacity (in TEU)
    * Operational constraints (e.g., maximum number of rows, bays, and tiers)

* Selected data:
    * Decision (create or update)

**Output Data:**

* (In)Success of the operation

### 1.6. System Sequence Diagram (SSD)

![System Sequence Diagram](svg/us2.2.1-system-sequence-diagram.svg)

### 1.7 Other Relevant Remarks

* The user interface should provide clear feedback on the success or failure of creation and update operations.