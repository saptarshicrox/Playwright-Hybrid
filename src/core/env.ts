export interface Env {
  readonly baseUrl: string;
  readonly isCi: boolean;
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const raw = source['BASE_URL'];
  if (!raw) {
    throw new Error('BASE_URL is required. Copy .env.example to .env and set it.');
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`BASE_URL is not a valid absolute URL: "${raw}"`);
  }

  // Normalise to a trailing slash so relative page.goto('inventory.html') resolves predictably
  const baseUrl = url.href.endsWith('/') ? url.href : `${url.href}/`;

  return { baseUrl, isCi: Boolean(source['CI']) };
}