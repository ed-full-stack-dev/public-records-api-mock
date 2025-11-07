// src/types/search.ts
export interface SearchRequest {
  firstName: string;
  lastName: string;
}

export interface CourtCase {
  caseNumber: string;
  caseType: string;
  filingDate: string;
  status: string;
  plaintiff?: string;
  defendant?: string;
}

export interface SearchResponse {
  query: SearchRequest;
  mode: 'mock' | 'live';
  results: CourtCase[];
  timestamp: string;
}