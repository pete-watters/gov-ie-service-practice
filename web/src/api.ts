import type { ApplicationFields } from './validation';

export interface School {
  id: string;
  name: string;
  county: string;
}

export interface SubmittedApplication {
  id: number;
  status: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isSchool(value: unknown): value is School {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.county === 'string'
  );
}

export function isSubmittedApplication(value: unknown): value is SubmittedApplication {
  return isRecord(value) && typeof value.id === 'number' && typeof value.status === 'string';
}

const RETRY_STATUSES = new Set([502, 503, 504]);
const MAX_ATTEMPTS = 10;

/**
 * The hosted demo's services sleep when idle and return 503 while they start.
 * Retry those responses, and network failures, for about 20 seconds.
 */
export interface RetryOptions {
  /** Called before each retry, so the page can say the service is starting. */
  onRetry?: () => void;
  delayMs?: number;
}

export async function fetchWithRetry(
  input: string,
  init: RequestInit = {},
  { onRetry, delayMs = 2000 }: RetryOptions = {},
): Promise<Response> {
  for (let attempt = 1; ; attempt += 1) {
    const last = attempt === MAX_ATTEMPTS;
    try {
      const response = await fetch(input, init);
      if (!RETRY_STATUSES.has(response.status) || last) {
        return response;
      }
    } catch (error) {
      if (last) {
        throw error;
      }
    }
    onRetry?.();
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}

export async function fetchSchools(options?: RetryOptions): Promise<School[]> {
  const response = await fetchWithRetry('/api/schools', {}, options);
  if (!response.ok) {
    throw new Error('Could not load schools');
  }
  const body: unknown = await response.json();
  if (!Array.isArray(body) || !body.every(isSchool)) {
    throw new Error('Unexpected schools response');
  }
  return body;
}

export async function postApplication(
  fields: ApplicationFields,
  options?: RetryOptions,
): Promise<SubmittedApplication> {
  const response = await fetchWithRetry('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  }, options);
  if (!response.ok) {
    throw new Error('Your application could not be submitted. Try again later.');
  }
  const body: unknown = await response.json();
  if (!isSubmittedApplication(body)) {
    throw new Error('Unexpected application response');
  }
  return body;
}
