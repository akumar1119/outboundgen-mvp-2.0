// Simple API test
import apiCall from '../utils/api.js';

// Mock the API module
jest.mock('../utils/api.js', () =>
  jest.fn().mockImplementation(() => Promise.resolve('Mock AI response'))
);

test('API call returns mocked response', async () => {
  const result = await apiCall('test-model', 'test prompt');
  expect(result).toBe('Mock AI response');
});