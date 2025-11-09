# Test Suite Structure

This directory contains all tests for the Public Records API Mock service.

## 📁 Folder Structure

```
tests/
├── setup.ts                          # Jest setup file (runs before all tests)
├── unit/                              # Unit tests (isolated function/service tests)
│   ├── services/
│   │   ├── htmlParserService.test.ts
│   │   └── mockDataService.test.ts
│   └── middleware/
│       ├── security.middleware.test.ts
│       └── validation.middleware.test.ts
├── integration/                      # Integration tests (component interactions)
│   └── services/
│       └── courtSearchService.integration.test.ts
└── api/                              # API/E2E tests (full request/response)
    ├── search.test.ts
    └── health.test.ts
```

## 🧪 Test Types

### Unit Tests (`tests/unit/`)
- Test individual functions/services in isolation
- Mock dependencies
- Fast execution
- High coverage goal: 80%+

### Integration Tests (`tests/integration/`)
- Test how multiple components work together
- Use real dependencies where possible
- Medium execution speed
- Coverage goal: 60%+

### API Tests (`tests/api/`)
- Test HTTP endpoints end-to-end
- Use supertest for HTTP requests
- Test full request/response cycle
- Coverage goal: 90%+

## 🚀 Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (auto-rerun on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests in CI mode (single run, coverage, limited workers)
npm run test:ci
```

## 📊 Coverage Reports

After running `npm run test:coverage`, view the HTML report:
```bash
open coverage/lcov-report/index.html
```

## 📝 Writing Tests

### Example Unit Test
```typescript
describe('MyService', () => {
  let service: MyService;

  beforeEach(() => {
    service = new MyService();
  });

  it('should do something', () => {
    const result = service.doSomething();
    expect(result).toBe(expected);
  });
});
```

### Example API Test
```typescript
import request from 'supertest';
import App from '../../src/app';

describe('POST /api/search', () => {
  let app: App;
  let server: any;

  beforeAll(() => {
    app = new App(0, [new SearchController()]);
    server = app.app;
  });

  it('should return 200', async () => {
    const response = await request(server)
      .post('/api/search')
      .send({ firstName: 'John', lastName: 'Smith' });
    
    expect(response.status).toBe(200);
  });
});
```

## ✅ Test Checklist

When implementing tests, ensure:
- [ ] All tests have descriptive names
- [ ] Tests are isolated (no shared state)
- [ ] Tests clean up after themselves
- [ ] Edge cases are covered
- [ ] Error cases are tested
- [ ] Mock data is used appropriately
- [ ] Tests run fast (< 10s total)

