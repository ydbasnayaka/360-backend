import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileCheck2,
  Globe,
  Layers,
  Megaphone,
  Palette,
  PenTool,
  Scissors,
  Server,
  Shirt,
  ShoppingBag,
  Sliders,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Video,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_HOVER } from './MotionPrimitives';

const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  // NEXCEN
  'Custom Web & Application Engineering': Globe,
  'ERP & Administrative Systems': Layers,
  'Process Automation & Integration': Workflow,
  'Digital Infrastructure Advisory': Server,
  // BizFin Corporate
  'Management Accounting & Reporting': BarChart3,
  'Bookkeeping & Ledger Governance': BookOpen,
  'Tax & Statutory Compliance Support': FileCheck2,
  'Budgeting & Cashflow Structuring': TrendingUp,
  // Hire Now Lanka
  'Executive & Specialist Recruitment': UserCheck,
  'Manpower & Operational Staffing': Users,
  'HR Policy & Onboarding Frameworks': ClipboardCheck,
  'Workforce Planning Advisory': Compass,
  // Rewave Studio
  'Brand Identity & Design Systems': Palette,
  'Video Production & Commercial Media': Video,
  'Digital Marketing & Campaign Management': Megaphone,
  'Corporate Communications & Copywriting': PenTool,
  // Rewave Events
  'Corporate Conferences & Summits': CalendarCheck2,
  'Brand Activations & Product Launches': Sparkles,
  'Stage, Audio-Visual & Spatial Production': Sliders,
  'End-to-End Event Logistics': Truck,
  // ARVID
  'Contemporary Apparel Collections': Shirt,
  'Corporate & Institutional Attire': Briefcase,
  'Material Sourcing & Quality Control': Scissors,
  'Custom Branded Merchandise Lines': Award,
  // Hurry-Up.lk
  'Digital Storefront Operations': Store,
  'Fulfillment & Dispatch Coordination': Truck,
  'Merchant Onboarding & Support': ShoppingBag,
  'Campaign & Promotional Merchandising': Sparkles,
};

interface RedShineServiceCardProps {
  title: string;
  description: string;
  indexLabel?: string;
  size?: 'compact' | 'standard';
  className?: string;
}

export const RedShineServiceCard: React.FC<RedShineServiceCardProps> = ({
  title,
  description,
  indexLabel,
  size = 'compact',
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const Icon = SERVICE_ICON_MAP[title] ?? CheckCircle2;
  const isStandard = size === 'standard';

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -4, scale: 1.015 }}
      transition={{ duration: 0.26, ease: EASE_HOVER }}
      className={`group relative overflow-hidden text-white border border-[#ff4558]/35 hover:border-[#ff6b7a]/75 shadow-[0_14px_30px_-10px_rgba(56,9,16,0.55),0_0_18px_-6px_rgba(229,27,50,0.3)] hover:shadow-[0_20px_42px_-10px_rgba(168,14,35,0.65),0_0_30px_-4px_rgba(255,69,88,0.48)] transition-[border-color,box-shadow] duration-300 ${
        isStandard ? 'rounded-2xl p-7 space-y-4' : 'rounded-xl p-5 space-y-2.5'
      } ${className}`}
      style={{
        background: 'linear-gradient(145deg, #2b060b 0%, #640916 48%, #a80e23 100%)',
      }}
    >
      {/* Layered glass reflection sheen */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.15] via-white/[0.03] to-transparent opacity-75 group-hover:opacity-100 transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Soft crimson radial ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle at 88% 14%, rgba(255, 69, 88, 0.34) 0%, rgba(229, 27, 50, 0.1) 42%, transparent 68%)',
        }}
        aria-hidden="true"
      />

      {/* Top specular glass rim hairline */}
      <div
        className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
        aria-hidden="true"
      />

      {/* Subtle bottom red edge shine */}
      <div
        className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-[#ff5a6b]/45 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-2.5">
        {isStandard ? (
          <div className="flex items-center justify-between gap-3 mb-1">
            <span className="w-10 h-10 rounded-xl border border-white/25 bg-white/[0.1] backdrop-blur-sm flex items-center justify-center shadow-[0_0_16px_rgba(255,69,88,0.4)] group-hover:border-white/45 group-hover:bg-white/[0.16] group-hover:shadow-[0_0_22px_rgba(255,69,88,0.62)] transition-all duration-300">
              <Icon
                className="w-5 h-5 text-white stroke-[1.75] drop-shadow-[0_0_8px_rgba(255,69,88,0.65)] transition-transform duration-300 group-hover:scale-105"
                aria-hidden="true"
              />
            </span>
            {indexLabel && (
              <span className="font-mono text-xs font-semibold tracking-wider text-white/90">
                {indexLabel}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-lg border border-white/25 bg-white/[0.1] backdrop-blur-sm flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(255,69,88,0.4)] group-hover:border-white/45 group-hover:bg-white/[0.16] group-hover:shadow-[0_0_20px_rgba(255,69,88,0.62)] transition-all duration-300">
              <Icon
                className="w-4 h-4 text-white stroke-[1.75] drop-shadow-[0_0_8px_rgba(255,69,88,0.65)] transition-transform duration-300 group-hover:scale-105"
                aria-hidden="true"
              />
            </span>
            <h3 className="font-display text-sm font-bold text-white leading-snug pt-1">
              {title}
            </h3>
          </div>
        )}

        {isStandard && (
          <h3 className="font-display text-xl font-bold text-white leading-snug">{title}</h3>
        )}

        <p
          className={`text-white/85 leading-relaxed ${
            isStandard ? 'text-sm' : 'text-xs pl-11'
          }`}
        >
          {description}
        </p>
      </div>
    </motion.article>
  );
};
