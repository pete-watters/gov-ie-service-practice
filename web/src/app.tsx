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
import { useEffect, useRef, useState, type ChangeEvent, type SyntheticEvent } from 'react';
import type { School } from './api';
import { Loader } from './loader';
import { NotFound, ServiceUnavailable } from './status-pages';
import { useFocusOnMount } from './use-focus-on-mount';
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

const FIELD_LABELS: Record<keyof ApplicationFields, string> = {
  parentName: 'Your full name',
  email: 'Email address',
  childName: "Child's full name",
  schoolId: 'School',
};

function Summary() {
  const fields = useSelector((state: RootState) => state.form.fields);
  const schools = useSelector((state: RootState) => state.form.schools);
  const school = schools.find((item) => item.id === fields.schoolId);

  return (
    <dl className="cteic-summary">
      <div>
        <dt>Your name</dt>
        <dd>{fields.parentName}</dd>
      </div>
      <div>
        <dt>Email</dt>
        <dd>{fields.email}</dd>
      </div>
      <div>
        <dt>Child's name</dt>
        <dd>{fields.childName}</dd>
      </div>
      <div>
        <dt>School</dt>
        <dd>{school ? `${school.name}, ${school.county}` : fields.schoolId}</dd>
      </div>
    </dl>
  );
}

interface StepHeadingProps {
  label: string;
  focusOnMount: boolean;
}

/** Each step's heading takes focus when the step opens, so screen readers announce the change. */
function StepHeading({ label, focusOnMount }: StepHeadingProps) {
  const heading = useFocusOnMount<HTMLHeadingElement>(focusOnMount);
  return (
    <h2 ref={heading} tabIndex={-1} className="cteic-step-heading">
      {label}
    </h2>
  );
}

interface ErrorSummaryProps {
  attempt: number;
}

function ErrorSummary({ attempt }: ErrorSummaryProps) {
  const errors = useSelector((state: RootState) => state.form.errors);
  const summary = useRef<HTMLDivElement>(null);
  const fields = Object.keys(FIELD_LABELS).filter(
    (field): field is keyof ApplicationFields => field in errors
  );

  useEffect(() => {
    if (attempt > 0) {
      summary.current?.focus();
    }
  }, [attempt]);

  if (fields.length === 0) {
    return null;
  }
  return (
    <div ref={summary} tabIndex={-1} className="cteic-error-summary">
      <Alert variant="danger" title="There is a problem">
        <ul>
          {fields.map((field) => (
            <li key={field}>
              <a href={`#${field}`}>{errors[field]}</a>
            </li>
          ))}
        </ul>
      </Alert>
    </div>
  );
}

interface ConfirmationProps {
  id: number;
  status: string;
}

function Confirmation({ id, status }: ConfirmationProps) {
  const heading = useFocusOnMount<HTMLHeadingElement>(true);
  useEffect(() => {
    document.title = 'Application submitted: Transport demo';
  }, []);
  return (
    <div className="cteic-confirmation cteic-reveal">
      <h2 ref={heading} tabIndex={-1} className="cteic-confirmation-heading">
        Application submitted
      </h2>
      <p className="cteic-confirmation-reference">
        Your reference number is <strong>{id}</strong>
      </p>
      <Paragraph>Status: {status.toLowerCase()}. In a real service, you would get an email next.</Paragraph>
    </div>
  );
}

function TransportService() {
  const dispatch = useDispatch<AppDispatch>();
  const { step, fields, submitStatus, submitError, submitted, schoolsStatus, schools, waking, navigated } =
    useSelector((state: RootState) => state.form);
  const [attempt, setAttempt] = useState(0);
  const unavailable = schoolsStatus === 'failed' && schools.length === 0;

  useEffect(() => {
    void dispatch(loadSchools());
  }, [dispatch]);

  useEffect(() => {
    if (!unavailable && !submitted) {
      document.title = `${STEP_LABELS[step] ?? 'Apply'}: Transport demo`;
    }
  }, [step, unavailable, submitted]);

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < LAST_STEP) {
      dispatch(nextStep());
      setAttempt((count) => count + 1);
      return;
    }
    void dispatch(submitApplication(fields));
  }

  if (unavailable) {
    return <ServiceUnavailable onRetry={() => void dispatch(loadSchools())} />;
  }

  return (
    <>
      <div className="cteic-intro cteic-reveal">
        <Heading as="h1" size="xl">
          Apply for a school transport place
        </Heading>
        <Paragraph size="lg">A three-step demo form built with the Government of Ireland Design System.</Paragraph>
      </div>

      {waking ? <Loader message="Starting the service. This takes a few seconds." /> : null}

      {submitted ? (
        <Confirmation id={submitted.id} status={submitted.status} />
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

          <form noValidate onSubmit={handleSubmit} className="cteic-panel cteic-reveal" key={step}>
            <StepHeading label={STEP_LABELS[step] ?? ''} focusOnMount={navigated} />
            <ErrorSummary attempt={attempt} />

            {step === 0 ? (
              <>
                <TextField field="parentName" label={FIELD_LABELS.parentName} />
                <TextField
                  field="email"
                  label={FIELD_LABELS.email}
                  hint="Use a made-up address, such as test@example.ie. This demo sends no email."
                  type="email"
                />
              </>
            ) : null}

            {step === 1 ? (
              <>
                <TextField field="childName" label={FIELD_LABELS.childName} />
                {schoolsStatus === 'loading' && schools.length === 0 ? (
                  <Loader message="Loading schools" />
                ) : (
                  <SchoolField />
                )}
              </>
            ) : null}

            {step === LAST_STEP ? (
              <>
                <Paragraph>Check your answers before you submit.</Paragraph>
                <Summary />
              </>
            ) : null}

            <div className="cteic-actions">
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
    </>
  );
}

function Announcer() {
  const announcement = useSelector((state: RootState) => state.form.announcement);
  return (
    <div role="status" aria-live="polite" className="cteic-visually-hidden">
      {announcement}
    </div>
  );
}

export function App() {
  // The Worker serves this page for every unknown address, with a 404 status.
  const home = window.location.pathname === '/';
  return (
    <>
      <a className="cteic-skip-link" href="#main-content">
        Skip to main content
      </a>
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
      <div className="cteic-page">
        <Container>
          <main id="main-content" tabIndex={-1} className="cteic-main">
            <PhaseBanner level="Alpha">
              This is a demo built by Cteic to show the design system. It is not a government
              service. Do not enter real details: anything you submit is deleted when the demo
              restarts.
            </PhaseBanner>
            <Announcer />
            {home ? <TransportService /> : <NotFound />}
          </main>
        </Container>
      </div>
      <Footer>
        <FooterSection>
          <p className="cteic-footer">A demo by Cteic. Not affiliated with any government department.</p>
        </FooterSection>
      </Footer>
    </>
  );
}
