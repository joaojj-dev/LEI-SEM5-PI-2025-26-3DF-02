# US2.2.3 - Register and update docks
=======================================

# 1. Requirements

US2.2.3 - As a Port Authority Officer, I want to register and update docks, so that the system accurately reflects the docking capacity of the port.

### Acceptance Criteria

• A dock record must include a unique identifier, name/number, location within the port, and physical characteristics (e.g., length, depth, max draft). <br>
• The officer must specify the vessel types allowed to berth there. <br>
• Docks must be searchable and filterable by name, vessel type, and location.

### 1.1 Specifications and feedback from client

> **Question:** Good afternoon, Regarding the user story for registering and updating a dock, we are not sure what is meant by "location within the port." 
> Should this be stored as geographic coordinates, or as a relative/semantic position (e.g., area, zone) within the port? Best regards, Sebastião Freitas
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=856)<br>  
> **Answer:** In this case, you may consider the "location within the port" as a free text.<br>

> **Question:** Hello, I would like some clarification: Which fields of a dock are allowed to be updated once it is registered?
> Should the system maintain a log of dock updates, recording who made the changes and when? Thank you for your guidance. Best regards, Nilsa Gil
> (https://moodle.isep.ipp.pt/mod/forum/discuss.php?d=1084)<br>  
> **Answer:** 1. All excepting the id. 2. Yes, for compliance with the statement "All user interactions must be carefully logged, producing 
> detailed records of every significant action performed in the system. These logs are not only essential for auditing and traceability but 
> also serve as an important tool for diagnosing issues and analyzing user behavior." (cf. System Description document, section 3.3)<br>

# 2. Analysis

## 2.1 Excerpt from Domain Model

![Domain Model](svg/US2.2.3-DM.svg)

The Dock aggregate includes the following key components:
- **DockId**: Unique identifier for the dock
- **DockName**: Name or number of the dock  
- **DockLocation**: Location within the port (free text)
- **DockLength**: Physical length in meters
- **DockDepth**: Depth in meters
- **DockMaxDraft**: Maximum draft allowed in meters
- **AllowedVesselTypes**: List of vessel types permitted to berth
- **DockCreatedTime**: Creation timestamp
- **DockUpdatedTime**: Last update timestamp

The domain model shows:
- **Dock Aggregate**: Complete aggregate with all value objects following DDD principles
- **VesselType Aggregate**: Referenced aggregate for vessel type constraints
- **Cross-aggregate Reference**: AllowedVesselTypes references VesselType entities
- **Composition vs Reference**: Clear distinction between internal composition and external references

## 2.2 Class Diagram

![Class Diagram](../../Level3/ImplementationView/US2.2.3/svg/US2.2.3-CD.svg)

The Class Diagram shows the complete class structure for dock management:
- **Domain Layer**: Dock aggregate with all value objects following DDD principles
- **Application Layer**: Service interfaces and implementations for business logic
- **Controller Layer**: REST API endpoints for dock operations  
- **Repository Layer**: Data access abstractions and implementations
- **DTO Layer**: Data transfer objects for API communication
- **Factory Pattern**: For proper entity creation with validation

## 2.3 System Sequence Diagram (SSD)

![System Sequence Diagram](../../Level1/ProcessesView/US2.2.3/svg/US2.2.3-SSD.svg)

The SSD shows the main interactions between the Port Authority Officer and the System:
- Register new dock with all required information
- Update existing dock data
- Search and filter docks by various criteria
- Retrieve dock details and listings
- Delete docks when necessary

# 3. Design

## 3.1 Sequence Diagram

![Sequence Diagram](../../Level3/ProcessesView/US2.2.3/svg/US2.2.3-SD.svg)

The detailed sequence diagram shows the internal flow through the system layers:
- **Controller Layer**: DockController handles HTTP requests and responses
- **Application Layer**: DockService implements business logic
- **Domain Layer**: Dock aggregate and DockFactory for entity creation
- **Repository Layer**: DockRepository and VesselTypeRepository for data access
- **Infrastructure Layer**: DockMapper for data transformation and AbsanteeContext for database operations

Key flows include:
1. **Register Dock**: Validates vessel types, creates dock entity via factory, persists to database
2. **Update Dock**: Retrieves existing dock, updates properties, saves changes
3. **Search Docks**: Retrieves all docks, applies filters, returns matching results

## 3.2 Implementation Details

### 3.2.1 API Endpoints

- `POST /api/dock` - Register new dock
- `PUT /api/dock/{id}` - Update existing dock
- `GET /api/dock` - Get all docks
- `GET /api/dock/{id}` - Get dock by ID
- `GET /api/dock/search` - Search docks with filters
- `DELETE /api/dock/{id}` - Delete dock

### 3.2.2 Key Classes

- **DockController**: RESTful API endpoints
- **DockService**: Business logic implementation
- **IDockService**: Service interface
- **Dock**: Domain aggregate root
- **DockFactory**: Creates dock entities with proper validation
- **DockRepository**: Data access implementation
- **CreateDockDto/UpdateDockDto**: Data transfer objects

### 3.2.3 Validation Rules

- All physical measurements (length, depth, max draft) must be positive
- At least one vessel type must be specified
- Dock names should be unique within the port
- Location is free text as specified by client
- All fields except ID can be updated after creation

## 3.3 Tests

### 3.3.1 Unit Tests
- Value object validation tests
- Factory creation tests  
- Service method tests
- Repository operation tests

### 3.3.2 Integration Tests
- API endpoint tests
- Database persistence tests
- Full workflow tests

## 3.4 Database Schema

The dock data is persisted using Entity Framework with the following key tables:
- **Docks**: Main dock information
- **DockVesselTypes**: Many-to-many relationship with vessel types
- Automatic audit fields (CreatedTime, UpdatedTime) for compliance logging
