export interface ApplicationFields {
  parentName: string;
  email: string;
  childName: string;
  schoolId: string;
}

export type FieldErrors = Partial<Record<keyof ApplicationFields, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const STEP_FIELDS: ReadonlyArray<ReadonlyArray<keyof ApplicationFields>> = [
  ['parentName', 'email'],
  ['childName', 'schoolId'],
  [],
];

const MESSAGES: Record<keyof ApplicationFields, string> = {
  parentName: 'Enter your full name',
  email: 'Enter your email address',
  childName: "Enter your child's full name",
  schoolId: 'Select a school',
};

export function validateStep(step: number, fields: ApplicationFields): FieldErrors {
  const errors: FieldErrors = {};
  for (const key of STEP_FIELDS[step] ?? []) {
    if (fields[key].trim() === '') {
      errors[key] = MESSAGES[key];
    }
  }
  if (STEP_FIELDS[step]?.includes('email') && fields.email.trim() !== '' && !EMAIL_PATTERN.test(fields.email)) {
    errors.email = 'Enter an email address in the correct format, like name@example.ie';
  }
  return errors;
}
