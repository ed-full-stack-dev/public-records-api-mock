/**
 * Jest Setup File
 * Runs before all tests
 */
import 'reflect-metadata';

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.MODE = 'mock';
process.env.LOG_LEVEL = 'error'; // Suppress logs during tests
process.env.PORT = '0'; // Use random port for tests

// Global test timeout
jest.setTimeout(10000);

