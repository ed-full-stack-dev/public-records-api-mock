/**
 * API Endpoint Tests for /api/health
 */
import request from 'supertest';
import App from '../../src/app';
import HealthController from '../../src/controllers/health';

describe('GET /api/health', () => {
  let app: App;
  let server: any;

  beforeAll(() => {
    app = new App(0, [new HealthController()]);
    server = app.app;
  });

  afterAll(() => {
    // Clean up if needed
  });

  describe('Response Status', () => {
    it('should return 200 status code', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      expect(response.status).toBe(200);
    });
  });

  describe('Response Body', () => {
    it('should return health status object', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      expect(response.body).toBeDefined();
      expect(typeof response.body).toBe('object');
    });

    it('should return ok: true', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      expect(response.body.ok).toBe(true);
    });

    it('should return service: "server"', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      expect(response.body.service).toBe('server');
    });

    it('should return valid ISO timestamp', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      expect(response.body.ts).toBeDefined();
      expect(typeof response.body.ts).toBe('string');
      
      // Verify it's a valid ISO date string
      const timestamp = new Date(response.body.ts);
      expect(timestamp.getTime()).not.toBeNaN();
      expect(timestamp.toISOString()).toBe(response.body.ts);
    });

    it('should return all required fields', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      expect(response.body).toHaveProperty('ok');
      expect(response.body).toHaveProperty('service');
      expect(response.body).toHaveProperty('ts');
    });
  });

  describe('Response Headers', () => {
    it('should include security headers (Helmet)', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      // Check for Helmet security headers
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
    });

    it('should have correct content-type', async () => {
      const response = await request(server)
        .get('/api/health')
        .expect(200);

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });
  });

  describe('Request Methods', () => {
    it('should accept GET requests', async () => {
      await request(server)
        .get('/api/health')
        .expect(200);
    });

    it('should reject POST requests', async () => {
      await request(server)
        .post('/api/health')
        .expect(415); // Security middleware rejects invalid content-type
        await request(server)
        .post('/api/health')
        .set('Content-Type', 'application/json')
        .send({})
        .expect(404); // Route not found 
    });
  });

  describe('Performance', () => {
    it('should respond quickly', async () => {
      const startTime = Date.now();
      
      await request(server)
        .get('/api/health')
        .expect(200);

      const responseTime = Date.now() - startTime;
      expect(responseTime).toBeLessThan(1000); // Should respond in under 1 second
    });
  });

  describe('Multiple Requests', () => {
    it('should handle multiple concurrent requests', async () => {
      const requests = Array(5).fill(null).map(() =>
        request(server)
          .get('/api/health')
          .expect(200)
      );

      const responses = await Promise.all(requests);
      
      responses.forEach(response => {
        expect(response.body.ok).toBe(true);
        expect(response.body.service).toBe('server');
      });
    });
  });
});