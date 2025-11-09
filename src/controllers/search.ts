import { Request, Response, Router } from "express";
import Controller from "../types/controller";
import CourtSearchService from "../services/courtSearchService";
import { validationMiddleware } from "../middleware/validation.middleware";
import { SearchResponseDTO } from "../dto/search_response.dto";
import { transformToDTO } from "../utils/transformResponse";
import SearchRequestDTO from "../dto/search_request.dto";
import { MODE } from '../config/env';
import { createLogger } from "../middleware/requestLogger";
import { searchLimiter } from "../middleware/security.middleware";

class SearchController implements Controller {
  public path = "/api";
  public router = Router();
  private courtSearchService = new CourtSearchService();
  private logger = createLogger('SearchController');
  
  constructor() {
    this.initializeRoutes();
  }
  
  private initializeRoutes(): void {
    this.router.post(
      "/search", 
      searchLimiter,
      validationMiddleware.validate(SearchRequestDTO),
      this.search
    );
  }
  
  private search = async (req: Request, res: Response): Promise<void> => {
    const { firstName, lastName } = req.body as SearchRequestDTO;
    
    this.logger.info(`Search request received: ${firstName} ${lastName}`);
    
    try {
      // Use unified court search service (handles mock/live routing)
      const results = await this.courtSearchService.searchByName(firstName, lastName);
      
      if (results.length === 0) {
        this.logger.warn(`No results found for: ${firstName} ${lastName}`);
        res.status(404).json({
          query: { firstName, lastName },
          mode: MODE,
          results: [],
          timestamp: new Date().toISOString(),
          message: 'No cases found matching the search criteria'
        });
        return;
      }
      
      this.logger.info(`Search successful: ${results.length} case(s) found for ${firstName} ${lastName}`);
      
      const responseData = {
        query: { firstName, lastName },
        mode: MODE,
        results,
        timestamp: new Date().toISOString()
      };
      
      // Transform to DTO (ensures consistent structure and excludes unwanted fields)
      const response = transformToDTO(SearchResponseDTO, responseData);
      
      res.json(response);
    } catch (error) {
      // Log the error and let error handler middleware deal with it
      this.logger.error(`Search failed for ${firstName} ${lastName}: ${error}`);
      throw error;
    }
  };
}

export default SearchController;