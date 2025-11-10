# API Examples - cURL Commands and JSON Responses

This document provides example cURL commands and sample JSON responses for the Public Records API Mock service.

**Base URL:** `http://localhost:4000`

---

## Table of Contents

1. [Health Check](#health-check)
2. [Search Endpoint - Success Cases](#search-endpoint---success-cases)
3. [Search Endpoint - Error Cases](#search-endpoint---error-cases)
4. [Response Schema Examples](#response-schema-examples)

---

## Health Check

### Request

```bash
curl http://localhost:4000/api/health
```

### Response (200 OK)

```json
{
  "ok": true,
  "service": "server",
  "ts": "2025-11-09T21:59:17.473Z"
}
```

---

## Search Endpoint - Success Cases

### Example 1: Search for John Smith

#### Request

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Smith"
  }'
```

#### Response (200 OK)

```json
{
  "query": {
    "firstName": "John",
    "lastName": "Smith"
  },
  "mode": "mock",
  "results": [
    {
      "caseNumber": "25TR080266",
      "caseType": "Adult Traffic",
      "filingDate": "11/5/2025",
      "status": "Open",
      "courtLocation": "Santa Clara County Superior Court",
      "parties": [
        {
          "name": "THE PEOPLE OF THE STATE OF CALIFORNIA",
          "role": "Plaintiff",
          "details": "Extracted from case style"
        },
        {
          "name": "Smith, John Queally",
          "role": "Defendant",
          "details": "Extracted from case style"
        }
      ],
      "hearings": [
        {
          "dateTime": "2025-12-05T04:00:00.000Z",
          "type": "Arraignment",
          "department": "Department 4",
          "judge": "Hon. Jennifer Taylor",
          "result": "Pending"
        },
        {
          "dateTime": "2026-01-04T04:00:00.000Z",
          "type": "Trial",
          "department": "Department 7",
          "judge": "Hon. Maria Garcia",
          "result": "Scheduled"
        }
      ],
      "financials": {
        "fines": 288,
        "fees": 178,
        "balance": 466,
        "description": "Traffic violation fines and court fees. Payment due."
      },
      "source": {
        "url": "mock://fixtures/search_john_smith.html/case/25TR080266",
        "scrapedAt": "2025-11-09T21:53:08.170Z",
        "htmlSnapshot": "fixtures/search_john_smith.html"
      }
    }
    // ... additional cases (total: 100 cases)
  ],
  "timestamp": "2025-11-09T21:53:08.170Z"
}
```

**Note:** The response includes 100 cases for John Smith. Only the first case is shown above.

---

### Example 2: Search for Jose Garcia

#### Request

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jose",
    "lastName": "Garcia"
  }'
```

#### Response (200 OK)

```json
{
  "query": {
    "firstName": "Jose",
    "lastName": "Garcia"
  },
  "mode": "mock",
  "results": [
    {
      "caseNumber": "25TR078707",
      "caseType": "Adult Traffic",
      "filingDate": "10/15/2025",
      "status": "Open",
      "courtLocation": "Santa Clara County Superior Court",
      "parties": [
        {
          "name": "THE PEOPLE OF THE STATE OF CALIFORNIA",
          "role": "Plaintiff",
          "details": "Extracted from case style"
        },
        {
          "name": "Garcia, Jose",
          "role": "Defendant",
          "details": "Extracted from case style"
        }
      ],
      "hearings": [
        {
          "dateTime": "2025-11-20T04:00:00.000Z",
          "type": "Arraignment",
          "department": "Department 3",
          "judge": "Hon. Robert Johnson",
          "result": "Pending"
        }
      ],
      "source": {
        "url": "mock://fixtures/search_jose_garcia.html/case/25TR078707",
        "scrapedAt": "2025-11-09T21:59:20.123Z",
        "htmlSnapshot": "fixtures/search_jose_garcia.html"
      }
    }
    // ... additional cases (total: 100 cases)
  ],
  "timestamp": "2025-11-09T21:59:20.123Z"
}
```

---

## Search Endpoint - Error Cases

### Example 3: No Results Found (404)

#### Request

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Nonexistent",
    "lastName": "Person"
  }'
```

#### Response (404 Not Found)

```json
{
  "query": {
    "firstName": "Nonexistent",
    "lastName": "Person"
  },
  "mode": "mock",
  "results": [],
  "timestamp": "2025-11-09T21:59:26.696Z",
  "message": "No cases found matching the search criteria"
}
```

---

### Example 4: Invalid Input - Missing Required Field (400)

#### Request

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John"
  }'
```

#### Response (400 Bad Request)

```json
{
  "error": "Validation failed",
  "details": [
    {
      "property": "lastName",
      "constraints": {
        "isLength": "lastName must be longer than or equal to 2 characters",
        "isString": "lastName must be a string"
      }
    }
  ]
}
```

---

### Example 5: Invalid Input - Empty String (400)

#### Request

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "",
    "lastName": "Smith"
  }'
```

#### Response (400 Bad Request)

```json
{
  "error": "Validation failed",
  "details": [
    {
      "property": "firstName",
      "constraints": {
        "isNotEmpty": "firstName should not be empty",
        "isLength": "firstName must be longer than or equal to 2 characters"
      }
    }
  ]
}
```

---

### Example 6: Invalid Input - Wrong Data Type (400)

#### Request

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": 123,
    "lastName": "Smith"
  }'
```

#### Response (400 Bad Request)

```json
{
  "error": "Validation failed",
  "details": [
    {
      "property": "firstName",
      "constraints": {
        "isString": "firstName must be a string"
      }
    }
  ]
}
```

---

## Response Schema Examples

### Complete Case Object Example

```json
{
  "caseNumber": "25TR080266",
  "caseType": "Adult Traffic",
  "filingDate": "11/5/2025",
  "status": "Open",
  "courtLocation": "Santa Clara County Superior Court",
  "parties": [
    {
      "name": "THE PEOPLE OF THE STATE OF CALIFORNIA",
      "role": "Plaintiff",
      "details": "Extracted from case style"
    },
    {
      "name": "Smith, John Queally",
      "role": "Defendant",
      "details": "Extracted from case style"
    }
  ],
  "hearings": [
    {
      "dateTime": "2025-12-05T04:00:00.000Z",
      "type": "Arraignment",
      "department": "Department 4",
      "judge": "Hon. Jennifer Taylor",
      "result": "Pending"
    },
    {
      "dateTime": "2026-01-04T04:00:00.000Z",
      "type": "Trial",
      "department": "Department 7",
      "judge": "Hon. Maria Garcia",
      "result": "Scheduled"
    }
  ],
  "financials": {
    "fines": 288,
    "fees": 178,
    "balance": 466,
    "description": "Traffic violation fines and court fees. Payment due."
  },
  "source": {
    "url": "mock://fixtures/search_john_smith.html/case/25TR080266",
    "scrapedAt": "2025-11-09T21:53:08.170Z",
    "htmlSnapshot": "fixtures/search_john_smith.html"
  }
}
```

### Case Without Financials

```json
{
  "caseNumber": "24CV453100",
  "caseType": "Civil",
  "filingDate": "1/1/2025",
  "status": "Open",
  "courtLocation": "Santa Clara County Superior Court",
  "parties": [
    {
      "name": "John Doe",
      "role": "Plaintiff",
      "details": "Extracted from case style"
    },
    {
      "name": "Jane Smith",
      "role": "Defendant",
      "details": "Extracted from case style"
    }
  ],
  "hearings": [
    {
      "dateTime": "2025-01-01T04:00:00.000Z",
      "type": "Hearing",
      "department": "Department 4",
      "judge": "Hon. Robert Johnson",
      "result": "Pending"
    }
  ],
  "source": {
    "url": "mock://fixtures/search_john_smith.html/case/24CV453100",
    "scrapedAt": "2025-11-09T21:53:08.170Z",
    "htmlSnapshot": "fixtures/search_john_smith.html"
  }
}
```

**Note:** The `financials` field is optional and may be omitted if no financial information is available for a case.

---

## Response Fields Description

### Top-Level Response

| Field | Type | Description |
|-------|------|-------------|
| `query` | `object` | The search query parameters |
| `query.firstName` | `string` | First name that was searched |
| `query.lastName` | `string` | Last name that was searched |
| `mode` | `string` | Operation mode: `"mock"` or `"live"` |
| `results` | `array` | Array of court case objects |
| `timestamp` | `string` | ISO timestamp of the response |
| `message` | `string` | Optional message (present in 404 responses) |

### Case Object

| Field | Type | Description |
|-------|------|-------------|
| `caseNumber` | `string` | Unique case identifier |
| `caseType` | `string` | Type of case (e.g., "Traffic", "Criminal", "Civil") |
| `filingDate` | `string` | Date the case was filed |
| `status` | `string` | Current case status |
| `courtLocation` | `string` | Court location |
| `parties` | `array` | Array of party objects |
| `hearings` | `array` | Array of hearing objects |
| `financials` | `object` | Financial information (optional) |
| `source` | `object` | Source metadata |

### Party Object

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | Party name |
| `role` | `string` | Role (e.g., "Defendant", "Plaintiff", "Attorney") |
| `details` | `string` | Additional party details (optional) |

### Hearing Object

| Field | Type | Description |
|-------|------|-------------|
| `dateTime` | `string` | ISO date-time of the hearing |
| `type` | `string` | Hearing type (e.g., "Arraignment", "Trial") |
| `department` | `string` | Court department (optional) |
| `judge` | `string` | Judge name (optional) |
| `result` | `string` | Hearing result/outcome (optional) |

### Financial Object

| Field | Type | Description |
|-------|------|-------------|
| `fines` | `number` | Fine amount (optional) |
| `fees` | `number` | Fee amount (optional) |
| `balance` | `number` | Outstanding balance (optional) |
| `description` | `string` | Financial details description (optional) |

### Source Metadata Object

| Field | Type | Description |
|-------|------|-------------|
| `url` | `string` | URL where the data was scraped from |
| `scrapedAt` | `string` | ISO timestamp of when data was scraped |
| `htmlSnapshot` | `string` | Reference to the fixture file (optional) |

---

## HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| `200` | Success - Cases found |
| `400` | Bad Request - Invalid input or validation error |
| `404` | Not Found - No cases match the search criteria |
| `429` | Too Many Requests - Rate limit exceeded |
| `500` | Internal Server Error |

---

## Testing with Different Tools

### Using Postman

1. Create a new POST request
2. URL: `http://localhost:4000/api/search`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON):
```json
{
  "firstName": "John",
  "lastName": "Smith"
}
```

### Using HTTPie

```bash
http POST http://localhost:4000/api/search \
  firstName=John \
  lastName=Smith
```

### Using JavaScript (fetch)

```javascript
fetch('http://localhost:4000/api/search', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firstName: 'John',
    lastName: 'Smith'
  })
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));
```

### Using Python (requests)

```python
import requests

response = requests.post(
    'http://localhost:4000/api/search',
    json={
        'firstName': 'John',
        'lastName': 'Smith'
    }
)

print(response.json())
```

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- The `htmlSnapshot` field references the fixture file location in the repository
- Financial information is optional and may not be present for all cases
- The API operates in `mock` mode by default, using pre-recorded HTML fixtures
- Rate limiting is applied: 50 requests per 15 minutes for the search endpoint
- Only placeholder names are available for testing: "John Smith" and "Jose Garcia"

---

**Last Updated:** November 9, 2025  
**API Version:** 1.0.0  
**Local Development URL:** http://localhost:4000

