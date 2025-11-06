# public-records-api-mock
Express/TypeScript court-search API featuring modular fetcher + Cheerio parser, Docker setup, and ethical access controls.

Overall Diagram to follow (idea)

        ┌───────────────────────────────────────────────┐
        │                 Client Request                │
        │  POST /api/search { firstName, lastName }     │
        └───────────────────────────────────────────────┘
                               │
                               ▼
              ┌────────────────────────────────┐
              │        API Server Layer         │
              │ (Express route /api/search)     │
              └────────────────────────────────┘
                               │
                               ▼
        ┌──────────────────────────────────────────────────┐
        │                Search Service                    │
        │ Decides which mode to use (mock or live)          │
        └──────────────────────────────────────────────────┘
                 │                               │
                 ▼                               ▼
       ┌──────────────────────┐        ┌──────────────────────────┐
       │      MOCK MODE       │        │       LIVE MODE          │
       │  (Default / Legal)   │        │  (Only if allowed)       │
       └──────────────────────┘        └──────────────────────────┘
                 │                               │
  ┌──────────────┼───────────────────────────────┼──────────────┐
  │              │                               │              │
  ▼              ▼                               ▼              ▼
 Read local   Parse HTML with               Try to fetch `portal.scscourt.org`
 fixture      Cheerio → structured JSON     │
 from `/fixtures/...`                       │
 (safe copy)                                │
                                            ▼
                                   403 / CAPTCHA / Blocked ?
                                            │
                 ┌──────────────────────────┴──────────────────────────┐
                 │ YES → Immediately fall back to MOCK MODE (safe)     │
                 │ NO  → Parse HTML and return structured JSON          │
                 └──────────────────────────────────────────────────────┘

                               ▼
             ┌──────────────────────────────────────┐
             │      JSON Response (API output)       │
             └──────────────────────────────────────┘


## Info