import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Mail } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import {
  submitCorporateEnquiry,
  validateCorporateEnquiry,
  type CorporateEnquiryInput,
  type EnquirySubmissionResult,
  type EnquiryValidationErrors,
} from '../services/enquiryService';
import { EASE_CINEMATIC, EASE_HOVER, VIEWPORT_REVEAL } from './MotionPrimitives';

interface EnquirySectionProps {
  defaultService?: string;
  compact?: boolean;
}

function resolveRequirementOption(options: string[], service?: string): string {
  const fallback = options[0] || 'Marketing';
  if (!service) return fallback;
  if (options.includes(service)) return service;

  const lower = service.toLowerCase();
  const matched = options.find((opt) => {
    const l = opt.toLowerCase();
    if (lower.includes('nexcen') || lower.includes('tech') || lower.includes('erp')) {
      return l.includes('tech') || l.includes('erp');
    }
    if (lower.includes('bizfin') || lower.includes('finance') || lower.includes('account')) {
      return l.includes('finance') || l.includes('account');
    }
    if (
      lower.includes('hire now') ||
      lower.includes('human') ||
      lower.includes('hr') ||
      lower.includes('manpower')
    ) {
      return l.includes('human') || l.includes('hr');
    }
    if (lower.includes('admin')) return l.includes('admin');
    if (lower.includes('rewave') || lower.includes('marketing')) return l.includes('marketing');
    return l.includes(lower) || lower.includes(l);
  });

  return matched || fallback;
}

export const EnquirySection: React.FC<EnquirySectionProps> = ({
  defaultService,
  compact = false,
}) => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();

  const cfg = cms.settings.enquiryForm;
  const requirementOptions =
    cfg.requirementOptions.length > 0
      ? cfg.requirementOptions
      : ['Marketing', 'Technology', 'Finance & Accounting', 'Human Resources', 'Administration', 'Other'];

  const initialOption = resolveRequirementOption(requirementOptions, defaultService);

  const [formState, setFormState] = useState<CorporateEnquiryInput>({
    fullName: '',
    companyName: '',
    corporateEmail: '',
    phoneNumber: '',
    interestedService: initialOption,
    message: '',
  });
  const [errors, setErrors] = useState<EnquiryValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<EnquirySubmissionResult | null>(null);

  React.useEffect(() => {
    setFormState((prev) => ({
      ...prev,
      interestedService: resolveRequirementOption(requirementOptions, defaultService),
    }));
  }, [defaultService, cfg.requirementOptions]);

  const handleFieldChange = (field: keyof CorporateEnquiryInput, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateCorporateEnquiry(formState);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const submission = await submitCorporateEnquiry(formState);
      setResult(submission);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setErrors({});
    setSubmitError(null);
    setFormState({
      fullName: '',
      companyName: '',
      corporateEmail: '',
      phoneNumber: '',
      interestedService: initialOption,
      message: '',
    });
  };

  const recipientEmail = cfg.recipientEmail || cms.settings.company.email || 'contact@360management.lk';
  const mailtoHref = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    `${cms.settings.company.name} website inquiry - ${formState.interestedService}`
  )}&body=${encodeURIComponent(
    `Name: ${formState.fullName}\nCompany: ${formState.companyName}\nEmail: ${formState.corporateEmail}\nPhone: ${formState.phoneNumber}\nRequirement: ${formState.interestedService}\n\n${formState.message}`
  )}`;

  return (
    <section
      id="contact"
      className={`bg-white text-[#161616] ${compact ? 'py-16' : 'py-[76px]'} px-[5.5%] overflow-hidden`}
    >
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-[7%] items-center">
        {/* Left Column */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
          className="space-y-3"
        >
          <p className="font-display text-[11px] font-bold tracking-[0.16em] uppercase text-[#e51b32]">
            {cfg.eyebrow}
          </p>
          <h2 className="font-display text-[28px] sm:text-[36px] lg:text-[43px] font-extrabold leading-[1.12] text-[#161616]">
            {cfg.heading}
          </h2>
        </motion.div>

        {/* Right Column: Dark Burgundy Gradient Form Card */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.78, delay: 0.08, ease: EASE_CINEMATIC }}
          className="relative overflow-hidden rounded-[12px] p-6 sm:p-8 text-white shadow-[0_18px_45px_rgba(0,0,0,0.16)]"
          style={{
            background: 'radial-gradient(ellipse at 100% 0, #8e0c20, #1b080b 55%, #090909)',
          }}
        >
          {result ? (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
              className="py-6 space-y-5"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-extrabold text-white">
                  Request Submitted Successfully
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  Thank you, <strong className="text-white">{formState.fullName}</strong>. Your
                  business enquiry for{' '}
                  <strong className="text-white">{formState.interestedService}</strong> has been
                  recorded (Ref:{' '}
                  <span className="font-mono text-white">{result.referenceId}</span>).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#e51b32] text-white font-display text-[11px] font-extrabold uppercase tracking-wider hover:bg-[#c81529] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Email App</span>
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2.5 rounded-[4px] border border-white/25 text-white font-display text-[11px] font-bold uppercase tracking-wider hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Send Another Request
                </button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h3 className="font-display text-[18px] font-extrabold text-white mb-2">
                {cfg.cardTitle}
              </h3>
              <p className="text-[11px] leading-[1.5] text-neutral-300 mb-5">{cfg.cardSubtitle}</p>

              {submitError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 p-3 rounded bg-[#e51b32]/20 border border-[#e51b32]/50 text-xs text-red-200"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#ff4558]" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
                <label className="flex flex-col gap-1.5 font-display text-[9px] font-bold tracking-[0.08em] text-neutral-200">
                  <span>FULL NAME</span>
                  <input
                    name="name"
                    type="text"
                    required
                    value={formState.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    placeholder="Mr. /Mrs."
                    className="w-full px-3 py-2.5 rounded-[3px] bg-white text-[#161616] placeholder:text-neutral-400 text-[11px] font-sans border border-transparent focus:border-[#e51b32] focus:outline-none transition-colors duration-200"
                  />
                  {errors.fullName && (
                    <span className="text-[10px] font-sans font-normal text-red-300 tracking-normal">
                      {errors.fullName}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5 font-display text-[9px] font-bold tracking-[0.08em] text-neutral-200">
                  <span>COMPANY NAME</span>
                  <input
                    name="company"
                    type="text"
                    required
                    value={formState.companyName}
                    onChange={(e) => handleFieldChange('companyName', e.target.value)}
                    placeholder="Company name"
                    className="w-full px-3 py-2.5 rounded-[3px] bg-white text-[#161616] placeholder:text-neutral-400 text-[11px] font-sans border border-transparent focus:border-[#e51b32] focus:outline-none transition-colors duration-200"
                  />
                  {errors.companyName && (
                    <span className="text-[10px] font-sans font-normal text-red-300 tracking-normal">
                      {errors.companyName}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5 font-display text-[9px] font-bold tracking-[0.08em] text-neutral-200">
                  <span>CORPORATE MAIL</span>
                  <input
                    name="email"
                    type="email"
                    required
                    value={formState.corporateEmail}
                    onChange={(e) => handleFieldChange('corporateEmail', e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3 py-2.5 rounded-[3px] bg-white text-[#161616] placeholder:text-neutral-400 text-[11px] font-sans border border-transparent focus:border-[#e51b32] focus:outline-none transition-colors duration-200"
                  />
                  {errors.corporateEmail && (
                    <span className="text-[10px] font-sans font-normal text-red-300 tracking-normal">
                      {errors.corporateEmail}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5 font-display text-[9px] font-bold tracking-[0.08em] text-neutral-200">
                  <span>PHONE NUMBER</span>
                  <input
                    name="phone"
                    type="tel"
                    value={formState.phoneNumber}
                    onChange={(e) => handleFieldChange('phoneNumber', e.target.value)}
                    placeholder="+94 7X XXX XXXX"
                    className="w-full px-3 py-2.5 rounded-[3px] bg-white text-[#161616] placeholder:text-neutral-400 text-[11px] font-sans border border-transparent focus:border-[#e51b32] focus:outline-none transition-colors duration-200"
                  />
                  {errors.phoneNumber && (
                    <span className="text-[10px] font-sans font-normal text-red-300 tracking-normal">
                      {errors.phoneNumber}
                    </span>
                  )}
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1.5 font-display text-[9px] font-bold tracking-[0.08em] text-neutral-200">
                  <span>REQUIREMENT</span>
                  <select
                    name="requirement"
                    value={formState.interestedService}
                    onChange={(e) => handleFieldChange('interestedService', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-[3px] bg-white text-[#161616] text-[11px] font-sans border border-transparent focus:border-[#e51b32] focus:outline-none transition-colors duration-200"
                  >
                    {requirementOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1.5 font-display text-[9px] font-bold tracking-[0.08em] text-neutral-200">
                  <span>DESCRIBE YOUR REQUIREMENT</span>
                  <textarea
                    name="message"
                    rows={3}
                    required
                    value={formState.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    placeholder="Type Here"
                    className="w-full px-3 py-2.5 rounded-[3px] bg-white text-[#161616] placeholder:text-neutral-400 text-[11px] font-sans border border-transparent focus:border-[#e51b32] focus:outline-none resize-y transition-colors duration-200"
                  />
                  {errors.message && (
                    <span className="text-[10px] font-sans font-normal text-red-300 tracking-normal">
                      {errors.message}
                    </span>
                  )}
                </label>
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={prefersReduced || isSubmitting ? undefined : { y: -1.5, scale: 1.008 }}
                whileTap={prefersReduced || isSubmitting ? undefined : { scale: 0.985 }}
                transition={{ duration: 0.24, ease: EASE_HOVER }}
                className="mt-4 w-full py-3 px-5 rounded-[3px] bg-[#e51b32] text-white font-display text-[10px] font-extrabold tracking-[0.08em] uppercase hover:bg-[#c81529] hover:shadow-[0_10px_26px_-4px_rgba(229,27,50,0.55)] disabled:opacity-60 transition-all duration-300 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>SUBMITTING...</span>
                  </>
                ) : (
                  <span>{cfg.submitLabel || 'SUBMIT YOUR REQUEST'}</span>
                )}
              </motion.button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
};
