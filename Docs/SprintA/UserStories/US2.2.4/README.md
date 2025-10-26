US2.2.4 - Register and update storage areas
=======================================

# 1. Requirements

US2.2.4 - As a Port Authority Officer, I want to register and update storage areas, so that (un)loading and storage operations can be assigned to the correct locations.

### Acceptance Criteria

• Each storage area must have a unique identifier, type (e.g., yard, warehouse), and location within the port. <br>
• Storage areas must specify maximum capacity (in TEUs) and current occupancy. <br>
• By default, a storage area serves the entire port (i.e., all docks). However, some storage areas
(namely yards) may be constrained to serve only a few docks, usually the closest ones. <br>
• Complementary information, such as the distance between docks and storage areas, must be
manually recorded to support future logistics planning and optimization. <br>
• Updates to storage areas must not allow the current occupancy to exceed maximum capacity.

### 1.1 Specifications and feedback from client

> **Question:** When a Port Authority Officer is registering a storage area in the system he must manually insert information such distance between docks and storage areas. 
> My question is if the distance that he must insert is to all the docks., it means, if the port has 5 docks he must insert 5 distances? Other question is if it's necessary to keep the distance between storage areas.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=695)<br>  
> **Answer:** Q1. If the storage area serves all docks, you need to know those distances. Q2. By the moment, that is not necessary.<br>

> **Question:** Good afternoon, Regarding the user story for registering and updating a dock, we are not sure what is meant by "location within the port." 
> Should this be stored as geographic coordinates, or as a relative/semantic position (e.g., area, zone) within the port? Best regards, Sebastião Freitas
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=856)<br>  
> **Answer:** In this case, you may consider the "location within the port" as a free text.<br>

> **Question:** No âmbito do desenvolvimento do projeto, gostaríamos de solicitar um esclarecimento relativamente ao papel da gestão de inventário no sistema. 
> Atualmente, temos implementado o registo e a atualização das Storage Areas (incluindo a sua capacidade e restrições de utilização). No entanto, gostaríamos de confirmar se está dentro do foco do projeto também a gestão operacional dos contentores associados a cada área de armazenamento, por exemplo:
> Registar contentores quando entram numa Storage Area Atualizar o estado quando são movidos ou retirados Controlar a capacidade ocupada em tempo real (número de TEUs em stock face à capacidade máxima)
Validar regras de integridade (impedir que a ocupação ultrapasse a capacidade) A nossa dúvida prende-se com a seguinte questão:
Pretende-se que este nível de gestão de inventário e movimentação de contentores seja incluído já no âmbito atual do projeto, ou deverá ficar como uma possível evolução futura? Com os melhores cumprimentos, Jorge Ubaldo<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1108)<br>  
> **Answer:** [PT] A gestão de inventário como colocada aqui está fora de âmbito neste sprint. [EN] Inventory management as outlined here is out of scope for this sprint.<br>

> **Question:** It is stated in the assignment that we must keep track of the capacity and occupancy of storage areas such as yards and warehouses:
> However, is the specific layout of said storage (in rows, bays, and tiers) also relevant? If said layout is relevant, do we assume that these 
> elements are organized in consistent grids (as in, the same amount of tiers across all rows and bays, the same amount of bays across 
> all rows and tiers, etc.), or can there be areas with more or less tiers, bays, etc.?
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=711)<br>  
> **Answer:** Yes, the layout may be relevant. However, you may assume a basic layout defined of a number of rows, bays and tiers. 
> All rows have the same bays and tiers.<br>

> **Question:** In US 2.2.4, the first Acceptance Criterion assigns both the yard and the warehouse to a type that we call “Storage area.” However, in the System description, the statements separate the yard and the warehouse: the yard is only a place to temporarily keep containers, while the warehouse can be used both for storage and for customs inspections or unpacking. Therefore, they serve different functions. For the current US, they seem to serve the same purpose, but for an business idea or a future US, they have different functions. 
> My question is: should we group the yard and the warehouse under one type, such as “Storage area,” or should we separate them to allow for different functions in the future? 
> Phrases that i think that are important for this:
• Be moved to a warehouse inside the port for customs inspection, consolidation, or unpacking. 
•The main components include docks (or quays) where vessels berth for loading and unloading operations, container yards for temporary storage of containers, and warehouses for cargo requiring additional handling or inspection 
• Each storage area must have a unique identifier, type (e.g., yard, warehouse), and location
within the port. 
•The Port Authority is responsible for managing these facilities, ensuring that docks are allocated appropriately, yard capacity is monitored,
and warehouses are operated according to port regulations and safety standards.<br>
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=773)<br>  
> **Answer:** Your question is well-founded and pertinent. But, from a purely business perspective, it also contains the answer. Indeed, we often refer to yards and warehouses as "storage areas" whenever their function is not in question.
This is the case of the US 2.2.4. However, when business needs require/restrict storage areas based on their function, this distinction is made explicitly.
Therefore, it is important that the system be able to distinguish (somehow) between them. The way it makes this distinction seems to me to be more technical... especially since, according to the US, the user indicates the type of storage area (s)he intends to create/update.<br>

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.4-DM.svg)

# 3. Observations

All diagrams related to this US were implemented using UML language, so they were properly placed in the 
correct locations, following the C4 model and the “4+1” standard. However, due to some restrictions in UML, 
it may not be possible to distinguish some packages clearly, so care was taken with the organization and placement of the diagrams.