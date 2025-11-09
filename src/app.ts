import express from "express";
import { ALLOWED_ORIGINS, REQUEST_SIZE_LIMIT } from "./config/env";
import cors from "cors";
import Controller from "./types/controller";
import httpLogger, { createLogger } from "./middleware/requestLogger";
import {
  notFoundHandler,
  errorHandler,
} from "./middleware/errorHandler.middleware";
import {
  helmetConfig,
  apiLimiter,
  requestSizeLimiter,
  sanitizeInput,
  hppProtection,
  logSecurityHeaders,
  validateContentType,
  noSqlInjectionProtection,
} from "./middleware/security.middleware";

class App {
  private logger = createLogger('App');
  public app: express.Application;
  public port: number;
  
  constructor(port: number, controllers: Controller[]) {
    this.app = express();
    this.port = port;
    this.init(controllers);
  }
  
  private init(controllers: Controller[]) {
    try {
      this.initializeSecurity();
      this.initializeMiddleWare();
      this.initializeCORS();
      this.initializeControllers(controllers);
      this.initializeErrorHandlers();
    } catch (error) {
      this.logger.error("Error during initialization", error);
      process.exit(1);
    }
  }
  
  /**
   * Initialize security middleware
   * Order matters - security should be applied first
   */
  private initializeSecurity() {
    // 1. Helmet - Must be first for security headers
    this.app.use(helmetConfig);
    
    // 2. Request size limiting (before body parsing)
    this.app.use(requestSizeLimiter);
    
    // 3. Content type validation
    this.app.use(validateContentType);
    
    // 4. Security logging (development)
    this.app.use(logSecurityHeaders);
    
    this.logger.info('✓ Security middleware initialized');
  }
  
  private initializeErrorHandlers() {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
  }
  
  private initializeControllers(controllers: Controller[]) {
    controllers.forEach((controller) => {
      this.app.use(controller.path, controller.router);
    });
  }
  
  private initializeMiddleWare() {
    // HTTP request logging
    this.app.use(httpLogger);
    
    // Body parsing with size limits
    this.app.use(express.json({ limit: REQUEST_SIZE_LIMIT }));
    this.app.use(express.urlencoded({ extended: true, limit: REQUEST_SIZE_LIMIT }));
    
    // Data sanitization (after body parsing, before validation)
    this.app.use(noSqlInjectionProtection);
    this.app.use(hppProtection(['firstName', 'lastName']));
    this.app.use(sanitizeInput);
    
    // Rate limiting (apply to all API routes)
    this.app.use('/api/', apiLimiter);
  }
  
  private initializeCORS() {
    const corsOptions = {
      origin: (
        origin: string | undefined,
        callback: (err: Error | null, allow?: boolean) => void
      ) => {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        // or if ALLOWED_ORIGINS is empty (development mode)
        if (!origin || ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin)) {
          callback(null, true);
        } else {
          this.logger.warn(`CORS blocked request from origin: ${origin}`);
          callback(new Error('Not allowed by CORS'));
        }
      },
      methods: ["GET", "POST", "PATCH", "DELETE"],
      credentials: true,
      optionsSuccessStatus: 200,
    };
    this.app.use(cors(corsOptions));
  }
  
  public listen(): void {
    this.app.listen(this.port, () => {
      this.logger.info(`🚀 API listening on port ${this.port}`);
      this.logger.info('🛡️  Security: Helmet, Rate Limiting, Input Sanitization, HPP Protection');
    });
  }
}

export default App;