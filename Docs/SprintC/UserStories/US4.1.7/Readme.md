# US 4.1.7 - Creation of a Vessel Visit Execution (VVE) Record Upon Vessel Arrival

================================================================================================================

# 1. Requirements

US 4.1.7 - As a Logistics Operator, I want to create a Vessel Visit Execution (VVE)
record when a vessel arrives at the port, so that the actual start of
operations can be logged and monitored.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

*  Vessel Visit Executions (VVE) – recording actual vessel arrivals, departures, and the real execution of cargo operations.

**From the client clarifications:**

> **Question:** Boa noite, No documento é referido, na US 4.1.7, que os VVEs, após serem criados, são automaticamente marcados como “In Progress”. 
> Existe mais algum estado posterior a este quando, por exemplo, o vessel associado a esse VVE completa tudo e sai do porto? Cumprimentos, Grupo 3DI-03.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2211)<br>  
> **Answer:** Of course it exists. If you had read all the User Stories (US) for Sprint C, you would have already realized this. Read, for example, US 4.1.11.
Claro que existe. Se tivesses lido todas as US do Sprint C já terias percebido isso. Lê, por exemplo, a US 4.1.11.<br>

> **Question:** Boa noite, Queríamos confirmar se os conceitos de VVE e Operation Plan estão interligados através do VVN. 
> Isto é, como na User Story 4.1.9 é dito que é possível atualizar VVEs com operações executadas — operações estas que vêm do 
> Operation Plan — e, na User Story 4.1.7, para criar um VVE, este tem como referência um VVN, gostaríamos de perceber se o VVE 
> conhece diretamente o Operation Plan devido ao que é descrito na US 4.1.9 ou se essa ligação é feita indiretamente através do VVN. Cumprimentos, grupo 3DI-03. <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2216)<br>  
> **Answer:** It seems to me that what is at stake is more of a technical issue... However, a VVE is always relative to a VVN.
The operations plan for that VVE is the one established for the respective VVN (cf. suggested in US 4.1.9).
Notice, however, that the information regarding the execution of operations may differ from what was planned.
For example, the unloading of container X may be planned to begin at 1:52 PM and, in practice, only begin at 2:01 PM.
That is, in this example, there would be a 9-minute delay in carrying out this operation.
Parece-me que o que está em causa é mais um questão técnica...
Contudo, uma VVE é sempre relativa a uma VVN.
O plano de operações dessa VVE é o que está estabelecido para a respetiva VVN (cf. sugerido na US 4.1.9).
Nota, contudo, que a informação relativa à execução de operações pode ser distinta da planeada.
Por exemplo, a descarga do contentor X pode estar planeada para se iniciar às13h52 e, na prática, apenas começar às 14h01.
Ou seja, neste exemplo, haveria um atraso de 9 minutos na realização dessa operação.<br>

### 1.2 Acceptance Criteria:

* **AC1:** The REST API must allow creating a new VVE referencing an existing VVN.
* **AC2:** Recorded fields must include vessel identifier, actual arrival time at the port, and creator user ID. An automatic VVE identifier must be also assigned, whose pattern is like VVN IDs
* **AC3:** The SPA must easy the VVE creation using available VVN information.
* **AC4:** Once created, the VVE must be marked as “In Progress.”

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

<!-- ![System Sequence Diagram](svg/US3.2.5-SSD.svg) -->

# 3. Design

## 3.1 Sequence Diagram

<!-- ![Sequence Diagram](svg/US3.2.5-SD.svg)-->

## 3.2 Class Diagram

<!-- ![Class Diagram](svg/US3.2.5-CD.svg)-->

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

