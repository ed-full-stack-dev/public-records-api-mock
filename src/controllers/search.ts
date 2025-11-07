import { Request, Response, Router } from "express";
import Controller from "../types/controller";
import { SearchResponse } from "../types/search";
import MockDataService from "../services/mockDataService";
import { validationMiddleware } from "../middleware/validation.middleware";  // Fix: was "alidationMiddleware"
import SearchRequestDTO from "../dto/search_request.dto";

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
    
    const results = this.mockDataService.searchByName(firstName, lastName);
    
    const response: SearchResponse = {
      query: { firstName, lastName },
      mode: 'mock',
      results,
      timestamp: new Date().toISOString()
    };
    
    res.json(response);
  };
}

export default SearchController;