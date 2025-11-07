// src/controllers/search.ts
import { Request, Response, Router } from "express";
import Controller from "../types/controller";
import { SearchRequest, SearchResponse } from "../types/search";
import MockDataService from "../services/mockDataService";

class SearchController implements Controller {
  public path = "/api";
  public router = Router();
  private mockDataService = new MockDataService();
  
  constructor() {
    this.initializeRoutes();
  }
  
  private initializeRoutes(): void {
    this.router.post("/search", this.search);
  }
  
  private search = async (req: Request, res: Response): Promise<void> => {
    const { firstName, lastName } = req.body as SearchRequest;
    
    // Basic validation
    if (!firstName || !lastName) {
      res.status(400).json({ 
        error: "firstName and lastName are required" 
      });
      return;
    }
    
    const response = this.mockDataService.searchByName(firstName, lastName)
    
    res.json(response);
  };
}

export default SearchController;