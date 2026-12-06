import path from 'path';
import dotenv from 'dotenv';

// Load local .env file when present (in CI, variables come directly from workflow secrets/env)
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}". ` +
        `Copy ".env.example" to ".env" and fill in the SauceDemo demo credentials before running tests.`
    );
  }
  return value;
}

export const ENV = {
  BASE_URL: process.env.BASE_URL?.trim() || 'https://www.saucedemo.com',
  STANDARD_USER: requireEnv('SAUCEDEMO_STANDARD_USER'),
  LOCKED_OUT_USER: requireEnv('SAUCEDEMO_LOCKED_USER'),
  PASSWORD: requireEnv('SAUCEDEMO_PASSWORD'),
} as const;
