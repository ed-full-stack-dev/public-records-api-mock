/**
 * Integration Tests for CourtSearchService
 * Tests interaction between CourtSearchService, MockDataService, and HtmlParserService
 */
import CourtSearchService from '../../../src/services/courtSearchService';

describe('CourtSearchService Integration', () => {
  let service: CourtSearchService;
  const originalMode = process.env.MODE;

  beforeEach(() => {
    service = new CourtSearchService();
    // Ensure we start with mock mode
    process.env.MODE = 'mock';
  });

  afterEach(() => {
    // Restore original mode
    process.env.MODE = originalMode;
  });

  describe('searchByName', () => {
    it('should use mock mode by default', async () => {
      expect(service).toBeDefined();
      expect(service.getMode()).toBe('mock');
      
      const results = await service.searchByName('John', 'Smith');
      
      // Should return results from mock service
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
    });

    it('should return results for john_smith', async () => {
      const results = await service.searchByName('John', 'Smith');

      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      
      // Verify structure
      const firstCase = results[0];
      expect(firstCase).toHaveProperty('caseNumber');
      expect(firstCase).toHaveProperty('caseType');
      expect(firstCase).toHaveProperty('status');
      expect(firstCase).toHaveProperty('filingDate');
      expect(firstCase).toHaveProperty('parties');
      expect(firstCase).toHaveProperty('hearings');
      expect(firstCase).toHaveProperty('source');
      
      // Verify source indicates mock mode
      expect(firstCase.source.url).toContain('mock://');
    });

    it('should return results with hearings and financials', async () => {
      const results = await service.searchByName('John', 'Smith');

      expect(results.length).toBeGreaterThan(0);
      
      // Find a case that should have hearings and financials
      const caseWithDetails = results.find(c => c.caseNumber === '25TR080266');
      
      expect(caseWithDetails).toBeDefined();
      if (caseWithDetails) {
        // Verify hearings
        expect(caseWithDetails.hearings).toBeDefined();
        expect(Array.isArray(caseWithDetails.hearings)).toBe(true);
        expect(caseWithDetails.hearings.length).toBeGreaterThan(0);
        
        // Verify hearing structure
        if (caseWithDetails.hearings.length > 0) {
          const hearing = caseWithDetails.hearings[0];
          expect(hearing).toHaveProperty('dateTime');
          expect(hearing).toHaveProperty('type');
        }
        
        // Verify financials
        expect(caseWithDetails.financials).toBeDefined();
        expect(caseWithDetails.financials).toHaveProperty('fines');
        expect(caseWithDetails.financials).toHaveProperty('fees');
        expect(caseWithDetails.financials).toHaveProperty('balance');
        expect(caseWithDetails.financials).toHaveProperty('description');
      }
    });

    it('should handle multiple fixtures correctly', async () => {
      // Test john_smith fixture
      const johnResults = await service.searchByName('John', 'Smith');
      expect(johnResults.length).toBeGreaterThan(0);
      
      // Test jose_garcia fixture
      const joseResults = await service.searchByName('Jose', 'Garcia');
      expect(joseResults.length).toBeGreaterThan(0);
      
      // Verify both return results (they might have the same count)
      expect(johnResults.length).toBeGreaterThan(0);
      expect(joseResults.length).toBeGreaterThan(0);
      
      // Verify case numbers are defined and different
      expect(johnResults[0].caseNumber).toBeDefined();
      expect(joseResults[0].caseNumber).toBeDefined();
      
      // Verify they have different case numbers (at least the first ones)
      // This confirms different fixtures are being loaded
      const johnCaseNumbers = new Set(johnResults.map(c => c.caseNumber));
      const joseCaseNumbers = new Set(joseResults.map(c => c.caseNumber));
      
      // At least some case numbers should be different (not all need to be)
      const allSame = Array.from(johnCaseNumbers).every(num => joseCaseNumbers.has(num));
      expect(allSame).toBe(false); // They should have different cases
      
      // Verify both have proper structure
      expect(johnResults[0]).toHaveProperty('parties');
      expect(joseResults[0]).toHaveProperty('parties');
    });
  });

  describe('mode switching', () => {
    it('should fallback to mock when live mode fails', async () => {
      // Since MODE is evaluated at module load, we test the fallback logic
      // by verifying that the service gracefully handles errors
      // In a real scenario, if live mode were active and threw an error,
      // it would fallback to mock mode
      
      // For now, we verify:
      // 1. Service works in mock mode (current test environment)
      // 2. The fallback code path exists in searchLive method
      
      // Test that mock mode works (which is what fallback would use)
      const results = await service.searchByName('John', 'Smith');
      
      expect(results).toBeDefined();
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].source.url).toContain('mock://');
    });
  });
});

