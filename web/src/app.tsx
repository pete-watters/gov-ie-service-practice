import {
  Alert,
  Button,
  Container,
  Footer,
  FormField,
  FormFieldError,
  FormFieldHint,
  FormFieldLabel,
  Header,
  Heading,
  InputText,
  Paragraph,
  PhaseBanner,
  ProgressStepper,
  SelectItem,
  Select,
  StepItem,
} from '@ogcio/design-system-react';
import { useEffect, type ChangeEvent, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fieldChanged,
  LAST_STEP,
  loadSchools,
  nextStep,
  previousStep,
  submitApplication,
  type AppDispatch,
  type RootState,
} from './store';
import type { ApplicationFields } from './validation';

const STEP_LABELS = ['Your details', 'Child and school', 'Check and submit'];

interface TextFieldProps {
  field: keyof ApplicationFields;
  label: string;
  hint?: string;
  type?: 'text' | 'email';
}

function TextField({ field, label, hint, type = 'text' }: TextFieldProps) {
  const dispatch = useDispatch<AppDispatch>();
  const value = useSelector((state: RootState) => state.form.fields[field]);
  const error = useSelector((state: RootState) => state.form.errors[field]);

  return (
    <FormField>
      <FormFieldLabel htmlFor={field} text={label} />
      {hint ? <FormFieldHint text={hint} /> : null}
      {error ? <FormFieldError text={error} /> : null}
      <InputText
        id={field}
        name={field}
        type={type}
        value={value}
        aria-invalid={error ? true : undefined}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          dispatch(fieldChanged({ field, value: event.target.value }))
        }
      />
    </FormField>
  );
}

function SchoolField() {
  const dispatch = useDispatch<AppDispatch>();
  const schools = useSelector((state: RootState) => state.form.schools);
  const value = useSelector((state: RootState) => state.form.fields.schoolId);
  const error = useSelector((state: RootState) => state.form.errors.schoolId);

  return (
    <FormField>
      <FormFieldLabel htmlFor="schoolId" text="School" />
      {error ? <FormFieldError text={error} /> : null}
      <Select
        id="schoolId"
        name="schoolId"
        value={value}
        onChange={(event: ChangeEvent<HTMLSelectElement>) =>
          dispatch(fieldChanged({ field: 'schoolId', value: event.target.value }))
        }
      >
        <SelectItem value="">Select a school</SelectItem>
        {schools.map((school) => (
          <SelectItem key={school.id} value={school.id}>
            {school.name}, {school.county}
          </SelectItem>
        ))}
      </Select>
    </FormField>
  );
}

function Summary() {
  const fields = useSelector((state: RootState) => state.form.fields);
  const schools = useSelector((state: RootState) => state.form.schools);
  const school = schools.find((item) => item.id === fields.schoolId);

  return (
    <dl>
      <dt>Your name</dt>
      <dd>{fields.parentName}</dd>
      <dt>Email</dt>
      <dd>{fields.email}</dd>
      <dt>Child's name</dt>
      <dd>{fields.childName}</dd>
      <dt>School</dt>
      <dd>{school ? school.name : fields.schoolId}</dd>
    </dl>
  );
}

export function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { step, fields, submitStatus, submitError, submitted } = useSelector(
    (state: RootState) => state.form,
  );

  useEffect(() => {
    void dispatch(loadSchools());
  }, [dispatch]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < LAST_STEP) {
      dispatch(nextStep());
      return;
    }
    void dispatch(submitApplication(fields));
  }

  return (
    <>
      <Header title="School transport" />
      <Container>
        <main>
          <PhaseBanner level="Beta">This is a practice service. It is not a real government service.</PhaseBanner>
          <Heading as="h1">Apply for a school transport place</Heading>

          {submitted ? (
            <Alert variant="success" title="Application submitted">
              Your reference number is {submitted.id}. Status: {submitted.status.toLowerCase()}.
            </Alert>
          ) : (
            <>
              <ProgressStepper currentStepIndex={step}>
                {STEP_LABELS.map((label) => (
                  <StepItem key={label} label={label} />
                ))}
              </ProgressStepper>

              {submitError ? (
                <Alert variant="danger" title="There is a problem">
                  {submitError}
                </Alert>
              ) : null}

              <form noValidate onSubmit={handleSubmit}>
                <Heading as="h2">{STEP_LABELS[step]}</Heading>

                {step === 0 ? (
                  <>
                    <TextField field="parentName" label="Your full name" />
                    <TextField
                      field="email"
                      label="Email address"
                      hint="We will send your decision to this address"
                      type="email"
                    />
                  </>
                ) : null}

                {step === 1 ? (
                  <>
                    <TextField field="childName" label="Child's full name" />
                    <SchoolField />
                  </>
                ) : null}

                {step === LAST_STEP ? (
                  <>
                    <Paragraph>Check your answers before you submit.</Paragraph>
                    <Summary />
                  </>
                ) : null}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  {step > 0 ? (
                    <Button type="button" variant="secondary" onClick={() => dispatch(previousStep())}>
                      Back
                    </Button>
                  ) : null}
                  <Button type="submit" disabled={submitStatus === 'submitting'}>
                    {step === LAST_STEP ? 'Submit application' : 'Continue'}
                  </Button>
                </div>
              </form>
            </>
          )}
        </main>
      </Container>
      <Footer />
    </>
  );
}
