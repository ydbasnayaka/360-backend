import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { EASE_HOVER } from './MotionPrimitives';

export const WHATSAPP_PROMPTS: readonly string[] = [
  'Call us or chat on WhatsApp!',
  'Need help growing your business?',
  'Talk to our 360° specialists',
  'Have a question? Message us now',
  "Let's discuss your next project",
] as const;

export function buildWhatsAppUrl(phoneNumber: string, prefillMessage?: string): string {
  const digitsOnly = phoneNumber.replace(/[^\d]/g, '');
  const base = `https://wa.me/${digitsOnly}`;
  if (!prefillMessage) return base;
  return `${base}?text=${encodeURIComponent(prefillMessage)}`;
}

export function getNextPromptIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.2 28.8l6.58-1.72a12.75 12.75 0 0 0 6.22 1.62h.01c7.06 0 12.8-5.74 12.8-12.8S23.064 3.2 16.004 3.2zm0 23.33h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-3.9 1.02 1.04-3.8-.25-.4a10.55 10.55 0 0 1-1.62-5.64c0-5.84 4.75-10.6 10.55-10.6 2.82 0 5.47 1.1 7.46 3.1a10.48 10.48 0 0 1 3.09 7.5c0 5.84-4.75 10.53-10.56 10.53zm5.79-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.56-1.57-.95-.85-1.59-1.89-1.77-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.35-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.07 1.3 3.28c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
  </svg>
);

export const WhatsAppWidget: React.FC = () => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();
  const [promptIndex, setPromptIndex] = useState(0);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const wa = cms.settings.whatsapp;
  const prompts = wa.bubbles.length > 0 ? wa.bubbles : [...WHATSAPP_PROMPTS];
  const displayMs = Math.max(1500, wa.displayMs || 4200);
  const pauseMs = Math.max(500, wa.pauseMs || 1600);

  const whatsappHref = buildWhatsAppUrl(
    wa.phoneNumber || cms.settings.company.phone,
    wa.prefillMessage || 'Hello 360 Management, I would like to connect with your team.'
  );

  useEffect(() => {
    if (promptIndex >= prompts.length) {
      setPromptIndex(0);
    }
  }, [prompts.length, promptIndex]);

  useEffect(() => {
    if (dismissed || !wa.enabled || prompts.length === 0) return;

    let cycleTimer: ReturnType<typeof setTimeout>;
    let pauseTimer: ReturnType<typeof setTimeout>;

    const initialTimer = setTimeout(() => {
      setBubbleVisible(true);

      const scheduleNext = () => {
        cycleTimer = setTimeout(() => {
          setBubbleVisible(false);
          pauseTimer = setTimeout(() => {
            setPromptIndex((prev) => getNextPromptIndex(prev, prompts.length));
            setBubbleVisible(true);
            scheduleNext();
          }, pauseMs);
        }, displayMs);
      };

      scheduleNext();
    }, 1200);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(cycleTimer);
      clearTimeout(pauseTimer);
    };
  }, [dismissed, wa.enabled, prompts.length, displayMs, pauseMs]);

  if (!wa.enabled) return null;

  const currentPrompt = prompts[promptIndex] || prompts[0];

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-row items-center justify-end gap-3 pointer-events-none"
      data-testid="whatsapp-widget"
    >
      {/* Animated Conversation Bubble popping out horizontally from the WhatsApp button */}
      <AnimatePresence mode="wait">
        {!dismissed && bubbleVisible && currentPrompt && (
          <motion.div
            key={`${promptIndex}-${currentPrompt}`}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 14, scale: 0.92 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 10, scale: 0.94 }}
            transition={{ duration: 0.28, ease: EASE_HOVER }}
            className="pointer-events-auto relative max-w-[235px] sm:max-w-[265px] origin-right"
          >
            <div className="relative rounded-2xl bg-white text-[#161616] border border-neutral-200/90 shadow-[0_12px_32px_rgba(0,0,0,0.22)] pl-3.5 pr-8 py-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[12px] sm:text-[13px] font-semibold leading-snug text-[#161616] hover:text-[#128C7E] transition-colors"
              >
                {currentPrompt}
              </a>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss WhatsApp chat bubble"
                className="absolute top-1/2 -translate-y-1/2 right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
            {/* Right-pointing speech bubble tail */}
            <span
              aria-hidden="true"
              className="absolute top-1/2 -translate-y-1/2 -right-1.5 w-3 h-3 bg-white border-r border-t border-neutral-200/90 rotate-45"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Action Button */}
      <motion.a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat or call 360 Management on WhatsApp"
        whileHover={prefersReduced ? undefined : { scale: 1.07, y: -2 }}
        whileTap={prefersReduced ? undefined : { scale: 0.95 }}
        transition={{ duration: 0.2, ease: EASE_HOVER }}
        className="pointer-events-auto relative shrink-0 w-[52px] h-[52px] rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-[0_10px_28px_rgba(37,211,102,0.45)] hover:bg-[#1ebe5d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] transition-colors"
      >
        <WhatsAppGlyph className="w-6 h-6" />
      </motion.a>
    </div>
  );
};
