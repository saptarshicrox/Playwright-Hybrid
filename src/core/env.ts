import { environments, type EnvironmentName } from '../config/environments';

export interface RuntimeConfig {
  readonly environment: EnvironmentName;
  readonly baseUrl: string;
  readonly userId: string;
  readonly isCi: boolean;
}

function isEnvironmentName(value: string): value is EnvironmentName {
  return Object.hasOwn(environments, value);
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): RuntimeConfig {
  const name = source['TEST_ENV'] ?? 'qa';

  if (!isEnvironmentName(name)) {
    throw new Error(`Unknown TEST_ENV "${name}". Use dev, qa, or uat.`);
  }

  const settings = environments[name];
  const rawBaseUrl = source['BASE_URL'] ?? settings.baseUrl;
  let url: URL;

  try {
    url = new URL(rawBaseUrl);
  } catch {
    throw new Error(`BASE_URL is not a valid absolute URL: "${rawBaseUrl}"`);
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('BASE_URL must use http or https.');
  }

  return {
    environment: name,
    baseUrl: url.href.endsWith('/') ? url.href : `${url.href}/`,
    userId: source['TEST_USER_ID'] ?? settings.userId,
    isCi: Boolean(source['CI']),
  };
}