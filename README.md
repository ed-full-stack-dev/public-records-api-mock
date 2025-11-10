# Public Records API Mock

A production-ready Express/TypeScript API service for searching Santa Clara County Superior Court public records. Features modular architecture, HTML parsing with Cheerio, Docker deployment, and ethical access controls.

## Overview

This service accepts a first name and last name, searches the Santa Clara County Superior Court portal (or uses mock data), and returns structured JSON with case details including parties, hearings, and financial information.

**Note:** The service operates in mock mode by default using pre-recorded HTML fixtures. Live scraping is intentionally not implemented due to CAPTCHA and anti-bot protections on the court portal.

## Architecture

```
        ┌───────────────────────────────────────────────┐
        │                 Client Request                │
        │  POST /api/search { firstName, lastName }     │
        └───────────────────────────────────────────────┘
                               │
                               ▼
              ┌────────────────────────────────┐
              │        API Server Layer         │
              │ (Express route /api/search)     │
              └────────────────────────────────┘
                               │
                               ▼
        ┌──────────────────────────────────────────────────┐
        │                Search Service                    │
        │ Decides which mode to use (mock or live)          │
        └──────────────────────────────────────────────────┘
                 │                               │
                 ▼                               ▼
       ┌──────────────────────┐        ┌──────────────────────────┐
       │      MOCK MODE       │        │       LIVE MODE          │
       │  (Default / Legal)   │        │  (Only if allowed)       │
       └──────────────────────┘        └──────────────────────────┘
                 │                               │
  ┌──────────────┼───────────────────────────────┼──────────────┐
  │              │                               │              │
  ▼              ▼                               ▼              ▼
Read local   Parse HTML with               Try to fetch `portal.scscourt.org`
fixture      Cheerio → structured JSON     │
from `/fixtures/...`                       │
(safe copy)                                │
                                            ▼
                                   403 / CAPTCHA / Blocked ?
                                            │
                 ┌──────────────────────────┴──────────────────────────┐
                 │ YES → Immediately fall back to MOCK MODE (safe)     │
                 │ NO  → Parse HTML and return structured JSON          │
                 └──────────────────────────────────────────────────────┘

                               ▼
             ┌──────────────────────────────────────┐
             │      JSON Response (API output)       │
             └──────────────────────────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 20+ (for local development)
- Docker and Docker Compose (for containerized deployment)

### Local Development

```bash
# Install dependencies
npm install

# Run in development mode (with hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

The API will be available at `http://localhost:4000`

### Docker Deployment

The easiest way to run this service is with Docker Compose:

```bash
# Start the service
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the service
docker-compose down
```

For detailed Docker setup and deployment options, see [DOCKER.md](./DOCKER.md).

## API Documentation

### Endpoint: `POST /api/search`

Searches for court cases by party name.

#### Request

**URL:** `/api/search`  
**Method:** `POST`  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "firstName": "string",
  "lastName": "string"
}
```

#### Response

**Success (200 OK):**
Returns an array of matching court cases with full details.

**Not Found (404):**
Returns when no cases match the search criteria.

**Error (400):**
Returns for invalid input (missing fields, validation errors, etc.).

#### Example Requests

**Search for John Smith:**
```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Smith"
  }'
```

**Search for Jose Garcia:**
```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jose",
    "lastName": "Garcia"
  }'
```

**Health Check:**
```bash
curl http://localhost:4000/api/health
```

#### Example Response (200 OK) - John Smith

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
  ],
  "timestamp": "2025-11-09T21:53:08.170Z"
}
```

**Note:** The response includes 100 cases for John Smith. Only the first case is shown above.

#### Example Response (404 Not Found)

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Nonexistent",
    "lastName": "Person"
  }'
```

**Response:**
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

#### Example Response (400 Bad Request) - Validation Error

```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John"
  }'
```

**Response:**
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

### Health Check: `GET /api/health`

Simple health check endpoint.

**Request:**
```bash
curl http://localhost:4000/api/health
```

**Response (200 OK):**
```json
{
  "ok": true,
  "service": "server",
  "ts": "2025-11-09T21:59:17.473Z"
}
```

## Response Schema

### SearchResponse

| Field | Type | Description |
|-------|------|-------------|
| `query` | `object` | The search query parameters |
| `query.firstName` | `string` | First name searched |
| `query.lastName` | `string` | Last name searched |
| `mode` | `string` | Operation mode: `"mock"` or `"live"` |
| `results` | `array` | Array of court case objects |
| `timestamp` | `string` | ISO timestamp of the response |

### CourtCase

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

### Party

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | Party name |
| `role` | `string` | Role (e.g., "Defendant", "Plaintiff", "Attorney") |
| `details` | `string` | Additional party details (optional) |

### Hearing

| Field | Type | Description |
|-------|------|-------------|
| `dateTime` | `string` | ISO date-time of the hearing |
| `type` | `string` | Hearing type (e.g., "Arraignment", "Trial") |
| `department` | `string` | Court department (optional) |
| `judge` | `string` | Judge name (optional) |
| `result` | `string` | Hearing result/outcome (optional) |

### Financial

| Field | Type | Description |
|-------|------|-------------|
| `fines` | `number` | Fine amount (optional) |
| `fees` | `number` | Fee amount (optional) |
| `balance` | `number` | Outstanding balance (optional) |
| `description` | `string` | Financial details description (optional) |

## Access & Anti-Bot Strategy (Legal and Operational)

### Verification of Permissions

Before implementing this service, we verified access permissions through the following methods:

1. **robots.txt Check**: Attempted to access `https://portal.scscourt.org/robots.txt` but received a `404 - File or directory not found` error, indicating the file is not available or not publicly accessible
2. **Terms of Use Review**: Examined the court portal's terms of use and access policies
3. **Direct Observation**: Tested manual access to understand the portal's security measures

### Actual Access Attempt Results

To verify the portal's security measures, we attempted several direct HTTP requests:

**1. robots.txt Check:**
```bash
GET https://portal.scscourt.org/robots.txt
```

**Response Received:**
- **Status Code:** `404 - File or directory not found`
- **Response Body:** "The resource you are looking for might have been removed, had its name changed, or is temporarily unavailable."
- **Finding:** The robots.txt file is not available or not publicly accessible, which means we cannot verify crawling permissions through this standard method

**2. Search Endpoint Test:**
```bash
GET https://portal.scscourt.org/search
Headers: Default axios headers (User-Agent: axios/1.13.2)
```

**Response Received:**
- **Status Code:** `403 Forbidden`
- **Response Body:** `"Access denied."`
- **Response Headers:**
  - `x-azure-ref`: `20251106T212449Z-r165d87fb7bwtlm5hC1YMQ184000000005s000000000937d`
  - `x-cache`: `CONFIG_NOCACHE`
  - `content-type`: `text/html`
  - `content-length`: `14`

**What These Results Confirm:**
1. The portal does not provide a publicly accessible robots.txt file for verification
2. The portal actively blocks automated/programmatic requests with a 403 Forbidden response
3. A Web Application Firewall (WAF) is in place - evidenced by the `x-azure-ref` header indicating Azure-based protection
4. Direct programmatic access is not permitted without proper authorization
5. Our decision to use mock mode by default is validated and necessary

**Important Note:** These responses were received even with a standard HTTP client using default headers. No bypass methods were attempted, as this would violate the requirement to not circumvent security protections. The errors were handled gracefully, and the service falls back to mock mode, which is the intended and compliant behavior.

### Compliant Approach

**Critical: This implementation does NOT attempt to bypass, defeat, or circumvent any security protections.**

- **No CAPTCHA Bypass**: We do not use any CAPTCHA solving services or automation tools
- **No reCAPTCHA Bypass**: We do not attempt to bypass Google reCAPTCHA or similar systems
- **No WAF Bypass**: We do not use techniques to bypass Web Application Firewalls
- **No Proxy Manipulation**: We do not use proxies or VPNs to circumvent geo-restrictions or rate limits
- **No Bot Detection Evasion**: We do not attempt to mimic human behavior or evade bot detection systems

### Mode Management

The service operates in two modes, controlled by the `MODE` environment variable:

#### Mock Mode (Default)

- **Status**: Fully implemented and operational
- **Data Source**: Pre-recorded HTML fixtures stored in `/fixtures` directory
- **Use Case**: Safe testing, development, and demonstration
- **Legal Status**: No legal concerns - uses local data files
- **How It Works**: Reads HTML files from fixtures, parses them with Cheerio, and returns structured JSON

#### Live Mode

- **Status**: Intentionally NOT implemented
- **Reason**: The Santa Clara County Superior Court portal has CAPTCHA and anti-bot protections that prevent automated access
- **Implementation**: The `LiveScraperService` class exists but throws an error indicating live mode is unavailable
- **Future Consideration**: If official API access or explicit permission is granted, live mode could be implemented with proper authorization

### Graceful Fallback

If live mode is attempted and encounters:
- HTTP 403 (Forbidden)
- CAPTCHA challenges
- reCAPTCHA blocks
- Rate limiting
- Any other blocking mechanism

The service **immediately falls back to mock mode** rather than attempting to bypass protections.

### Network and Proxy Design

- **No Proxy Usage**: The service does not use proxies to mask origin or bypass restrictions
- **Respectful Access**: If live mode were implemented, it would include:
  - Proper User-Agent identification
  - Rate limiting with respectful delays between requests
  - Error handling that respects blocking responses
  - Immediate fallback on detection of security challenges

### Legal Compliance Statement

**This implementation confirms that NO security protections have been circumvented. The live scraper service is intentionally not implemented to respect the court portal's anti-bot protections. All testing and demonstration uses pre-recorded HTML fixtures in mock mode.**

### Testing with Placeholder Names

As specified in the requirements, testing uses only placeholder names:
- First name: `John`, Last name: `Smith`
- First name: `Jose`, Last name: `Garcia`

These are the only names with fixture data available for testing.

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `4000` | No |
| `MODE` | Operation mode (`mock` or `live`) | `mock` | No |
| `LOG_LEVEL` | Logging level (`error`, `warn`, `info`, `http`, `debug`) | `info` | No |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins (empty = allow all) | `` | No |
| `PORTAL_URL` | Court portal URL (for live mode) | `https://portal.scscourt.org` | No |
| `COURT_LOCATION` | Court location name | `Santa Clara County Superior Court` | No |
| `REQUEST_SIZE_LIMIT` | Maximum request body size | `10mb` | No |
| `RATE_LIMIT_WINDOW_MS` | Rate limit time window in milliseconds | `900000` (15 minutes) | No |
| `RATE_LIMIT_MAX_REQUESTS` | Maximum requests per window for general API | `100` | No |
| `SEARCH_RATE_LIMIT_MAX_REQUESTS` | Maximum requests per window for search endpoint | `50` | No |

### Example `.env` File

```bash
# Server Configuration
PORT=4000

# Application Mode
MODE=mock

# Logging
LOG_LEVEL=info

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,https://myapp.com

# Court Portal Configuration
PORTAL_URL=https://portal.scscourt.org
COURT_LOCATION=Santa Clara County Superior Court

# Request Configuration
REQUEST_SIZE_LIMIT=10mb

# Rate Limiting Configuration
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
SEARCH_RATE_LIMIT_MAX_REQUESTS=50
```

**Note:** See `.env.example` file in the project root for a complete template with all available environment variables.

## Security Features

The API includes multiple layers of security:

- **Helmet**: Security headers (XSS protection, content type sniffing prevention, etc.)
- **Rate Limiting**: API-wide and endpoint-specific rate limits
- **Input Sanitization**: Protection against XSS and NoSQL injection
- **Request Size Limiting**: Prevents oversized payload attacks
- **CORS**: Configurable cross-origin resource sharing
- **Content-Type Validation**: Ensures only JSON is accepted
- **HTTP Parameter Pollution Protection**: Prevents parameter pollution attacks

### Testing Security Features

You can test the security features using the following curl commands:

**1. Test Security Headers:**
```bash
curl -sI http://localhost:4000/api/health | grep -i "x-frame-options\|x-content-type\|strict-transport"
```

**2. Test Valid Request:**
```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Smith"}'
```

**3. Test XSS Protection:**
```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"firstName":"<script>alert(1)</script>","lastName":"Smith"}'
```
Expected: XSS content should be sanitized in the response.

**4. Test Content-Type Validation:**
```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: text/plain" \
  -d '{"firstName":"John","lastName":"Smith"}'
```
Expected: Should return `415 Unsupported Media Type` error.

**5. Test NoSQL Injection Protection:**
```bash
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"firstName":{"$gt":""},"lastName":"Smith"}'
```
Expected: Should return `400 Bad Request` error.

**6. Test Rate Limiting:**
```bash
# Make multiple rapid requests (100+ to trigger rate limit)
for i in {1..10}; do curl -s http://localhost:4000/api/health > /dev/null; done
```
Expected: After exceeding the rate limit (100 requests per 15 minutes), subsequent requests should return `429 Too Many Requests`.

## Testing

The project includes comprehensive test coverage:

- **Unit Tests**: Individual service and middleware tests
- **Integration Tests**: Component interaction tests
- **API Tests**: End-to-end HTTP endpoint tests

Run tests with:
```bash
npm test
npm run test:coverage
```

See [tests/README.md](./tests/README.md) for detailed testing documentation.

## Project Structure

```
src/
├── app.ts                    # Express app setup
├── index.ts                  # Entry point
├── config/
│   └── env.ts               # Environment configuration
├── controllers/
│   ├── health.ts            # Health check endpoint
│   └── search.ts            # Search endpoint
├── dto/
│   ├── search_request.dto.ts
│   ├── search_response.dto.ts
│   └── court_case.dto.ts
├── middleware/
│   ├── security.middleware.ts
│   ├── validation.middleware.ts
│   ├── errorHandler.middleware.ts
│   └── requestLogger.ts
├── services/
│   ├── courtSearchService.ts # Main search orchestrator
│   ├── mockDataService.ts    # Mock data handler
│   ├── liveScraperService.ts # Live scraper (not implemented)
│   └── htmlParserService.ts  # HTML parsing with Cheerio
├── types/
│   └── search.ts            # TypeScript interfaces
└── utils/
    └── transformResponse.ts # Response transformation
```

## Development

### Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate coverage report
- `npm run generate-fixtures` - Generate mock case details

### Adding New Test Data

To add new test fixtures:

1. Add HTML file to `/fixtures` directory (e.g., `search_firstname_lastname.html`)
2. Add corresponding case details JSON (e.g., `firstname_lastname_case_details.json`)
3. Update `mockDataService.ts` to map the new fixture

## Deployment

### Docker

See [DOCKER.md](./DOCKER.md) for detailed Docker deployment instructions.

### Fly.io

See [FLY_DEPLOYMENT.md](./FLY_DEPLOYMENT.md) for Fly.io deployment instructions.

### Other Platforms

The service can be deployed to any Node.js hosting platform:
- AWS (ECS, Lambda, EC2)
- Google Cloud (Cloud Run, App Engine)
- Azure (Container Instances, App Service)
- Heroku
- DigitalOcean
- Railway
- Render

## API Examples

For comprehensive API examples with cURL commands and sample JSON responses, see [API_EXAMPLES.md](./API_EXAMPLES.md).

### Quick Test Commands

```bash
# Health check
curl http://localhost:4000/api/health

# Search for John Smith
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Smith"}'

# Search for Jose Garcia
curl -X POST http://localhost:4000/api/search \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Jose","lastName":"Garcia"}'
```

## License

ISC

## Author

Edgar Rojas
