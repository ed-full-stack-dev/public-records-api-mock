// src/middleware/validation.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { validate, ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { BaseMiddleware } from './base.middleware';

class ValidationMiddleware extends BaseMiddleware {
  constructor() {
    super('ValidationMiddleware');
  }
  
  public validate<T extends object>(
    dtoClass: new () => T,
    skipMissingProperties = false
  ) {
    return async (req: Request, res: Response, next: NextFunction) => {
      const dtoInstance = plainToInstance(dtoClass, req.body);
      
      const errors: ValidationError[] = await validate(dtoInstance, {
        skipMissingProperties,
        whitelist: true,
        forbidNonWhitelisted: true,
      });
      
      if (errors.length > 0) {
        const errorMessages = errors.map(error => ({
          property: error.property,
          constraints: error.constraints,
          value: error.value,
        }));
        
        this.logError('Validation failed', errorMessages);
        
        res.status(400).json({
          error: 'Validation failed',
          details: errorMessages,
        });
        return;
      }
      
      req.body = dtoInstance;
      next();
    };
  }
}

// Export singleton instance
export const validationMiddleware = new ValidationMiddleware();