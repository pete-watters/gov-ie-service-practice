import { describe, expect, it } from 'vitest';
import { fieldChanged, formReducer, initialState, nextStep, previousStep } from './store';

describe('form reducer', () => {
  it('stays on the step and records errors when fields are missing', () => {
    const state = formReducer(initialState, nextStep());
    expect(state.step).toBe(0);
    expect(state.errors.parentName).toBeDefined();
  });

  it('moves to the next step once the step is valid', () => {
    let state = formReducer(initialState, fieldChanged({ field: 'parentName', value: 'Aoife Byrne' }));
    state = formReducer(state, fieldChanged({ field: 'email', value: 'aoife@example.ie' }));
    state = formReducer(state, nextStep());
    expect(state.step).toBe(1);
  });

  it('clears a field error when the field changes', () => {
    let state = formReducer(initialState, nextStep());
    state = formReducer(state, fieldChanged({ field: 'parentName', value: 'A' }));
    expect(state.errors.parentName).toBeUndefined();
  });

  it('never goes before the first step', () => {
    expect(formReducer(initialState, previousStep()).step).toBe(0);
  });
});
