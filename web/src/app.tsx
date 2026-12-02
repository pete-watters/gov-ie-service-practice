import Autocomplete from '@mui/material/Autocomplete';
import MuiTextField from '@mui/material/TextField';
import {
  Alert,
  Button,
  Container,
  FormField,
  FormFieldError,
  FormFieldHint,
  FormFieldLabel,
  Heading,
  InputText,
  Paragraph,
  PhaseBanner,
  ProgressStepper,
  StepItem,
} from '@ogcio/design-system-react';
import { Footer, FooterSection, Header, HeaderSection, HeaderTitle } from '@ogcio/design-system-react/next';
import { useEffect, type ChangeEvent, type FormEvent } from 'react';
import type { School } from './api';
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
      <FormFieldHint text="Start typing the school's name or county." />
      {error ? <FormFieldError text={error} /> : null}
      {/* MUI Autocomplete: searching beats scrolling a long list of schools. */}
      <Autocomplete<School>
        id="schoolId"
        options={schools}
        value={schools.find((school) => school.id === value) ?? null}
        getOptionLabel={(school) => `${school.name}, ${school.county}`}
        isOptionEqualToValue={(option, selected) => option.id === selected.id}
        onChange={(_event, school) => dispatch(fieldChanged({ field: 'schoolId', value: school?.id ?? '' }))}
        renderInput={(params) => (
          <MuiTextField
            {...params}
            name="schoolId"
            error={Boolean(error)}
            slotProps={{
              ...params.slotProps,
              htmlInput: { ...params.slotProps.htmlInput, 'aria-invalid': error ? true : undefined },
            }}
          />
        )}
        sx={{ maxWidth: '32rem' }}
      />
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
      <Header>
        <HeaderSection>
          <HeaderTitle>
            <span className="cteic-wordmark">
              Transport demo <span>by Cteic</span>
            </span>
          </HeaderTitle>
        </HeaderSection>
      </Header>
      <div className="cteic-brand-bar" />
      <Container>
        <main>
          <PhaseBanner level="Alpha">
            This is a demo built by Cteic to show the design system. It is not a government service. Do not enter real
            details: anything you submit is deleted when the demo restarts.
          </PhaseBanner>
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
                      hint="Use a made-up address, such as test@example.ie. This demo sends no email."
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
      <Footer>
        <FooterSection>
          <p className="cteic-footer">A demo by Cteic. Not affiliated with any government department.</p>
        </FooterSection>
      </Footer>
    </>
  );
}
