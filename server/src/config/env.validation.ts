
export interface EnvironmentVariables {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;

  DB_HOST: string;
  DB_PORT: number;
  DB_NAME: string;
  DB_USER: string;
  DB_PASS: string;

  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;


  DB_POOL_MAX: number;
  DB_IDLE_TIMEOUT: number;
  DB_CONNECTION_TIMEOUT: number;
}

function requiredString(value: unknown, name: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Environment variable ${name} is required`);
  }

  return value.trim();
}

function positiveInteger(
  value: unknown,
  name: string,
  defaultValue?: number,
): number {
  const parsed = value === undefined || value === ''
    ? defaultValue
    : Number(value);

  if (
    parsed === undefined ||
    !Number.isInteger(parsed) ||
    parsed <= 0
  ) {
    throw new Error(`${name} must be a positive integer`);
  }

  return parsed;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const nodeEnv = config.NODE_ENV ?? 'development';

  if (!['development', 'production', 'test'].includes(String(nodeEnv))) {
    throw new Error('NODE_ENV must be development, production or test');
  }

  return {
    NODE_ENV: nodeEnv as EnvironmentVariables['NODE_ENV'],
    PORT: positiveInteger(config.PORT, 'PORT', 3000),

    DB_HOST: requiredString(config.DB_HOST, 'DB_HOST'),
    DB_PORT: positiveInteger(config.DB_PORT, 'DB_PORT', 5432),
    DB_NAME: requiredString(config.DB_NAME, 'DB_NAME'),
    DB_USER: requiredString(config.DB_USER, 'DB_USER'),
    DB_PASS: requiredString(config.DB_PASS, 'DB_PASS'),
    JWT_SECRET: requiredString(config.JWT_SECRET, 'JWT_SECRET'),
    JWT_EXPIRES_IN: requiredString(
      config.JWT_EXPIRES_IN ?? '1d',
      'JWT_EXPIRES_IN',
    ),

    DB_POOL_MAX: positiveInteger(config.DB_POOL_MAX, 'DB_POOL_MAX', 20),
    DB_IDLE_TIMEOUT: positiveInteger(
      config.DB_IDLE_TIMEOUT,
      'DB_IDLE_TIMEOUT',
      30000,
    ),
    DB_CONNECTION_TIMEOUT: positiveInteger(
      config.DB_CONNECTION_TIMEOUT,
      'DB_CONNECTION_TIMEOUT',
      5000,
    ),
  };
}