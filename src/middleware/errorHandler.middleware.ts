import { Request, Response, NextFunction } from 'express';
import { createLogger } from './requestLogger';

export interface HttpException extends Error {
  status?: number;
  message: string;
}

const logger = createLogger('ErrorHandler');

export const errorHandler = (
  error: HttpException,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const status = error.status || 500;
  const message = error.message || 'Internal Server Error';
  
  logger.error(`${status} - ${message} - ${req.method} ${req.path}`);
  
  if (status === 500 && error.stack) {
    logger.error(`Stack trace: ${error.stack}`);
  }
  
  res.status(status).json({
    status,
    message,
    path: req.path,
    timestamp: new Date().toISOString()
  });
};

// 404 handler for unknown routes
export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  logger.warn(`404 - Route not found - ${req.method} ${req.path}`);
  
  res.status(404).json({
    status: 404,
    message: 'Route not found',
    path: req.path,
    timestamp: new Date().toISOString()
  });
};