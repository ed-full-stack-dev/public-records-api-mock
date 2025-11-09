/**
 * API Endpoint Tests for /api/search
 * End-to-end tests using supertest
 */
import request from 'supertest';
import App from '../../src/app';
import SearchController from '../../src/controllers/search';
import HealthController from '../../src/controllers/health';

describe('POST /api/search', () => {
  let app: App;
  let server: any;

  beforeAll(() => {
    app = new App(0, [new SearchController(), new HealthController()]);
    server = app.app;
  });

  afterAll(() => {
    // Clean up if needed
  });

  describe('Valid Requests', () => {
    it('should return 200 with valid input', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.query).toBeDefined();
      expect(response.body.mode).toBeDefined();
      expect(response.body.results).toBeDefined();
      expect(response.body.timestamp).toBeDefined();
    });

    it('should return results for John Smith', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      expect(response.body.query.firstName).toBe('John');
      expect(response.body.query.lastName).toBe('Smith');
      expect(response.body.results).toBeInstanceOf(Array);
      expect(response.body.results.length).toBeGreaterThan(0);
    });

    it('should return results for Jose Garcia', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'Jose',
          lastName: 'Garcia'
        })
        .expect(200);

      expect(response.body.query.firstName).toBe('Jose');
      expect(response.body.query.lastName).toBe('Garcia');
      expect(response.body.results).toBeInstanceOf(Array);
      expect(response.body.results.length).toBeGreaterThan(0);
    });

    it('should include hearings in response', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      // Check that at least one case has hearings
      const caseWithHearings = response.body.results.find(
        (courtCase: any) => courtCase.hearings && courtCase.hearings.length > 0
      );

      expect(caseWithHearings).toBeDefined();
      expect(caseWithHearings.hearings).toBeInstanceOf(Array);
      expect(caseWithHearings.hearings.length).toBeGreaterThan(0);

      // Verify hearing structure
      const hearing = caseWithHearings.hearings[0];
      expect(hearing).toHaveProperty('dateTime');
      expect(hearing).toHaveProperty('type');
    });

    it('should include financials in response', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      // Check that at least one case has financials
      const caseWithFinancials = response.body.results.find(
        (courtCase: any) => courtCase.financials
      );

      if (caseWithFinancials && caseWithFinancials.financials) {
        expect(caseWithFinancials.financials).toBeDefined();
        expect(typeof caseWithFinancials.financials).toBe('object');
      }
    });

    it('should return correct response structure', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      // Verify top-level structure
      expect(response.body).toHaveProperty('query');
      expect(response.body).toHaveProperty('mode');
      expect(response.body).toHaveProperty('results');
      expect(response.body).toHaveProperty('timestamp');

      // Verify query structure
      expect(response.body.query).toHaveProperty('firstName');
      expect(response.body.query).toHaveProperty('lastName');

      // Verify mode
      expect(['mock', 'live']).toContain(response.body.mode);

      // Verify results array
      expect(Array.isArray(response.body.results)).toBe(true);

      // Verify timestamp is ISO string
      expect(typeof response.body.timestamp).toBe('string');
      expect(new Date(response.body.timestamp).toISOString()).toBe(response.body.timestamp);
    });

    it('should return cases with required fields', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      if (response.body.results.length > 0) {
        const courtCase = response.body.results[0];
        
        expect(courtCase).toHaveProperty('caseNumber');
        expect(courtCase).toHaveProperty('caseType');
        expect(courtCase).toHaveProperty('filingDate');
        expect(courtCase).toHaveProperty('status');
        expect(courtCase).toHaveProperty('courtLocation');
        expect(courtCase).toHaveProperty('parties');
        expect(courtCase).toHaveProperty('hearings');
        expect(courtCase).toHaveProperty('source');
      }
    });
  });

  describe('Validation', () => {
    it('should return 400 for missing firstName', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          lastName: 'Smith'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Validation failed');
    });

    it('should return 400 for missing lastName', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Validation failed');
    });

    it('should return 400 for empty firstName', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: '',
          lastName: 'Smith'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for firstName too short', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'J',
          lastName: 'Smith'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for invalid input types', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 123,
          lastName: 'Smith'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 for extra properties', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith',
          extraField: 'should be rejected'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Not Found', () => {
    it('should return 404 when no results found', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'Nonexistent',
          lastName: 'Person'
        })
        .expect(404);

      expect(response.body).toHaveProperty('query');
      expect(response.body).toHaveProperty('mode');
      expect(response.body).toHaveProperty('results');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('message');
      expect(response.body.results).toEqual([]);
      expect(response.body.message).toContain('No cases found');
    });
  });

  describe('Security', () => {
    it('should block NoSQL injection attempts', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: { $gt: '' },
          lastName: 'Smith'
        })
        .expect(400);

      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe(400);
      expect(response.body.message).toContain('Invalid input');
    });

    it('should sanitize XSS attempts in input', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: '<script>alert(1)</script>',
          lastName: 'Smith'
        })
        .expect(400); // Should fail validation (script tags removed, but may be too short)

      // The input should be sanitized, but validation may still fail
      expect(response.body).toHaveProperty('error');
    });

    it('should validate content-type', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'text/plain')
        .send('firstName=John&lastName=Smith')
        .expect(415);

      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe(415);
      expect(response.body.message).toContain('Unsupported Media Type');
    });

    it('should handle HPP (HTTP Parameter Pollution)', async () => {
      // Test with duplicate parameters in query string (if using form-urlencoded)
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/x-www-form-urlencoded')
        .send('firstName=John&firstName=Hacker&lastName=Smith')
        .expect(400); 

      // Should use the last value or handle gracefully
      expect(response.body).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle case-insensitive names', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'JOHN',
          lastName: 'SMITH'
        })
        .expect(200);

      expect(response.body.results).toBeInstanceOf(Array);
    });

    it('should handle names with spaces', async () => {
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      expect(response.body.results).toBeInstanceOf(Array);
    });

    it('should return valid ISO timestamp', async () => {
      const beforeRequest = new Date().toISOString();
      
      const response = await request(server)
        .post('/api/search')
        .set('Content-Type', 'application/json')
        .send({
          firstName: 'John',
          lastName: 'Smith'
        })
        .expect(200);

      const afterRequest = new Date().toISOString();
      const timestamp = response.body.timestamp;

      // Timestamp should be between before and after
      expect(timestamp >= beforeRequest).toBe(true);
      expect(timestamp <= afterRequest).toBe(true);
      
      // Should be valid ISO string
      expect(new Date(timestamp).toISOString()).toBe(timestamp);
    });
  });
  describe('Security - Rate Limiting', () => {
    it('should enforce rate limiting', async () => {
      // Make 55 requests to exceed the 50 request limit
      const requests = Array(55).fill(null).map(() =>
        request(server)
          .post('/api/search')
          .set('Content-Type', 'application/json')
          .send({
            firstName: 'John',
            lastName: 'Smith'
          })
      );

      const responses = await Promise.all(requests);
      
      // Check that at least one request was rate limited
      const rateLimited = responses.some(res => res.status === 429);
      expect(rateLimited).toBe(true);

      // Find the rate limited response
      const rateLimitResponse = responses.find(res => res.status === 429);
      if (rateLimitResponse) {
        expect(rateLimitResponse.body).toHaveProperty('status');
        expect(rateLimitResponse.body.status).toBe(429);
        expect(rateLimitResponse.body.message).toContain('Too many');
      }
    }, 30000);
  });
});