export interface SearchRequest {
  firstName: string;
  lastName: string;
}

export interface Party {
  name: string;
  role: string; // Plaintiff | Defendant |  Attorney | Witness
  details?: string; // Additional info
}

export interface Hearing {
  dateTime: string; // ISO format date-time
  type: string; //  Arraignment | Trial | Hearing
  department?: string; // Court department
  judge?: string; // Judge name
  result?: string; // Outcome of the hearing
}

export interface Financial {
  fines?: number;
  fees?: number;
  balance?: number;
  description?: string; // Description of financial details
}

export interface SourceMetadata {
  url: string; // URL where the data was scraped from
  scrapedAt: string; // ISO timestamp of when data was scraped
  htmlSnapshot?: string; //  aw HTML or link to archived version
}


export interface CourtCase {
  caseNumber: string;
  caseType: string;
  filingDate: string;
  status: string;
  courtLocation: string; // will default Santa Clara County Superior Court
  parties: Party[];
  hearings: Hearing[];
  financials?: Financial; // Optional current mock data has no financial info.
  source: SourceMetadata;
}

export interface SearchResponse {
  query: SearchRequest;
  mode: "mock" | "live";
  results: CourtCase[];
  timestamp: string;
}
