// src/controllers/search.ts
import { Request, Response, Router } from "express";
import Controller from "../types/controller";
import { SearchRequest, SearchResponse } from "../types/search";

class SearchController implements Controller {
  public path = "/api";
  public router = Router();
  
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
    
    // Mock response for now
    const response: SearchResponse = {
      query: { firstName, lastName },
      mode: 'mock',
      results: [
        {
          caseNumber: "2024-CV-12345",
          caseType: "Civil",
          filingDate: "2024-01-15",
          status: "Active",
          plaintiff: "John Doe",
          defendant: `${firstName} ${lastName}`
        }
      ],
      timestamp: new Date().toISOString()
    };
    
    res.json(response);
  };
}

export default SearchController;