// src/services/htmlParserService.ts
import * as cheerio from 'cheerio';
import { CourtCase } from '../types/search';

class HtmlParserService {
  
  public parseSearchResults(html: string): CourtCase[] {
    const $ = cheerio.load(html);
    const cases: CourtCase[] = [];
    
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
        const courtCase: CourtCase = {
          caseNumber,
          caseType,
          filingDate,
          status,
        };
        
        // Parse case style to extract plaintiff/defendant if possible
        // Format: "Plaintiff vs Defendant" or "THE PEOPLE... vs. Name"
        const styleParts = this.parseCaseStyle(caseStyle);
        if (styleParts.plaintiff) {
          courtCase.plaintiff = styleParts.plaintiff;
        }
        if (styleParts.defendant) {
          courtCase.defendant = styleParts.defendant;
        }
        
        cases.push(courtCase);
      }
    });
    
    return cases;
  }
  
  private parseCaseStyle(caseStyle: string): { plaintiff?: string; defendant?: string } {
    const result: { plaintiff?: string; defendant?: string } = {};
    
    // Handle "XXXXXXXX" (redacted/sealed cases)
    if (caseStyle === 'XXXXXXXX') { // perhaps contains or .length 
      result.plaintiff = 'SEALED';
      result.defendant = 'SEALED';
      return result;
    }
    
    // Try to split on " vs. " or " vs " or " v. " or " v "
    const vsPatterns = [' vs. ', ' vs ', ' v. ', ' v '];
    
    for (const pattern of vsPatterns) {
      if (caseStyle.includes(pattern)) {
        const [plaintiff, defendant] = caseStyle.split(pattern).map(s => s.trim());
        result.plaintiff = plaintiff;
        result.defendant = defendant;
        return result;
      }
    }
    
    // If no "vs" pattern, it might be a single-party case (will, trust, etc.)
    result.plaintiff = caseStyle;
    
    return result;
  }
}

export default HtmlParserService;