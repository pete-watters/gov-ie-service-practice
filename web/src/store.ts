import { configureStore, createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { fetchSchools, postApplication, type School, type SubmittedApplication } from './api';
import { validateStep, type ApplicationFields, type FieldErrors } from './validation';

export const LAST_STEP = 2;

type SubmitStatus = 'idle' | 'submitting' | 'submitted' | 'failed';

export interface FormState {
  step: number;
  fields: ApplicationFields;
  errors: FieldErrors;
  schools: School[];
  submitStatus: SubmitStatus;
  submitError: string | null;
  submitted: SubmittedApplication | null;
}

export const initialState: FormState = {
  step: 0,
  fields: { parentName: '', email: '', childName: '', schoolId: '' },
  errors: {},
  schools: [],
  submitStatus: 'idle',
  submitError: null,
  submitted: null,
};

export const loadSchools = createAsyncThunk('form/loadSchools', fetchSchools);

export const submitApplication = createAsyncThunk('form/submit', (fields: ApplicationFields) =>
  postApplication(fields),
);

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    fieldChanged(state, action: PayloadAction<{ field: keyof ApplicationFields; value: string }>) {
      state.fields[action.payload.field] = action.payload.value;
      delete state.errors[action.payload.field];
    },
    nextStep(state) {
      const errors = validateStep(state.step, state.fields);
      state.errors = errors;
      if (Object.keys(errors).length === 0 && state.step < LAST_STEP) {
        state.step += 1;
      }
    },
    previousStep(state) {
      state.errors = {};
      state.step = Math.max(0, state.step - 1);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSchools.fulfilled, (state, action) => {
        state.schools = action.payload;
      })
      .addCase(submitApplication.pending, (state) => {
        state.submitStatus = 'submitting';
        state.submitError = null;
      })
      .addCase(submitApplication.fulfilled, (state, action) => {
        state.submitStatus = 'submitted';
        state.submitted = action.payload;
      })
      .addCase(submitApplication.rejected, (state, action) => {
        state.submitStatus = 'failed';
        state.submitError = action.error.message ?? 'Something went wrong';
      });
  },
});

export const { fieldChanged, nextStep, previousStep } = formSlice.actions;
export const formReducer = formSlice.reducer;

export const store = configureStore({ reducer: { form: formReducer } });

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
