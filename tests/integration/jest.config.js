module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '../..',
  testMatch: ['<rootDir>/tests/integration/**/*.spec.ts'],
  transform: {
    '^.+\\.(t|j)s$': ['ts-jest', { tsconfig: '<rootDir>/tests/integration/tsconfig.json' }],
  },
  moduleDirectories: ['node_modules', '<rootDir>/apps/incident-service/node_modules'],
  moduleNameMapper: {
    '^@nexus/shared-types$': '<rootDir>/packages/shared-types/src/index.ts',
    '^@nexus/api-contracts$': '<rootDir>/packages/api-contracts/src/index.ts',
    '^@nexus/event-contracts$': '<rootDir>/packages/event-contracts/src/index.ts',
    '^@nexus/configuration$': '<rootDir>/packages/configuration/src/index.ts',
  },
  testEnvironment: 'node',
};
