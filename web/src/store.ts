import { configureStore, createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { fetchSchools, postApplication, type School, type SubmittedApplication } from './api';
import { validateStep, type ApplicationFields, type FieldErrors } from './validation';

export const LAST_STEP = 2;

type SubmitStatus = 'idle' | 'submitting' | 'submitted' | 'failed';
type LoadStatus = 'idle' | 'loading' | 'failed';

export interface FormState {
  step: number;
  fields: ApplicationFields;
  errors: FieldErrors;
  schools: School[];
  submitStatus: SubmitStatus;
  submitError: string | null;
  submitted: SubmittedApplication | null;
  schoolsStatus: LoadStatus;
  /** True while a sleeping service is starting up. */
  waking: boolean;
  /** True once the parent has changed step, so a newly shown step takes focus. */
  navigated: boolean;
  /** Read out by screen readers through a polite live region. */
  announcement: string;
}

export const initialState: FormState = {
  step: 0,
  fields: { parentName: '', email: '', childName: '', schoolId: '' },
  errors: {},
  schools: [],
  submitStatus: 'idle',
  submitError: null,
  submitted: null,
  schoolsStatus: 'idle',
  waking: false,
  navigated: false,
  announcement: '',
};

export const loadSchools = createAsyncThunk<School[]>('form/loadSchools', (_arg, { dispatch }) =>
  fetchSchools({ onRetry: () => dispatch(serviceWaking()) }),
);

export const submitApplication = createAsyncThunk(
  'form/submit',
  (fields: ApplicationFields, { dispatch }) =>
    postApplication(fields, { onRetry: () => dispatch(serviceWaking()) }),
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
        state.navigated = true;
      }
    },
    previousStep(state) {
      state.errors = {};
      state.step = Math.max(0, state.step - 1);
      state.navigated = true;
    },
    serviceWaking(state) {
      if (!state.waking) {
        state.waking = true;
        state.announcement = 'Starting the service. This takes a few seconds.';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSchools.pending, (state) => {
        state.schoolsStatus = 'loading';
      })
      .addCase(loadSchools.fulfilled, (state, action) => {
        state.schools = action.payload;
        state.schoolsStatus = 'idle';
        state.waking = false;
      })
      .addCase(loadSchools.rejected, (state) => {
        state.schoolsStatus = 'failed';
        state.waking = false;
      })
      .addCase(submitApplication.pending, (state) => {
        state.submitStatus = 'submitting';
        state.submitError = null;
        state.announcement = 'Submitting your application.';
      })
      .addCase(submitApplication.fulfilled, (state, action) => {
        state.submitStatus = 'submitted';
        state.submitted = action.payload;
        state.waking = false;
        state.announcement = `Application submitted. Your reference number is ${action.payload.id}.`;
      })
      .addCase(submitApplication.rejected, (state, action) => {
        state.submitStatus = 'failed';
        state.submitError = action.error.message ?? 'Something went wrong';
        state.waking = false;
      });
  },
});

export const { fieldChanged, nextStep, previousStep, serviceWaking } = formSlice.actions;
export const formReducer = formSlice.reducer;

export const store = configureStore({ reducer: { form: formReducer } });

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
