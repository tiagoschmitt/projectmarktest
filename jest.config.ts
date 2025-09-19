module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@core/(.*)$': '<rootDir>/src/core/$1'
  },
  testPathIgnorePatterns: ['<rootDir>/dist/'],
};
  
