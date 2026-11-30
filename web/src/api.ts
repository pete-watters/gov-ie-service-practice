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

export async function fetchSchools(): Promise<School[]> {
  const response = await fetch('/api/schools');
  if (!response.ok) {
    throw new Error('Could not load schools');
  }
  const body: unknown = await response.json();
  if (!Array.isArray(body) || !body.every(isSchool)) {
    throw new Error('Unexpected schools response');
  }
  return body;
}

export async function postApplication(fields: ApplicationFields): Promise<SubmittedApplication> {
  const response = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  });
  if (!response.ok) {
    throw new Error('Your application could not be submitted. Try again later.');
  }
  const body: unknown = await response.json();
  if (!isSubmittedApplication(body)) {
    throw new Error('Unexpected application response');
  }
  return body;
}
