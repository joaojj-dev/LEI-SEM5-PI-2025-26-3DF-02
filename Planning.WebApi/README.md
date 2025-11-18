# Planning.WebApi

## Overview

The Planning.WebApi is a dedicated back-end module that provides planning and scheduling algorithms through a REST-based API. This module consumes information from existing back-end modules to compute operational plans dynamically and consistently without duplicating data.

## Key Features

- **REST-based API**: All functionalities are exposed through RESTful endpoints
- **Dynamic Planning**: Computes operational plans on-demand without persisting data
- **Integration**: Consumes data from existing Staff and Resource APIs
- **JSON Format**: All payloads follow JSON format with consistent identifiers
- **OpenAPI Documentation**: Fully documented API using Swagger/OpenAPI specification

## Acceptance Criteria Compliance

✅ **REST-based API**: Exposes algorithms and functionalities through REST endpoints  
✅ **Consumes Existing APIs**: Integrates with Staff and Resource APIs via HttpClient  
✅ **No Data Persistence**: Only computes and returns scheduling results without storing data  
✅ **JSON Format**: All input/output payloads use JSON with consistent identifiers  
✅ **API Documentation**: Documented via OpenAPI/Swagger with XML comments  

## API Endpoints

### 1. Compute Planning
**POST** `/api/planning/compute`

Computes an operational plan based on provided parameters.

**Request Body:**
```json
{
  "startDate": "2025-01-10T00:00:00Z",
  "endDate": "2025-01-15T00:00:00Z",
  "resourceIds": ["resource-1", "resource-2"],
  "staffIds": ["staff-1", "staff-2"],
  "constraints": {
    "maxTaskDuration": 4,
    "customConstraint": "value"
  }
}
```

**Response:**
```json
{
  "planId": "guid",
  "tasks": [
    {
      "taskId": "guid",
      "resourceId": "resource-1",
      "staffId": "staff-1",
      "startTime": "2025-01-10T00:00:00Z",
      "endTime": "2025-01-10T04:00:00Z",
      "description": "Task description"
    }
  ],
  "generatedAt": "2025-01-09T10:00:00Z",
  "status": "Success",
  "message": "Successfully generated 5 scheduled tasks"
}
```

### 2. Compare Strategies (US 3.4.5)
**POST** `/api/planning/compare-strategies`

Compares single-crane vs multi-crane scheduling strategies.

**Request Body:** Same as compute endpoint

**Response:**
```json
{
  "planId": "guid",
  "status": "Success",
  "message": "Strategy comparison completed",
  "totalDelay": 0,
  "strategyUsed": "multi-crane",
  "totalCraneHours": 8.0,
  "multiCraneWindowsCount": 1,
  "schedule": [...],
  "comparison": {
    "singleCrane": {
      "totalDelay": 120,
      "totalCraneHours": 4.0,
      "tasksCount": 1,
      "multiCraneWindowsCount": 0,
      "averageDelayPerVessel": 120.0
    },
    "multiCrane": {
      "totalDelay": 0,
      "totalCraneHours": 8.0,
      "tasksCount": 2,
      "multiCraneWindowsCount": 1,
      "averageDelayPerVessel": 0.0
    },
    "recommendation": "Multi-crane strategy recommended: significantly reduces delays"
  }
}
```

### 3. Health Check
**GET** `/api/planning/health`

Returns the health status of the Planning API.

**Response:**
```json
{
  "status": "Healthy",
  "service": "Planning API",
  "timestamp": "2025-01-09T10:00:00Z"
}
```

## Multi-Crane Scheduling (US 3.4.5)

The Planning API supports **multi-crane scheduling** to minimize vessel departure delays. Key features:

- **Single-crane first**: Always attempts single-crane scheduling before considering multi-crane
- **Automatic fallback**: Switches to multi-crane only when single-crane results in delays
- **Resource efficiency**: Uses multiple cranes only when strictly necessary
- **Strategy comparison**: Compare both approaches with detailed metrics

### Usage

Add these flags to your planning request:

```json
{
  "startDate": "2025-01-20T00:00:00Z",
  "endDate": "2025-01-25T00:00:00Z",
  "vesselArrivals": [...],
  "allowMultiCrane": true,      // Enable multi-crane fallback
  "compareStrategies": false    // Set to true for comparison
}
```

For complete documentation, see [MULTI_CRANE_SCHEDULING.md](./MULTI_CRANE_SCHEDULING.md)

## Architecture

### Components

- **Controllers**: Handle HTTP requests and responses
- **Services**: Business logic for planning computation
- **Algorithms**: Scheduling algorithms implementation
- **HttpClients**: Consume external APIs (Staff, Resources)
- **Models**: DTOs for request/response payloads

### Data Flow

1. Client sends planning request to Planning API
2. PlanningService fetches required data from Staff and Resource APIs
3. SchedulingAlgorithm computes the schedule
4. Response is returned to client (no data is persisted)

## Configuration

### appsettings.json

```json
{
  "ExternalApis": {
    "StaffApi": "http://host.docker.internal:5005/api/staff",
    "ResourceApi": "http://host.docker.internal:5005/api/physicalresource"
  }
}
```

### Environment Variables (Docker)

- `ExternalApis__StaffApi`: Staff API base URL
- `ExternalApis__ResourceApi`: Resource API base URL

## Running the Application

### Docker

1. **Build and run with Docker Compose (from project root):**
```bash
docker-compose up --build
```

2. **Access the API:**
   - Swagger UI: `http://localhost:5003/`
   - Health Check: `http://localhost:5003/api/planning/health`

### Configuration

Edit `appsettings.json` or `appsettings.Development.json` to configure external API endpoints:

```json
{
  "ExternalApis": {
    "StaffApi": "http://host.docker.internal:5005/api/staff",
    "ResourceApi": "http://host.docker.internal:5005/api/physicalresource"
  }
}
```

## Integration with Other Modules

### Staff API Integration
- Endpoint: `/api/staff`
- Used to fetch staff information by IDs
- Returns staff members with their qualifications and availability

### Resource API Integration
- Endpoint: `/api/physicalresource`
- Used to fetch physical resource information by IDs
- Returns resources with their type, capacity, and availability

## Algorithms

### Current Implementation: Round-Robin Scheduling

The current implementation uses a simple round-robin algorithm that:
- Distributes tasks evenly among available staff and resources
- Assigns 4-hour time slots by default
- Respects the date range specified in the request
- Can be extended with more sophisticated scheduling logic

### Future Enhancements

- Priority-based scheduling
- Resource optimization algorithms
- Constraint satisfaction algorithms
- Machine learning-based predictions

## Error Handling

The API provides comprehensive error handling:
- Invalid date ranges are rejected
- Missing resources/staff are logged as warnings
- API communication failures are caught and logged
- All errors return meaningful messages to the client

## Logging

Structured logging is implemented throughout the application:
- Information: Successful operations, data retrieval
- Warning: Missing data, API failures
- Error: Exception details, computation failures

## Testing

### Manual Testing with Swagger

1. Navigate to the Swagger UI (Docker root URL)
2. Expand the `/api/planning/compute` endpoint
3. Click "Try it out"
4. Provide sample request data:
```json
{
  "startDate": "2025-01-10T00:00:00Z",
  "endDate": "2025-01-15T00:00:00Z",
  "resourceIds": ["resource-1", "resource-2"],
  "staffIds": ["staff-1", "staff-2"],
  "constraints": {}
}
```
5. Execute and review the response

### Testing with HTTP File

Use the provided `Planning.WebApi.http` file in JetBrains Rider or Visual Studio Code with REST Client extension:

1. Open `Planning.WebApi.http`
2. Click "Run" next to any request
3. View response in the output panel

### Testing with Postman

Import the Postman collection:

1. Open Postman
2. Import `Planning-API-Tests.postman_collection.json`
3. Set the `base_url` variable to `http://localhost:5003`
4. Run individual requests or the entire collection

### Testing with cURL

```bash
# Health Check
curl http://localhost:5003/api/planning/health

# Compute Planning
curl -X POST http://localhost:5003/api/planning/compute \
  -H "Content-Type: application/json" \
  -d "{\"startDate\":\"2025-01-10T00:00:00Z\",\"endDate\":\"2025-01-15T00:00:00Z\",\"resourceIds\":[],\"staffIds\":[],\"constraints\":{}}"
```

### Integration Testing

Test the API integration with existing modules:

1. Navigate to the Swagger UI (Docker root URL)
2. Expand the `/api/planning/compute` endpoint
3. Click "Try it out"
4. Provide sample request data
5. Execute and review the response

### Integration Testing

Test the API integration with existing modules:
1. Ensure Staff and Resource APIs are running
2. Use valid IDs from those systems
3. Verify the computed schedule references correct entities

## Dependencies

- .NET 8.0
- Swashbuckle.AspNetCore (Swagger)
- Microsoft.AspNetCore.OpenApi

## License

Copyright © 2025 Absantee Team

