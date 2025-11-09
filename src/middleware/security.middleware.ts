import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import { createLogger } from './requestLogger';
import { RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQUESTS, SEARCH_RATE_LIMIT_MAX_REQUESTS } from '../config/env';

const logger = createLogger('SecurityMiddleware');

/**
 * Security Middleware Configuration
 */

// 1. Helmet - Secure HTTP Headers
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      fontSrc: ["'self'", "https:", "data:"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      scriptSrcAttr: ["'none'"],
      styleSrc: ["'self'", "https:", "'unsafe-inline'"],
      upgradeInsecureRequests: [],
    },
  },
  // Additional security headers
  crossOriginEmbedderPolicy: false, // Set to true if you need stricter isolation
  crossOriginOpenerPolicy: { policy: "same-origin" },
  crossOriginResourcePolicy: { policy: "same-origin" },
  dnsPrefetchControl: { allow: false },
  frameguard: { action: "deny" },
  hidePoweredBy: true,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  ieNoOpen: true,
  noSniff: true,
  originAgentCluster: true,
  permittedCrossDomainPolicies: { permittedPolicies: "none" },
  referrerPolicy: { policy: "no-referrer" },
  xssFilter: true,
});

// 2. Rate Limiting - Prevent API Abuse
export const apiLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  limit: RATE_LIMIT_MAX_REQUESTS,
  message: {
    status: 429,
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: 'draft-7', // Use latest draft standard
  legacyHeaders: false,
  // Skip successful requests option
  skipSuccessfulRequests: false,
  // Skip failed requests option
  skipFailedRequests: false,
  // Custom handler
  handler: (req: Request, res: Response) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      status: 429,
      message: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes'
    });
  },
});

// Stricter rate limit for search endpoint
export const searchLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  limit: SEARCH_RATE_LIMIT_MAX_REQUESTS,
  message: {
    status: 429,
    message: 'Too many search requests, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  handler: (req: Request, res: Response) => {
    logger.warn(`Search rate limit exceeded for IP: ${req.ip} - Query: ${JSON.stringify(req.body)}`);
    res.status(429).json({
      status: 429,
      message: 'Too many search requests, please try again later.',
      retryAfter: '15 minutes'
    });
  },
});

// 3. Request Size Limiting (Built-in with express.json)
export const requestSizeLimiter = (req: Request, res: Response, next: NextFunction) => {
  const { REQUEST_SIZE_LIMIT } = require('../config/env');
  const maxSizeBytes = REQUEST_SIZE_LIMIT.toLowerCase().endsWith('mb') 
    ? parseInt(REQUEST_SIZE_LIMIT) * 1024 * 1024
    : parseInt(REQUEST_SIZE_LIMIT);
  
  if (req.headers['content-length']) {
    const contentLength = parseInt(req.headers['content-length'], 10);
    if (contentLength > maxSizeBytes) {
      logger.warn(`Request too large (${contentLength} bytes) from IP: ${req.ip}`);
      return res.status(413).json({
        status: 413,
        message: 'Request entity too large',
        maxSize: REQUEST_SIZE_LIMIT
      });
    }
  }
  
  next();
};

// 4. Input Sanitization - Custom implementation (better than deprecated xss-clean)
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction) => {
  if (req.body && typeof req.body === 'object') {
    sanitizeObject(req.body, req);
  }
  
  if (req.query && typeof req.query === 'object') {
    sanitizeObject(req.query as Record<string, any>, req);
  }
  
  if (req.params && typeof req.params === 'object') {
    sanitizeObject(req.params, req);
  }
  
  next();
};

// Helper function to sanitize objects recursively
function sanitizeObject(obj: Record<string, any>, req: Request, depth = 0): void {
  // Prevent deep recursion attacks
  if (depth > 10) {
    logger.warn(`Deep recursion detected in input from IP: ${req.ip}`);
    return;
  }
  
  Object.keys(obj).forEach(key => {
    const value = obj[key];
    
    if (typeof value === 'string') {
      // Trim whitespace
      obj[key] = value.trim();
      
      // Remove null bytes
      obj[key] = obj[key].replace(/\0/g, '');
      
      // Remove potentially dangerous characters for XSS
      // (Simple approach - class-validator provides deeper validation)
      obj[key] = obj[key]
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '');
      
      // Limit string length to prevent memory attacks
      if (obj[key].length > 1000) {
        logger.warn(`Truncated oversized input in ${key} from IP: ${req.ip}`);
        obj[key] = obj[key].substring(0, 1000);
      }
    } else if (typeof value === 'object' && value !== null) {
      // Recursively sanitize nested objects
      sanitizeObject(value, req, depth + 1);
    }
  });
}

// 5. HTTP Parameter Pollution Protection (Custom - replaces archived hpp)
export const hppProtection = (whitelist: string[] = ['firstName', 'lastName']) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    // Check query parameters
    if (req.query && typeof req.query === 'object') {
      Object.keys(req.query).forEach(key => {
        const value = req.query[key];
        
        // If parameter appears multiple times and is not whitelisted
        if (Array.isArray(value) && !whitelist.includes(key)) {
          // Take the last value (or first, depending on your preference)
          req.query[key] = value[value.length - 1];
          logger.warn(`HPP detected and fixed for parameter: ${key} from IP: ${req.ip}`);
        }
      });
    }
    
    // Check body parameters
    if (req.body && typeof req.body === 'object') {
      Object.keys(req.body).forEach(key => {
        const value = req.body[key];
        
        if (Array.isArray(value) && !whitelist.includes(key)) {
          req.body[key] = value[value.length - 1];
          logger.warn(`HPP detected in body for parameter: ${key} from IP: ${req.ip}`);
        }
      });
    }
    
    next();
  };
};

// 6. Security Headers Logger (for development/debugging)
export const logSecurityHeaders = (req: Request, res: Response, next: NextFunction) => {
  if (process.env.NODE_ENV === 'development' || process.env.LOG_LEVEL === 'debug') {
    res.on('finish', () => {
      logger.debug(`Request processed: ${req.method} ${req.path} - Status: ${res.statusCode}`);
    });
  }
  next();
};

// 7. Content Type Validation
export const validateContentType = (req: Request, res: Response, next: NextFunction) => {
  // Only validate for requests with body
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers['content-type'];
    
    if (!contentType || (!contentType.includes('application/json') && !contentType.includes('application/x-www-form-urlencoded'))) {
      logger.warn(`Invalid content-type: ${contentType} from IP: ${req.ip}`);
      return res.status(415).json({
        status: 415,
        message: 'Unsupported Media Type. Please use application/json'
      });
    }
  }
  
  next();
};

// 8. NoSQL Injection Protection (even without DB, good practice)
export const noSqlInjectionProtection = (req: Request, res: Response, next: NextFunction) => {
  const checkForInjection = (obj: any): boolean => {
    if (typeof obj === 'object' && obj !== null) {
      for (const key in obj) {
        // Check for MongoDB operators
        if (key.startsWith('$') || key.startsWith('_')) {
          logger.warn(`Potential NoSQL injection attempt detected from IP: ${req.ip}`);
          return true;
        }
        if (typeof obj[key] === 'object') {
          if (checkForInjection(obj[key])) {
            return true;
          }
        }
      }
    }
    return false;
  };
  
  if (req.body && checkForInjection(req.body)) {
    return res.status(400).json({
      status: 400,
      message: 'Invalid input detected'
    });
  }
  
  if (req.query && checkForInjection(req.query)) {
    return res.status(400).json({
      status: 400,
      message: 'Invalid query parameters'
    });
  }
  
  next();
};