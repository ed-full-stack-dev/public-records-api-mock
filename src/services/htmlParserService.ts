import * as cheerio from 'cheerio';
import * as fs from 'fs';
import * as path from 'path';
import { CourtCase, Party, Hearing, Financial, SourceMetadata } from '../types/search';
import { COURT_LOCATION } from '../config/env';

class HtmlParserService {
  private mockCaseDetailsCache: Map<string, Record<string, { hearings: Hearing[], financials?: Financial }>> = new Map();

  private getCourtLocation(): string {
    return COURT_LOCATION;
  }

  /**
   * Load mock case details from fixtures
   * Determines which fixture file to load based on the source URL
   */
  private loadMockCaseDetails(sourceUrl: string): Record<string, { hearings: Hearing[], financials?: Financial }> {
    // Extract fixture name from source URL (e.g., "mock://fixtures/search_john_smith.html" -> "john_smith")
    const fixtureMatch = sourceUrl.match(/search_([^.]+)\.html/);
    const fixtureName = fixtureMatch ? fixtureMatch[1] : 'john_smith';
    
    // Use cache if already loaded for this specific fixture
    if (this.mockCaseDetailsCache.has(fixtureName)) {
      return this.mockCaseDetailsCache.get(fixtureName)!;
    }

    try {
      const detailsPath = path.join(__dirname, `../../fixtures/${fixtureName}_case_details.json`);
      const fileContent = fs.readFileSync(detailsPath, 'utf-8');
      const caseDetails = JSON.parse(fileContent);
      this.mockCaseDetailsCache.set(fixtureName, caseDetails);
      return caseDetails;
    } catch (error) {
      console.warn(`Mock case details fixture not found for ${fixtureName}, using empty data`);
      return {};
    }
  }
  
  public parseSearchResults(html: string, sourceUrl: string = 'mock'): CourtCase[] {
    const $ = cheerio.load(html);
    const cases: CourtCase[] = [];
    const scrapedAt = new Date().toISOString();
    
    // Load mock case details if we're in mock mode
    const mockCaseDetails = sourceUrl.startsWith('mock://') ? this.loadMockCaseDetails(sourceUrl) : {};
    
    // Find all rows in the results table (skip header row)
    $('#tblPartySearchResults tbody tr').each((_, element) => {
      const row = $(element);
      
      // Extract data from each column
      const caseNumber = row.find('td').eq(1).text().trim();
      const caseStyle = row.find('td').eq(2).text().trim();
      const status = row.find('td').eq(3).text().trim();
      const caseType = row.find('td').eq(4).text().trim();
      const filingDate = row.find('td').eq(5).text().trim();
      
      // Only add if we have a case number (skip empty rows)
      if (caseNumber) {
        // Parse parties from case style
        const parties = this.parseParties(caseStyle);
        
        // Create source metadata
        // Extract fixture filename from sourceUrl for htmlSnapshot reference
        let htmlSnapshot: string | undefined;
        if (sourceUrl.startsWith('mock://')) {
          // Extract the fixture filename from the source URL
          const fixtureMatch = sourceUrl.match(/search_([^.]+)\.html/);
          if (fixtureMatch) {
            const fixtureName = fixtureMatch[1];
            htmlSnapshot = `fixtures/search_${fixtureName}.html`;
          } else {
            htmlSnapshot = 'fixtures/';
          }
        }
        
        const source: SourceMetadata = {
          url: sourceUrl === 'mock' 
            ? `mock://fixture/${caseNumber}` 
            : `${sourceUrl}/case/${caseNumber}`,
          scrapedAt,
          htmlSnapshot
        };
        
        // Get mock details for this case (if available)
        const caseDetails = mockCaseDetails[caseNumber] || { hearings: [], financials: undefined };
        
        const courtCase: CourtCase = {
          caseNumber,
          caseType,
          filingDate,
          status,
          courtLocation: this.getCourtLocation(),
          parties,
          hearings: caseDetails.hearings || [],
          financials: caseDetails.financials,
          source
        };
        
        cases.push(courtCase);
      }
    });
    
    return cases;
  }
  
  private parseParties(caseStyle: string): Party[] {
    const parties: Party[] = [];
    
    // Handle "XXXXXXXX" (redacted/sealed cases)
    if (caseStyle === 'XXXXXXXX' || caseStyle.includes('XXXX')) {
      parties.push({ name: 'SEALED', role: 'Plaintiff' });
      parties.push({ name: 'SEALED', role: 'Defendant' });
      return parties;
    }
    
    // Try to split on " vs. " or " vs " or " v. " or " v "
    const vsPatterns = [' vs. ', ' vs ', ' v. ', ' v '];
    
    for (const pattern of vsPatterns) {
      if (caseStyle.includes(pattern)) {
        const [plaintiffName, defendantName] = caseStyle.split(pattern).map(s => s.trim());
        
        parties.push({
          name: plaintiffName,
          role: 'Plaintiff',
          details: 'Extracted from case style'
        });
        
        parties.push({
          name: defendantName,
          role: 'Defendant',
          details: 'Extracted from case style'
        });
        
        return parties;
      }
    }
    
    // If no "vs" pattern, it might be a single-party case (petition, will, trust, etc.)
    if (caseStyle) {
      parties.push({
        name: caseStyle,
        role: 'Petitioner',
        details: 'Single party case'
      });
    }
    
    return parties;
  }
  
  /**
   * Parse case detail page for parties, hearings, and financials
   * This would be called when fetching individual case details
   */
  public parseCaseDetails(html: string): Partial<CourtCase> {
    const $ = cheerio.load(html);
    const result: Partial<CourtCase> = {};
    
    // Parse parties from PARTIES tab (if available)
    const parties: Party[] = [];
    $('.parties-table tbody tr').each((_, element) => {
      const row = $(element);
      const name = row.find('td').eq(0).text().trim();
      const role = row.find('td').eq(1).text().trim();
      const details = row.find('td').eq(2).text().trim();
      
      if (name) {
        parties.push({ name, role, details: details || undefined });
      }
    });
    if (parties.length > 0) result.parties = parties;
    
    // Parse hearings from HEARINGS tab (if available)
    const hearings: Hearing[] = [];
    $('.hearings-table tbody tr').each((_, element) => {
      const row = $(element);
      const dateTime = row.find('td').eq(0).text().trim();
      const type = row.find('td').eq(1).text().trim();
      const department = row.find('td').eq(2).text().trim();
      const judge = row.find('td').eq(3).text().trim();
      const result = row.find('td').eq(4).text().trim();
      
      if (dateTime) {
        hearings.push({
          dateTime,
          type,
          department: department || undefined,
          judge: judge || undefined,
          result: result || undefined
        });
      }
    });
    if (hearings.length > 0) result.hearings = hearings;
    
    // Parse financials from CASE INFO tab (if available)
    const finesText = $('.financial-info .fines').text().trim();
    const feesText = $('.financial-info .fees').text().trim();
    const balanceText = $('.financial-info .balance').text().trim();
    
    if (finesText || feesText || balanceText) {
      result.financials = {
        fines: this.parseMoneyAmount(finesText),
        fees: this.parseMoneyAmount(feesText),
        balance: this.parseMoneyAmount(balanceText),
        description: 'Extracted from case financial information'
      };
    }
    
    return result;
  }
  
  private parseMoneyAmount(text: string): number | undefined {
    if (!text) return undefined;
    // Remove currency symbols and parse
    const cleaned = text.replace(/[$,]/g, '').trim();
    const amount = parseFloat(cleaned);
    return isNaN(amount) ? undefined : amount;
  }
}

export default HtmlParserService;