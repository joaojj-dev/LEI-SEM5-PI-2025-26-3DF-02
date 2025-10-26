# US2.2.11 - Register and manage operating staff members
=======================================

# 1. Requirements

US2.2.11 - As a Logistics Operator, I want to register and manage operating staff members (create, update, deactivate), so that the system can
accurately reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling.

### Acceptance Criteria

• Each staff member must have a unique mecanographic number (ID), short name, contact details (email, phone), qualifications, operational window, and
current status (e.g., available, unavailable). <br>
• Deactivation/reactivation must not delete staff data but preserve it for audit and historical planning purposes. <br>
• Staff members must be searchable and filterable by id, name, status, and qualifications.

### 1.1 Specifications and feedback from client

> **Question:** In US 2.2.11, the process of updating a staff member is mentioned. With the introduction of this action, a few questions have arisen: 
> When updating a staff member, can all previously entered information be modified? Is it possible to leave a staff member’s record incomplete — for example,
> register some information now and complete the rest later — given that this could occur with the update action? When a staff member is registered, do they
> automatically become available (with the status "available")?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=728)<br>
> **Answer:** The mecanographic number cannot be modified. Everything else might be modified. When registering a staff member, (s)he must be, by default, available.
Mandatory information comprehends, the mecanographic number, short name, contacts and status.<br>

> **Question:** Just to clarify, if some information (outside the mandatory) is missing at registration because it will
> be provided later, should the staff member be marked as "available" or "unavailable"?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=728)<br>
> **Answer:** The user - logistic operator - may choose. Notice that, for instance, if the operational window is not specified, 
> latter (on another US) the system will not be able to assign task to this staff member.<br>

> **Question:** Another question was raised: When does the action of changing a staff member’s status take place? 
> For example, the statement mentioned the statuses on leave and in training. In what situations would someone change 
> a staff member’s status? Should this be addressed in this sprint?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=728)<br>
> **Answer:** Yes, in those scenarios someone has to update the staff member status. This is being already requested in this sprint.<br>

> **Question:** Boa tarde,"The system must therefore ensure that each resource (e.g., a crane or a truck) is matched with the required (number of) qualified staff 
> members whose availability overlaps with the resource’s operational window." É possível existir um membro da equipa que opera mais 
> de um recurso? Por exemplo, temos um camião com uma janela operacional entre 8:00-15:00, e está pareado com um membro que tem a janela operacional entre 8:00-20:00. Esse membro pode também operar outro recurso no resto da sua janela, caso tenha qualificações?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=813)<br>
> **Answer:** [PT] ATENÇÃO: nas US 2.2.11 e US 2.2.12 não estamos a atribuir/emparelhar staff com recursos físicos.
Estamos apenas a registar informação sobre cada elemento do staff logístico e quais são os recursos físicos existentes. 
> Mais tarde, no âmbito de outras US, teremos que explorar esta informação para concluir, por exemplo, que é necessário que uma grua seja operada por uma dada pessoa das 8h00 às 11h30 e por outra das 12h00 às 14h00. O staff pode operar qualquer recurso desde que possua as qualificações necessárias para o efeito. 
> Ao não compreender esta diferença, a probabilidade de fazerem asneira é grande! Muito cuidado. [EN]NOTICE: In US 2.2.11 and US 2.2.12, we are not assigning/pairing employees with physical resources.
We are simply recording information about each logistics staff member and the physical resources available. Later, within other US, we will need to explore this information to conclude, for example, that a crane must be 
> operated by a given person from 8:00 AM to 11:30 AM and by another from 12:00 PM to 2:00 PM. Staff can operate any resource as long as they have the necessary qualifications. If you don't understand this difference, you're likely to make a mistake! Be very careful.<br>

> **Question:** Bom dia, professor Como é que nós representamos a operational window? Ou seja, Temos uma disponibilidade do
> trabalhador e os turnos são calculados daí, ou temos os turnos já definidos que os trabalhadores fazem, e a operational window é logo 
> calculada a partir daí? Obrigado <br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1183)<br>
> **Answer:** [PT] Bem, há diferentes formas (técnicas) de representação. Adotem a que for mais interessante... Exemplos da informação a capturar pode ajudar à decisão.
Exemplo 1: - 2º feira: das 7h00 às 10h00; das 10h30 às 13h30; das 15h00 às 18h00; - 3º feira: das 7h00 às 10h00; das 10h30 às 13h30; das 15h00 às 18h00;- 4º feira: das 09h30 às 12h30; das 14h00 às 17h00; - 5º feira: das 14h00 às 17h00; das 17h30 às 20h30;- 6º feira: das 14h00 às 17h00; das 17h30 às 20h30; - Sábado: das 09h30 às 12h30; - Domingo: n/d; - Exemplo 2: - 2º feira: das 13h00 às 17h00; das 18h00 às 21h00; - 3º feira: das 13h00 às 17h00; das 18h00 às 21h00; - 4º feira: n/d; - 5º feira: das 13h00 às 17h00; das 18h00 às 21h00; - 6º feira: das 13h00 às 17h00; das 18h00 às 21h00; - Sábado: das 13h00 às 17h00; das 18h00 às 21h00;- Domingo: n/d;<br>

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.11-DM.svg)

# 3. Observations

All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.