import nextJest from 'next/jest.js'

const createJestConfig = nextJest({
  // Path ke aplikasi Next.js Anda
  dir: './',
})

const config = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
}

export default createJestConfig(config)