import { CourtCase } from '../types/search';
import MockDataService from './mockDataService';
import LiveScraperService from './liveScraperService';
import { MODE } from '../config/env';
import { createLogger } from '../middleware/requestLogger';

/**
 * Court Search Service
 * 
 * Unified service that handles both mock and live search modes.
 * Automatically routes to the appropriate service based on MODE environment variable.
 * Provides graceful fallback from live to mock mode if live scraping fails.
 */
class CourtSearchService {
  private mockService: MockDataService;
  private liveService: LiveScraperService;
  private logger = createLogger('CourtSearchService');

  constructor() {
    this.mockService = new MockDataService();
    this.liveService = new LiveScraperService();
    
    this.logger.info(`Court Search Service initialized in ${MODE.toUpperCase()} mode`);
  }

  /**
   * Search for court cases by party name
   * 
   * @param firstName - Party's first name
   * @param lastName - Party's last name
   * @returns Array of court cases matching the search criteria
   */
  public async searchByName(
    firstName: string, 
    lastName: string
  ): Promise<CourtCase[]> {
    const searchKey = `${firstName} ${lastName}`;

    // Route based on configured mode
    if (MODE === 'live') {
      return this.searchLive(firstName, lastName, searchKey);
    }
    
    return this.searchMock(firstName, lastName, searchKey);
  }

  /**
   * Search using live scraping service with fallback to mock
   */
  private async searchLive(
    firstName: string,
    lastName: string,
    searchKey: string
  ): Promise<CourtCase[]> {
    this.logger.info(`Attempting live search for: ${searchKey}`);
    
    try {
      const results = await this.liveService.searchByName(firstName, lastName);
      this.logger.info(`Live search successful: ${results.length} case(s) found`);
      return results;
    } catch (error) {
      // Live mode failed - fall back to mock mode
      this.logger.warn(
        `Live mode failed for "${searchKey}": ${error instanceof Error ? error.message : 'Unknown error'}. ` +
        'Falling back to mock mode.'
      );
      
      return this.searchMock(firstName, lastName, searchKey);
    }
  }

  /**
   * Search using mock data service (HTML fixtures)
   */
  private searchMock(
    firstName: string,
    lastName: string,
    searchKey: string
  ): CourtCase[] {
    this.logger.info(`Using mock search for: ${searchKey}`);
    const results = this.mockService.searchByName(firstName, lastName);
    this.logger.info(`Mock search returned: ${results.length} case(s)`);
    return results;
  }

  /**
   * Get the current operational mode
   */
  public getMode(): 'mock' | 'live' {
    return MODE;
  }
}

export default CourtSearchService;

