# US 4.1.12 - Management of the Incident Types Catalog

================================================================================================================

# 1. Requirements

US 4.1.12 - As a Port Authority Officer, I want to manage the catalog of Incident Types so that the classification of operational disruptions remains standardized, hierarchical, and clearly distinct from complementary tasks.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

* The specifications define that the system must support the management of Incident Types as part of the Operations & Execution Management (OEM) module. 
* Incident Types are intended to provide a standardized and hierarchical classification of operational disruptions affecting port operations. 
* The specification explicitly requires support for hierarchical structuring, full CRUD operations exposed via a REST API, and an intuitive SPA interface for listing, filtering, and managing these types. 
* Each Incident Type must include a unique code, name, detailed description, and severity classification. 
* The document also provides illustrative examples of categories such as Environmental Conditions, Operational Failures, and Safety/Security Events.

**From the client clarifications:**

> **Question:** Hi. We would like to request clarification regarding the Incident Type Catalog Management User Story, specifically concerning the required hierarchical structure: <br>
> The system must support hierarchical structuring of incident types (e.g., Fog is a subtype of Environmental Conditions), allowing grouping and filtering by parent type. Our question is about the depth of this hierarchy: <br>
> Is the structure limited to a single level of nesting (only "Parents" and "Children")? <br>
> Example: Operational Failures (Parent) -> Crane Malfunction (Child). <br>
> Are multiple levels of nesting permitted (Parents, Children, and Grandchildren/Deeper Subtypes)? <br>
> Example: Operational Failures (Parent) -> Equipment Failures (Child) -> Crane Malfunction (Grandchild). <br>
> Considering the need for "hierarchical structuring," our assumption is that multiple levels are allowed. Confirmation of this possibility is crucial for us to correctly define the data model and the REST API interface for this functionality.<br>
> Thank you for your attention! <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2543) <br>
> **Answer:** The depth of the hierarchy (the levels you are referring to) should not be limited by the system. <br>
> It is likely that in some cases there will be only 1 level, in others 2 levels, and in others 3 or 4 levels, all simultaneously. <br>
> It is up to the users to decide how they intend to define this catalog. <br> 

> **Question:** <br>
> Hello, <br>
> "As a Port Authority Officer, I want to manage the catalog of Incident Types so that the classification of operational disruptions remains standardized, hierarchical, and clearly distinct from complementary tasks".
> Is it possible for Port Authority Officer to update any field after creating an Incident Type? <br>
> Thank you. <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2274) <br>
> **Answer:** Yes, excepting the unique code. <br>

> **Question:**  <br>
> US 4.1.12. refers that: <br>
> Each Incident Type must include a unique code (e.g., T-INC001), a name (e.g., Equipment Failure), a detailed description, a severity classification (e.g., Minor, Major, Critical). <br>
> US 4.1.13. refers that: <br>
> Each incident record must include: a unique generated ID, a reference to its Incident Type, start and end timestamps (allowing ongoing incidents to be marked as active), a severity level (e.g., minor, major, critical), a free-text description, a responsible user (the creator). <br>
> Considering that the Incident Record inherits all the characteristics of its Incident Type, what is the role and the practical value of including the severity directly in the Incident Record (in addition to referencing the Type)? <br>
> Is the objective of this duplication to allow the severity of a specific occurrence (the Record) to be adjusted (e.g., from Major to Critical or to Minor) by the responsible user, independently of the Type's standard classification, thus reflecting the real and contextualized impact of the incident at a given moment? Or is there another primary reason for not depending exclusively on the severity defined in the Type? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2287) <br>
> **Answer:** You got it right. <br>
> The purpose of this duplication is precisely this – to allow the severity of a specific occurrence (the Record) to be adjusted by the responsible user, independently of what its type states, thus reflecting the real and contextualized impact of the incident at a given moment. <br>
> Thus, the severity information derived from the type serves as a predefined value that can be changed by the responsible user. <br>
Nothing specified by now.

> **Question:** <br>
> Bom dia estimado cliente, <br>
> Estamos com uma dúvida em relação ao que se refere os tipos de incidente. No enunciado temos que o tipos de incidente podem ser: <br>
> Environmental Conditions: Fog, Strong Winds, Heavy Rain <br>
> Operational Failures: Crane Malfunction, Power Outage <br>
> Safety/Security Events: Security Alert <br>
> Sendo assim, os tipos de incidentes serão por exemplo, Fog com um determinando grau de severidade, ou o tipo de incidente refere-se ao facto de ser um Environmental Conditions? <br>
> Obrigado. <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2388) <br>
> **Answer:** Sim, "Fog" é um tipo de incidente. <br>
> Como "Environmental Conditions" pode ser outro tipo de incidente. <br>
> E neste caso, existindo os dois tipos de incidentes, provavelmente "Fog" será registado como sub-tipo de "Environmental Conditions". <br>
> Aliás isto consta na US 4.1.12 desta forma "e.g., Fog is a subtype of Environmental Conditions". <br>
> Qual é a dúvida? <br>

> **Question:** <br>
> Boa noite, <br>
> No enunciado é mencionado que tanto os Incident Types quanto as Complementary Task Categories possuem “unique codes”, e que os Incidents e as Complementary Tasks têm um “unique generated ID”. Existe algum formato específico para esses códigos? Se sim, quais são as regras? Se possível, gostaria também de ver alguns exemplos. <br>
> Cumprimentos, <br>
> Grupo 3DI-03. <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2210) <br>
> **Answer:** Quanto aos "códigos unicos" dos tipos de incidentes como das categorias de tarefas complementares, estes são códigos alfa-numéricos introduzidos (máx. 10 caracteres) pelos utilizadores. Nas respetivas US já constam alguns exemplos. <br>
> Relativamente aos "ids únicos gerados" estes devem seguir a seguinte estrutura, usando um separador (e.g. "-"): <br>
> Prefixo constante pré-definido por configuração: exemplo "CT" ou "INC"; <br>
> Ano de ocorrência: exemplo 2025, 2026, etc... <br>
> Número sequencial formatado com zeros à esquerda: exemplo "00001", "00456". <br>
>   Exemplos completos: <br>
> CT-2025-00456; ...; "CT-2025-07654"; ...; "CT-2026-00001"; <br>
> INC-2025-00066; ...; "INC-2025-01001"; ...; "INC-2026-00004"; <br>


### 1.2 Acceptance Criteria:

* **AC1:** The system must support hierarchical structuring of incident types (e.g., Fog is a subtype of Environmental Conditions), allowing grouping and filtering by parent type.
* **AC2:** CRUD operations for Incident Types must be available via the REST API.
* **AC3:** The SPA must provide an intuitive interface for listing, filtering, and managing these hierarchy of types.
* **AC4:** Each Incident Type must include a unique code (e.g., T-INC001), a name (e.g., Equipment Failure), a detailed description, a severity classification (e.g., Minor, Major, Critical).
* Examples of possible types:
  * Environmental Conditions: Fog, Strong Winds, Heavy Rain
  * Operational Failures: Crane Malfunction, Power Outage
  * Safety/Security Events: Security Alert

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.12-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.12-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.12-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

