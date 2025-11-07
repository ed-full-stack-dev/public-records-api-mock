import { Logger } from 'winston';
import { createLogger } from './requestLogger';

export abstract class BaseMiddleware {
  protected logger: Logger;
  
  constructor(contextName: string) {
    this.logger = createLogger(contextName);
  }
  
  protected logError(message: string, error?: any) {
    this.logger.error(`${message}${error ? ': ' + JSON.stringify(error) : ''}`);
  }
  
  protected logInfo(message: string) {
    this.logger.info(message);
  }
  
  protected logDebug(message: string) {
    this.logger.debug(message);
  }
}