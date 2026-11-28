import { SUPABASE_TABLES, isSupabaseConfigured, supabaseInsert } from './supabaseConfig';

export interface CorporateEnquiryInput {
  fullName: string;
  companyName: string;
  corporateEmail: string;
  phoneNumber: string;
  interestedService: string;
  message: string;
}

export interface EnquiryValidationErrors {
  fullName?: string;
  companyName?: string;
  corporateEmail?: string;
  phoneNumber?: string;
  interestedService?: string;
  message?: string;
}

export interface EnquirySubmissionResult {
  success: boolean;
  referenceId: string;
  storageMode: 'backend' | 'supabase' | 'local_staged';
  submittedAtIso: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+\d\s()-]{7,20}$/;
const LOCAL_STAGED_KEY = '360_management_staged_enquiries';

export const ENQUIRY_SERVICE_OPTIONS = [
  'Integrated Group Solutions (360 Management)',
  'Marketing, Design & Media (Rewave Studio)',
  'Technology & Digital Solutions (NEXCEN)',
  'Finance & Accounting Services (BizFin Corporate)',
  'Recruitment, HR & Manpower (Hire Now Lanka)',
] as const;

export function sanitizeEnquiryInput(input: CorporateEnquiryInput): CorporateEnquiryInput {
  return {
    fullName: input.fullName.trim().slice(0, 120),
    companyName: input.companyName.trim().slice(0, 140),
    corporateEmail: input.corporateEmail.trim().toLowerCase().slice(0, 160),
    phoneNumber: input.phoneNumber.trim().slice(0, 30),
    interestedService: input.interestedService.trim().slice(0, 120),
    message: input.message.trim().slice(0, 2000),
  };
}

export function validateCorporateEnquiry(
  rawInput: CorporateEnquiryInput
): EnquiryValidationErrors {
  const input = sanitizeEnquiryInput(rawInput);
  const errors: EnquiryValidationErrors = {};

  if (input.fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  if (input.companyName.length < 2) {
    errors.companyName = 'Please enter your company or organization name.';
  }

  if (!EMAIL_PATTERN.test(input.corporateEmail)) {
    errors.corporateEmail = 'Please enter a valid corporate email address.';
  }

  if (input.phoneNumber && !PHONE_PATTERN.test(input.phoneNumber)) {
    errors.phoneNumber = 'Please enter a valid contact phone number (7–20 digits).';
  }

  if (!input.interestedService) {
    errors.interestedService = 'Please select an area of interest.';
  }

  if (input.message.length < 10) {
    errors.message = 'Please provide at least 10 characters describing your requirement.';
  }

  return errors;
}

export async function submitCorporateEnquiry(
  rawInput: CorporateEnquiryInput
): Promise<EnquirySubmissionResult> {
  const sanitized = sanitizeEnquiryInput(rawInput);
  const validationErrors = validateCorporateEnquiry(sanitized);

  if (Object.keys(validationErrors).length > 0) {
    throw new Error('Validation failed. Please review the highlighted form fields.');
  }

  const submittedAtIso = new Date().toISOString();

  // 1. Primary path: Full-stack Express CMS backend (/api/enquiries)
  try {
    const response = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sanitized),
    });
    if (response.ok) {
      const data = (await response.json()) as {
        referenceId?: string;
        submittedAtIso?: string;
      };
      return {
        success: true,
        referenceId: data.referenceId || `ENQ-${Date.now().toString(36).toUpperCase()}`,
        storageMode: 'backend',
        submittedAtIso: data.submittedAtIso || submittedAtIso,
      };
    }
  } catch {
    // Fall through cleanly if running in static-only preview
  }

  // 2. Direct Supabase fallback (if configured on static deployment)
  if (isSupabaseConfigured()) {
    try {
      const inserted = await supabaseInsert<{ id?: string | number }>(
        SUPABASE_TABLES.enquiries,
        {
          full_name: sanitized.fullName,
          company_name: sanitized.companyName,
          corporate_email: sanitized.corporateEmail,
          phone_number: sanitized.phoneNumber,
          interested_service: sanitized.interestedService,
          message: sanitized.message,
          source: '360-management-web',
          status: 'new',
          submitted_at: submittedAtIso,
        }
      );

      if (inserted) {
        return {
          success: true,
          referenceId: String(inserted.id ?? `ENQ-${Date.now().toString(36).toUpperCase()}`),
          storageMode: 'supabase',
          submittedAtIso,
        };
      }
    } catch {
      // Fall through cleanly if Supabase table is not provisioned yet
    }
  }

  // Fallback local staging if neither backend nor Supabase is reachable
  const localRef = `ENQ-${Date.now().toString(36).toUpperCase()}`;
  try {
    const existingRaw = window.localStorage.getItem(LOCAL_STAGED_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
    const updated = [
      ...existing.slice(-24),
      {
        referenceId: localRef,
        ...sanitized,
        submittedAtIso,
      },
    ];
    window.localStorage.setItem(LOCAL_STAGED_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors in restricted browser contexts.
  }

  return {
    success: true,
    referenceId: localRef,
    storageMode: 'local_staged',
    submittedAtIso,
  };
}
