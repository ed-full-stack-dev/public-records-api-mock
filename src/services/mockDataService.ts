import { CourtCase } from '../types/search';
import HtmlParserService from './htmlParserService';
import * as fs from 'fs';
import * as path from 'path';

class MockDataService {
  private htmlParser: HtmlParserService;
  private fixturesCache: Map<string, CourtCase[]>;

  constructor() {
    this.htmlParser = new HtmlParserService();
    this.fixturesCache = new Map();
  }

  public searchByName(firstName: string, lastName: string): CourtCase[] {
    // Create a normalized key from the name
    const key = `${firstName.toLowerCase()}_${lastName.toLowerCase()}`;
    
    // Check cache first
    if (this.fixturesCache.has(key)) {
      return this.fixturesCache.get(key)!;
    }
    
    // Try to load fixture file for this name
    const fixturePath = path.join(
      __dirname, 
      '../../fixtures', 
      `search_${key}.html`
    );
    
    try {
      const html = fs.readFileSync(fixturePath, 'utf-8');
      const sourceUrl = `mock://fixtures/search_${key}.html`;
      const cases = this.htmlParser.parseSearchResults(html, sourceUrl);
      
      // Cache the results
      this.fixturesCache.set(key, cases);
      
      return cases;
    } catch (error) {
      console.log(`No fixture found for ${key}, returning empty results`);
      return [];
    }
  }
}

export default MockDataService;