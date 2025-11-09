/**
 * Unit Tests for Validation Middleware
 */
import { Request, Response, NextFunction } from 'express';
import { validationMiddleware } from '../../../src/middleware/validation.middleware';
import SearchRequestDTO from '../../../src/dto/search_request.dto';

describe('Validation Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      body: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  describe('validate', () => {
    it('should pass valid SearchRequestDTO', async () => {
      mockRequest.body = {
        firstName: 'John',
        lastName: 'Smith'
      };

      const middleware = validationMiddleware.validate(SearchRequestDTO);
      await middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    it('should reject missing firstName', async () => {
      mockRequest.body = {
        lastName: 'Smith'
      };

      const middleware = validationMiddleware.validate(SearchRequestDTO);
      await middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Validation failed',
        details: expect.arrayContaining([
          expect.objectContaining({
            property: 'firstName',
            constraints: expect.objectContaining({
              isString: expect.any(String),
            }),
          }),
        ]),
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject firstName too short', async () => {
      mockRequest.body = {
        firstName: 'J',
        lastName: 'Smith'
      };

      const middleware = validationMiddleware.validate(SearchRequestDTO);
      await middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Validation failed',
        details: expect.arrayContaining([
          expect.objectContaining({
            property: 'firstName',
            constraints: expect.objectContaining({
              isLength: expect.stringContaining('firstName must be longer than or equal to 2'),
            }),
            value: 'J',
          }),
        ]),
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should reject extra properties', async () => {
      mockRequest.body = {
        firstName: 'John',
        lastName: 'Smith',
        extraField: 'should be rejected'
      };

      const middleware = validationMiddleware.validate(SearchRequestDTO);
      await middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Validation failed',
        details: expect.arrayContaining([
          expect.objectContaining({
            property: 'extraField',
            constraints: expect.objectContaining({
              whitelistValidation: expect.stringContaining('property extraField should not exist'),
            }),
            value: 'should be rejected',
          }),
        ]),
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});

