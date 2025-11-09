/**
 * Unit Tests for HtmlParserService
 */
import HtmlParserService from '../../../src/services/htmlParserService';
import * as fs from 'fs';
import * as path from 'path';

describe('HtmlParserService', () => {
  let service: HtmlParserService;

  beforeEach(() => {
    service = new HtmlParserService();
  });

  describe('parseSearchResults', () => {
    it('should parse HTML and return court cases', () => {
      const html = `
        <table id="tblPartySearchResults">
          <tbody>
            <tr>
              <td></td>
              <td>25TR080266</td>
              <td>THE PEOPLE OF THE STATE OF CALIFORNIA vs. Smith, John Queally</td>
              <td>Open</td>
              <td>Adult Traffic</td>
              <td>11/5/2025</td>
            </tr>
          </tbody>
        </table>
      `;

      const cases = service.parseSearchResults(html, 'mock://fixtures/search_test.html');

      expect(cases).toBeDefined();
      expect(Array.isArray(cases)).toBe(true);
      expect(cases.length).toBe(1);
      expect(cases[0]).toHaveProperty('caseNumber');
      expect(cases[0]).toHaveProperty('caseType');
      expect(cases[0]).toHaveProperty('status');
      expect(cases[0]).toHaveProperty('filingDate');
      expect(cases[0]).toHaveProperty('parties');
      expect(cases[0]).toHaveProperty('hearings');
      expect(cases[0]).toHaveProperty('source');
    });

    it('should extract case number, type, and status', () => {
      const html = `
        <table id="tblPartySearchResults">
          <tbody>
            <tr>
              <td></td>
              <td>25TR080266</td>
              <td>THE PEOPLE vs. Smith, John</td>
              <td>Open</td>
              <td>Adult Traffic</td>
              <td>11/5/2025</td>
            </tr>
          </tbody>
        </table>
      `;

      const cases = service.parseSearchResults(html, 'mock');

      expect(cases.length).toBe(1);
      expect(cases[0].caseNumber).toBe('25TR080266');
      expect(cases[0].caseType).toBe('Adult Traffic');
      expect(cases[0].status).toBe('Open');
      expect(cases[0].filingDate).toBe('11/5/2025');
      expect(cases[0].courtLocation).toBe('Santa Clara County Superior Court');
    });

    it('should load hearings from case details JSON', () => {
      // Load actual fixture HTML
      const fixturePath = path.join(__dirname, '../../../fixtures/search_john_smith.html');
      const html = fs.readFileSync(fixturePath, 'utf-8');

      const cases = service.parseSearchResults(html, 'mock://fixtures/search_john_smith.html');

      // Find a case that should have hearings
      const caseWithHearings = cases.find(c => c.caseNumber === '25TR080266');
      
      expect(caseWithHearings).toBeDefined();
      if (caseWithHearings) {
        expect(caseWithHearings.hearings).toBeDefined();
        expect(Array.isArray(caseWithHearings.hearings)).toBe(true);
        expect(caseWithHearings.hearings.length).toBeGreaterThan(0);
        
        // Verify hearing structure
        if (caseWithHearings.hearings.length > 0) {
          const hearing = caseWithHearings.hearings[0];
          expect(hearing).toHaveProperty('dateTime');
          expect(hearing).toHaveProperty('type');
        }
      }
    });

    it('should load financials from case details JSON', () => {
      // Load actual fixture HTML
      const fixturePath = path.join(__dirname, '../../../fixtures/search_john_smith.html');
      const html = fs.readFileSync(fixturePath, 'utf-8');

      const cases = service.parseSearchResults(html, 'mock://fixtures/search_john_smith.html');

      // Find a case that should have financials
      const caseWithFinancials = cases.find(c => c.caseNumber === '25TR080266');
      
      expect(caseWithFinancials).toBeDefined();
      if (caseWithFinancials) {
        expect(caseWithFinancials.financials).toBeDefined();
        expect(caseWithFinancials.financials).toHaveProperty('fines');
        expect(caseWithFinancials.financials).toHaveProperty('fees');
        expect(caseWithFinancials.financials).toHaveProperty('balance');
        expect(caseWithFinancials.financials).toHaveProperty('description');
      }
    });
  });

  describe('parseParties', () => {
    it('should parse parties from case style with "vs"', () => {
      const html = `
        <table id="tblPartySearchResults">
          <tbody>
            <tr>
              <td></td>
              <td>25TR080266</td>
              <td>THE PEOPLE OF THE STATE OF CALIFORNIA vs. Smith, John Queally</td>
              <td>Open</td>
              <td>Adult Traffic</td>
              <td>11/5/2025</td>
            </tr>
          </tbody>
        </table>
      `;

      const cases = service.parseSearchResults(html, 'mock');

      expect(cases.length).toBe(1);
      expect(cases[0].parties.length).toBe(2);
      expect(cases[0].parties[0].name).toBe('THE PEOPLE OF THE STATE OF CALIFORNIA');
      expect(cases[0].parties[0].role).toBe('Plaintiff');
      expect(cases[0].parties[1].name).toBe('Smith, John Queally');
      expect(cases[0].parties[1].role).toBe('Defendant');
    });

    it('should handle sealed cases (XXXXXXXX)', () => {
      const html = `
        <table id="tblPartySearchResults">
          <tbody>
            <tr>
              <td></td>
              <td>25FL002584</td>
              <td>XXXXXXXX</td>
              <td>Active</td>
              <td>Family Law</td>
              <td>9/15/2025</td>
            </tr>
          </tbody>
        </table>
      `;

      const cases = service.parseSearchResults(html, 'mock');

      expect(cases.length).toBe(1);
      expect(cases[0].parties.length).toBe(2);
      expect(cases[0].parties[0].name).toBe('SEALED');
      expect(cases[0].parties[0].role).toBe('Plaintiff');
      expect(cases[0].parties[1].name).toBe('SEALED');
      expect(cases[0].parties[1].role).toBe('Defendant');
    });

    it('should handle single-party cases', () => {
      const html = `
        <table id="tblPartySearchResults">
          <tbody>
            <tr>
              <td></td>
              <td>25PR001234</td>
              <td>In re Estate of John Doe</td>
              <td>Open</td>
              <td>Probate</td>
              <td>1/1/2025</td>
            </tr>
          </tbody>
        </table>
      `;

      const cases = service.parseSearchResults(html, 'mock');

      expect(cases.length).toBe(1);
      expect(cases[0].parties.length).toBe(1);
      expect(cases[0].parties[0].name).toBe('In re Estate of John Doe');
      expect(cases[0].parties[0].role).toBe('Petitioner');
      expect(cases[0].parties[0].details).toBe('Single party case');
    });
  });
});

