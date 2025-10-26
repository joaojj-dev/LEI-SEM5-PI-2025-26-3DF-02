# US2.2.12 - Register and manage physical resources
=======================================

# 1. Requirements

US2.2.12 - As a Logistics Operator, I want to register and manage physical resources (create, update, deactivate), so that they can be accurately considered during planning and scheduling operations.

### Acceptance Criteria

• Resources include cranes (fixed and mobile), trucks, and other equipment directly involved in
vessel and yard operations. <br>
• Each resource must have a unique alpha-numeric code and a description. <br>
• Each resource must store its operational capacity, which varies according to the kind of resource, and, if any, the assigned area (e.g., Dock A, Yard B). <br>
• Additional properties must include: <br>
    - Current availability status (active, inactive, under maintenance). <br>
    - Setup time (in minutes), if relevant, before starting operations. <br>
    - (Staff) Qualification requirements, ensuring only properly certified staff can be scheduled with the resource. <br>
• Deactivation/reactivation must not delete resource data but preserve it for audit and historical planning purposes. <br>
• Resources must be searchable and filterable by code, description, kind of resource, status. <br>


### 1.1 Specifications and feedback from client

> **Question:** In what unit is the setup time expressed? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1051) <br>
> **Answer:** Across the entire system, data related with time must be record internally in the same time unit: seconds. However, for input/output purpose, time values should be requested/presented in a format easing the user readability. <br>

> **Question:** Even for the ETA and ETD? Or this can be expressed in HH:MM? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1051) <br>
> **Answer:** What I said before applies to time duration (measuring). E.g. when something takes 1h34m long. It does not apply for specific time moments. E.g. a given event occurs at 10/10/2025 at 09:33. ETA and ETD are date/time moments. <br>

> **Question:** "Each resource must store its operational capacity, which varies according to the kind of resource, and, if any, the assigned area". <br>
> When we are talking about the relation between storage area and physical resource, is it something that is related with the scheduling of operations(not in this sprint) or does this mean that, when we are registering a physical resource, it needs to have an storage area associated? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1333) <br>
> **Answer:** As mentioned earlier, in this sprint we are not dealing with the scheduling and/or planning functionalities. <br>
> We only need to assign areas (docks, storage areas) to resources that, for some reason, are fixed. <br>
> For instance, an STS crane might be assigned to dock A while another STS crane might be assigned to dock B. <br>
> On the contrary, yard gantry cranes are not fixed - they are mobile - which means we do not assigned them to any area. <br>


> **Question:** Is there any constraints in terms of number of characteres for the alfa numeric code and description? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1303) <br>
> **Answer:** Code: 20 chars max; Description: 255 chars max. <br>

> **Question:** Gostaríamos de confirmar alguns pontos relativamente à gestão de recursos físicos:
> Quando um recurso é desativado, deve ser possível reativá-lo mais tarde?
> Devemos solicitar ao utilizador o motivo da desativação no momento em que realiza essa ação?
> No caso de um update a um recurso físico, o utilizador deve também ter a possibilidade de alterar o estado do recurso (por exemplo, de “ativo” para “em manutenção” ou vice-versa, ou até mesmo de "ativo" para "desativo")?
> Agradecemos desde já a clarificação para garantirmos que a implementação cumpre as suas expectativas.
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1110) <br>
> **Answer:** 
> Yes. Over time, a resource may be deactivated and activated multiple times, for example, for maintenance purposes. <br>
> It makes sense to request a reason for deactivation. <br>
> You can handle the operations together or separately. However, (de)activation can be done without any other changes. <br>

> **Question:** What are the fields that can be updated by the logistics operator when he/she wants to do so? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1094) <br>
> **Answer:** Everything except its code, which is unique. <br>

> **Question:** I’d like to confirm how operational capacity should be defined for physical resources. <br>
> The specs mention: <br>
> Cranes: average containers/hour <br>
> Trucks: containers/trip and average speed/hour <br>
> Are these the only resource types to be considered, or will others (e.g., forklifts, terminal tractors, etc.) also be included? <br>
> If so, could you please clarify how their operational capacity should be measured or defined? <br>
> Thanks in advance for your clarification, <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1075) <br>
> **Answer:** It is enough considering cranes and trucks only. <br>

> **Question:** When creating a physical resource, should its status be automatically assigned to available or should the Logistics Operator choose it. <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1048) <br>
> **Answer:** By default, it can be available. <br>

> **Question:** "The system must therefore ensure that each resource (e.g., a crane or a truck) is matched with the required (number of) qualified staff members whose availability overlaps with the resource’s operational window". <br>
> É possível existir um membro da equipa que opera mais de um recurso? Por exemplo, temos um camião com uma janela operacional entre 8:00-15:00, e está pareado com um membro que tem a janela operacional entre 8:00-20:00. Esse membro pode também operar outro recurso no resto da sua janela, caso tenha qualificações? <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=813) <br>
> **Answer:** ATENÇÃO: nas US 2.2.11 e US 2.2.12 não estamos a atribuir/emparelhar staff com recursos físicos. <br>
> Estamos apenas a registar informação sobre cada elemento do staff logístico e quais são os recursos físicos existentes. <br>
> Mais tarde, no âmbito de outras US, teremos que explorar esta informação para concluir, por exemplo, que é necessário que uma grua seja operada por uma dada pessoa das 8h00 às 11h30 e por outra das 12h00 às 14h00. O staff pode operar qualquer recurso desde que possua as qualificações necessárias para o efeito. <br>
> Ao não compreender esta diferença, a probabilidade de fazerem asneira é grande! Muito cuidado. <br>


# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.12-DM.svg)

# 3. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.