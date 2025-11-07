import { Request, Response, Router } from "express";
import Controller from "../types/controller";
import MockDataService from "../services/mockDataService";
import { validationMiddleware } from "../middleware/validation.middleware";
import { SearchResponseDTO } from "../dto/search_response.dto";
import { transformToDTO } from "../utils/transformResponse";
import SearchRequestDTO from "../dto/search_request.dto";
import { MODE } from '../config/env';
class SearchController implements Controller {
  public path = "/api";
  public router = Router();
  private mockDataService = new MockDataService();
  
  constructor() {
    this.initializeRoutes();
  }
  
  private initializeRoutes(): void {
    this.router.post(
      "/search", 
      validationMiddleware.validate(SearchRequestDTO),
      this.search
    );
  }
  
  private search = async (req: Request, res: Response): Promise<void> => {
    const { firstName, lastName } = req.body as SearchRequestDTO;
    
    // Get results from mock service
    const results = this.mockDataService.searchByName(firstName, lastName);
    if (results.length === 0) {
      res.status(404).json({
        query: { firstName, lastName },
        mode: MODE,
        results: [],
        timestamp: new Date().toISOString(),
        message: 'No cases found matching the search criteria'
      });
      return;
    }
    

    const responseData = {
      query: { firstName, lastName },
      mode: MODE,
      results,
      timestamp: new Date().toISOString()
    };
    
    // Transform to DTO (ensures consistent structure and excludes unwanted fields)
    const response = transformToDTO(SearchResponseDTO, responseData);
    
    res.json(response);
  };
}

export default SearchController;