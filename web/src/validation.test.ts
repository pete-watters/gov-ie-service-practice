import { describe, expect, it } from 'vitest';
import { validateStep } from './validation';

const empty = { parentName: '', email: '', childName: '', schoolId: '' };

describe('validateStep', () => {
  it('requires the parent name and email on the first step', () => {
    expect(validateStep(0, empty)).toEqual({
      parentName: 'Enter your full name',
      email: 'Enter your email address',
    });
  });

  it('rejects a badly formatted email', () => {
    const errors = validateStep(0, { ...empty, parentName: 'Aoife Byrne', email: 'aoife' });
    expect(errors.email).toMatch(/correct format/);
  });

  it('ignores fields that belong to other steps', () => {
    expect(validateStep(0, { ...empty, parentName: 'Aoife Byrne', email: 'aoife@example.ie' })).toEqual({});
  });
});
