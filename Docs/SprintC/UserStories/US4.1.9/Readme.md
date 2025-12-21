# US 4.1.9 - Update of an In-Progress VVE With Executed Operations

================================================================================================================

# 1. Requirements

US 4.1.9 - As a Logistics Operator, I want to update an in progress VVE with executed
operations, so that the system reflects real execution progress and
performance.

### 1.1 Customer Specifications and Clarifications

**From the specifications document:**

*  Vessel Visit Executions (VVE) – recording actual vessel arrivals, departures, and the real execution of cargo operations.

**From the client clarifications:**

> **Question:** Boa noite, Na User Story 4.1.9 é dito, num critério de aceitação, o seguinte: “The corresponding planned operations must be marked as ‘started,’ 
> ‘completed,’ or ‘delayed.’”. Isto significa que cada operação no Operation Plan referente ao VVE tem um estado? Cumprimentos, Grupo 3DI-03.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2214)<br>  
> **Answer:** Yes. What is the doubt? Sim. Qual é a dúvida?<br>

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

> **Question:** Bom dia, na US 4.1.9 diz "The corresponding planned operations must be marked as “started,” “completed,” or “delayed.”" 
> mas este status não poderia ser parte das executed operations, sendo que assim que começam seria registada a sua hora de início e teriam o status "started"?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2392)<br>  
> **Answer:** Yes, the executed operations can also have a status. For example, "started", "completed", "suspended" (for instance, due to an ongoing incident). 
> Sim, as operações executadas também podem ter um estado. Por exemplo, "started", "completed", "suspended" (e.g. devido a um incidente em curso).<br>

> **Question:** Boa tarde, Ao analisar esta user story, deparamo-nos com o seguinte critério de aceitação: "Completion status must synchronize with the 
> corresponding Operation Plan for comparison". O nosso grupo não entendeu o que quer transmitir por esta sincronização. Poderia elaborar mais o assunto 
> e se possível dar um exemplo? Cumprimentos, Grupo 3DI-03.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2414)<br>  
> **Answer:** Let's assume that within the context of a VVN, there is a (simplified) Operations Plan with the following operations (excerpt): - Operation ...
Operation 90, Start 3:00 PM, End 3:10 PM; - Operation 91, Start 3:11 PM, End 3:25 PM; - Operation 92, Start 3:26 PM, End 3:40 PM; - Operation 93, ... The VVE corresponding to this VVN is already underway, and the logistics operator wants to update the status of the operations of this VVE.
You can do this through US 4.1.9, where after selecting the VVE, the SPA displays the above operations, associating a status to each one.
Assuming this occurs at 2:58 PM: - Operation 90, Start 3:00 PM, End 3:10 PM, Status: To Start - No Delay; 
Operation 91, Start 3:11 PM, End 3:25 PM, Status: To Start - No Delay; - Operation 92, Start 3:26 PM, End 3:40 PM, Status: To Start - No Delay; 
This time, the operator decides to start the execution of Operation 90 (planned). Notice that an operation execution must be created, with the state "started" and the actual start time (not the planned time), for example, at 2:59 PM.
(Check out this post too: https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2392)
As a result, the information can be updated, for example, to: Operation 90, Start 3:00 PM, End 3:10 PM, Status: Started; - Operation 91, Start 3:11 PM, End 3:25 PM, Status: To Start - No Delay; - Operation 92, Start 3:26 PM, End 3:40 PM, Status: To Start - No Delay; 
What should the status of this information be at 3:12 PM if nothing else has been recorded in the meantime?
It should be displaying something like: - Operation 90, Start 3:00 PM, End 3:10 PM, Status: Started; - Operation 91, Start 3:11 PM, End 3:25 PM, Status: To Start - Delayed; - Operation 92, Start 3:26 PM, End 3:40 PM, Status: To Start - Delayed; (this is a sequence of operations, where the previous operation is delayed). 
This time, the operator can decide to complete Operation 90 at 3:11 PM, setting its status to "Complete".
The operator can also start Operation 91, registering the actual start time at 3:12 PM, setting its status to "Started - Delayed".
And this process will certainly continue for the other operations... For usability reasons, completed operations may not be shown or be shown in a different tab... 
In business terms, comparing planned and executed (actual) information will allow for several analysis.
For example, it is possible to conclude that: - Operation 90 started 1 minute earlier than planned but took 2 minutes longer than planned since it only finished at 3:11 PM... - Operation 91 started 1 minute later than planned but, for example, finished within the planned time at 3:25 PM (this information does not appear in the example above). 
To do this, the system needs to "synchronize" the information between planned and executed operations.
I hope that this example has clarified not only the workings of US 4.1.9 but also other relevant business aspects. <br>
Vamos admitir que no contexto de uma VVN existe um Plano de Operações (simplificado) com as seguintes operações (excerto): - Operação ...
Operação 90, Inicio 15h00, Fim 15h10; - Operação 91, Inicio 15h11, Fim 15h25; - Operação 92, Inicio 15h26, Fim 15h40; - Operação 93, ...
A VVE correspondente a esta VVN já se encontra em curso e o operador logístico quer atualizar o estado das operações dessa VVE.
Pode fazê-lo através da US 4.1.9, onde após selecionar a VVE a SPA exibe-lhe as operações acima associando-lhe um estado.
Admitindo que isto ocorre às 14h58: - Operação 90, Inicio 15h00, Fim 15h10, Status: Por Iniciar - Sem Atraso; - Operação 91, Inicio 15h11, Fim 15h25, Status: Por Iniciar - Sem Atraso; - Operação 92, Inicio 15h26, Fim 15h40, Status: Por Iniciar - Sem Atraso;
Desta vez, o operador decide iniciar a execução da Operação 90 (planeada). Note-se que deve ser criada uma execução de operação, com o estado iniciada e com a hora real de inicio (e não a planeada), por exemplo, às 14h59.
(Verifica este post também https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2392)
Em resultado disto, a informação pode ser atualizada, por exemplo, para: - Operação 90, Inicio 15h00, Fim 15h10, Status: Iniciada; - Operação 91, Inicio 15h11, Fim 15h25, Status: Por Iniciar - Sem Atraso; - Operação 92, Inicio 15h26, Fim 15h40, Status: Por Iniciar - Sem Atraso;
Qual deve ser o estado desta informação às 15h12 se entretanto mais nada tiver sido registado?
Deveria estar a ser apresentado algo como: - Operação 90, Inicio 15h00, Fim 15h10, Status: Iniciada; - Operação 91, Inicio 15h11, Fim 15h25, Status: Por Iniciar - Atrasada; - Operação 92, Inicio 15h26, Fim 15h40, Status: Por Iniciar - Atrasada; (trata-se de uma sequência de operações, em que a operação anterior está atrasada). 
Desta vez, o operador pode decidir dar por concluída a Operação 90 às 15h11 ficando o seu estado em "Completa".  Pode ainda dar inicio à Operação 91 registado como hora de inicio real as 15h12, ficando o seu estado em "Iniciada - Atrasada".
E este processo irá certamente continuar para as demais operações... Por questões de usabilidade, as operações completadas podem deixar de ser exibidas ou serem exibidas noutro tabulador...
Em termos de negócio, a comparação entre a informação planeada e a executada (real) permitirá realizar várias análises.
Por exemplo, é possível concluir que: - A Operação 90 iniciou-se 1 minuto antes do previsto mas demorou mais 2 minutos do que o planeado visto que terminou apenas às 15h11...
Operação 91 iniciou-se 1 minuto depois do previsto mas, por exemplo, terminou dentro do tempo previsto às 15h25 (esta info não consta no exemplo acima). Para tal, o sistema precisa de "sincronizar" a informação entre operações planeadas e operações executadas.
Espero com este exemplo, ter esclarecido não apenas o funcionamento da US 4.1.9 mas também outros aspetos relevantes de negócio.<br>

> **Question:** Boa tarde,"Execution updates must be stored with timestamps and operator ID." Os timestamps devem ser guardados 
> para cada atualização das operações dos vessel visit executions ou a data da última atualização é suficiente?
> Além disso, o ID do logistics operator que é guardado pode ser o email do mesmo?<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=2542)<br>  
> **Answer:** It is enough to record the timestamp and the ID of (i) who created/started the execution of the operation and (ii) who marked the execution of the operation as completed/finished.
The "ID" must, in fact, be the ID of the logistics operator... If the "ID" is the email, ok! If not, then it shouldn't be the email...
Moreover, in light of conformity with legal issues (e.g., GDPR), you should consider to what extent it makes sense for the "IDs" to be email addresses... What are the advantages/disadvantages of such a decision?
É suficiente registar o timestamp e o ID de (i) quem criou/iniciou a execução da operação e (ii) de quem deu a execução da operação como concluída/completa.
O "ID" deve ser, de facto, o id do operador logistico... Se o "id" é o email, ok! Se não é, então não deveria ser o email...
Já agora, à luz de conformidade com questões legais (e.g., RGPD) deveriam pensar até que ponto faz sentido os "ids" serem endereços de email... Quais as vantagens/desvantagens de tal decisão?<br>

### 1.2 Acceptance Criteria:

* **AC1:** Executed operations (mainly) derive from planned operations, which may be used to easy recording execution of operations.
* **AC2:** The SPA must allow the operator to confirm or modify start/end times and resource usage.
* **AC3:** The corresponding planned operations must be marked as “started,” “completed,” or “delayed.”
* **AC4:** Execution updates must be stored with timestamps and operator ID.
* **AC5:** Completion status must synchronize with the corresponding Operation Plan for comparison.

# 2. Analysis

## 2.1 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/US4.1.9-SSD.svg)

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](svg/US4.1.9-SD.svg)

## 3.2 Class Diagram

![Class Diagram](svg/US4.1.9-CD.svg)

# 4. Observations
All global diagrams and related diagrams to this US were implemented using UML language, so they were properly placed in the
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML,
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.

