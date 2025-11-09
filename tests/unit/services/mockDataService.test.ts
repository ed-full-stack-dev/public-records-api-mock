/**
 * Unit Tests for MockDataService
 */
import MockDataService from '../../../src/services/mockDataService';

describe('MockDataService', () => {
  let service: MockDataService;

  beforeEach(() => {
    service = new MockDataService();
  });

  describe('searchByName', () => {
    it('should load fixture for john_smith', () => {
      const results = service.searchByName('John', 'Smith');

      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      
      // Verify structure of first result
      if (results.length > 0) {
        const firstCase = results[0];
        expect(firstCase).toHaveProperty('caseNumber');
        expect(firstCase).toHaveProperty('caseType');
        expect(firstCase).toHaveProperty('filingDate');
        expect(firstCase).toHaveProperty('status');
        expect(firstCase).toHaveProperty('parties');
        expect(firstCase).toHaveProperty('hearings');
        expect(firstCase).toHaveProperty('source');
      }
    });

    it('should load fixture for jose_garcia', () => {
      const results = service.searchByName('Jose', 'Garcia');

      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      
      // Verify structure of first result
      if (results.length > 0) {
        const firstCase = results[0];
        expect(firstCase).toHaveProperty('caseNumber');
        expect(firstCase).toHaveProperty('caseType');
        expect(firstCase).toHaveProperty('filingDate');
        expect(firstCase).toHaveProperty('status');
        expect(firstCase).toHaveProperty('parties');
        expect(firstCase).toHaveProperty('hearings');
        expect(firstCase).toHaveProperty('source');
      }
    });

    it('should return empty array for unknown name', () => {
      const results = service.searchByName('Nonexistent', 'Person');

      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });

    it('should cache results after first load', () => {
      // First call - should load from file
      const results1 = service.searchByName('John', 'Smith');
      expect(results1.length).toBeGreaterThan(0);

      // Second call - should return cached results
      const results2 = service.searchByName('John', 'Smith');
      expect(results2.length).toBeGreaterThan(0);
      
      // Verify it's the same data (same case numbers)
      expect(results1.length).toBe(results2.length);
      if (results1.length > 0 && results2.length > 0) {
        expect(results1[0].caseNumber).toBe(results2[0].caseNumber);
      }

      // Verify case-insensitive caching works
      const results3 = service.searchByName('john', 'smith');
      expect(results3.length).toBeGreaterThan(0);
      expect(results3.length).toBe(results1.length);
    });
  });
});

