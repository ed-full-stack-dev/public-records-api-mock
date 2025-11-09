/**
 * Unit Tests for Security Middleware
 */
import { Request, Response, NextFunction } from 'express';
import {
  sanitizeInput,
  noSqlInjectionProtection,
  hppProtection,
} from '../../../src/middleware/security.middleware';

describe('Security Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      body: {},
      query: {},
      params: {},
      ip: '127.0.0.1',
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  describe('noSqlInjectionProtection', () => {
    it('should block MongoDB operators in body', () => {
      mockRequest.body = {
        $gt: 100,
        firstName: 'John'
      };

      noSqlInjectionProtection(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        status: 400,
        message: 'Invalid input detected'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should block $gt operator', () => {
      mockRequest.body = {
        age: { $gt: 18 }
      };

      noSqlInjectionProtection(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        status: 400,
        message: 'Invalid input detected'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should allow normal input', () => {
      mockRequest.body = {
        firstName: 'John',
        lastName: 'Smith'
      };

      noSqlInjectionProtection(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });
  });

  describe('sanitizeInput', () => {
    it('should remove XSS script tags', () => {
      mockRequest.body = {
        firstName: '<script>alert("XSS")</script>John',
        lastName: 'Smith'
      };

      sanitizeInput(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.body.firstName).toBe('John');
      expect(mockRequest.body.lastName).toBe('Smith');
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should trim whitespace', () => {
      mockRequest.body = {
        firstName: '  John  ',
        lastName: '  Smith  '
      };

      sanitizeInput(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.body.firstName).toBe('John');
      expect(mockRequest.body.lastName).toBe('Smith');
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should truncate oversized strings', () => {
      const longString = 'a'.repeat(1500);
      mockRequest.body = {
        firstName: longString,
        lastName: 'Smith'
      };

      sanitizeInput(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockRequest.body.firstName.length).toBe(1000);
      expect(mockRequest.body.firstName).toBe('a'.repeat(1000));
      expect(mockRequest.body.lastName).toBe('Smith');
      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('hppProtection', () => {
    it('should handle duplicate query parameters', () => {
      mockRequest.query = {
        sort: ['asc', 'desc'],
        filter: ['active', 'inactive']
      };

      const middleware = hppProtection();
      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Should take the last value for non-whitelisted params
      expect(mockRequest.query.sort).toBe('desc');
      expect(mockRequest.query.filter).toBe('inactive');
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should allow whitelisted parameters', () => {
      mockRequest.body = {
        firstName: ['John', 'Jane'],
        lastName: ['Smith', 'Doe']
      };

      const middleware = hppProtection(['firstName', 'lastName']);
      middleware(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Whitelisted params should remain as arrays
      expect(Array.isArray(mockRequest.body.firstName)).toBe(true);
      expect(Array.isArray(mockRequest.body.lastName)).toBe(true);
      expect(mockRequest.body.firstName).toEqual(['John', 'Jane']);
      expect(mockRequest.body.lastName).toEqual(['Smith', 'Doe']);
      expect(mockNext).toHaveBeenCalledTimes(1);
    });
  });
});

