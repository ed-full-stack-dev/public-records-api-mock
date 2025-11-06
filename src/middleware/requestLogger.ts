import morgan from "morgan";
import winston from 'winston';

const _logger = winston.createLogger({
    level: "http",
    format: winston.format.combine(
      winston.format.timestamp(),      
      winston.format.colorize(),    
      winston.format.printf(({ timestamp, level, message }) =>
        `[${timestamp}] ${level}: ${message}`
      )
    ),
    transports: [new winston.transports.Console()],
  });

const logger = morgan('tiny',{
    stream: {
        write: (message) => _logger.http(message.trim())
    }
})

export default logger;