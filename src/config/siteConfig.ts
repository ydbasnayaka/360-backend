export interface ClientLogoSlot {
  id: string;
  slotLabel: string;
  logoUrl?: string;
  clientName?: string;
  industry?: string;
  isConfigured: boolean;
}

export interface FeedbackSlot {
  id: string;
  slotLabel: string;
  clientName?: string;
  role?: string;
  organization?: string;
  avatarUrl?: string;
  quote?: string;
  isConfigured: boolean;
}

export interface PortfolioSlot {
  id: string;
  slotLabel: string;
  title: string;
  brandId: string;
  brandName: string;
  sector: string;
  scopeSummary: string;
  deliverables: string[];
  isConfigured: boolean;
}

export interface TeamProfileSlot {
  id: string;
  slotLabel: string;
  division: string;
  fullName?: string;
  title?: string;
  photoUrl?: string;
  bio?: string;
  isConfigured: boolean;
}

export interface NewsSlot {
  id: string;
  slug: string;
  category: string;
  publishedLabel: string;
  title: string;
  summary: string;
  body: string[];
  isConfigured: boolean;
}

export interface SocialLinkConfig {
  id: 'linkedin' | 'facebook' | 'instagram' | 'youtube';
  label: string;
  href: string;
  isConfigured: boolean;
}

export const siteConfig = {
  company: {
    name: '360 Management',
    legalName: '360 Management (Pvt) Ltd.',
    tagline: 'Solutions Beyond Boundaries',
    email: 'contact@360management.lk',
    location: 'No. 22/5, Biyagama Road, Kelaniya, Colombo, Sri Lanka',
    phonePlaceholder: '+94 78 989 8498',
    officeHours: 'Monday – Friday, 08:30 – 17:30 IST',
  },
  hero: {
    videoUrl: '',
    videoPosterLabel: '360 Management Corporate Visual Environment',
  },
  socialLinks: [
    {
      id: 'linkedin',
      label: 'LinkedIn (Configurable)',
      href: '#social-linkedin-placeholder',
      isConfigured: false,
    },
    {
      id: 'facebook',
      label: 'Facebook (Configurable)',
      href: '#social-facebook-placeholder',
      isConfigured: false,
    },
    {
      id: 'instagram',
      label: 'Instagram (Configurable)',
      href: '#social-instagram-placeholder',
      isConfigured: false,
    },
    {
      id: 'youtube',
      label: 'YouTube (Configurable)',
      href: '#social-youtube-placeholder',
      isConfigured: false,
    },
  ] as SocialLinkConfig[],
  clientSlots: [
    { id: 'client-slot-1', slotLabel: 'Partner Logo Slot 01', isConfigured: false },
    { id: 'client-slot-2', slotLabel: 'Partner Logo Slot 02', isConfigured: false },
    { id: 'client-slot-3', slotLabel: 'Partner Logo Slot 03', isConfigured: false },
    { id: 'client-slot-4', slotLabel: 'Partner Logo Slot 04', isConfigured: false },
    { id: 'client-slot-5', slotLabel: 'Partner Logo Slot 05', isConfigured: false },
    { id: 'client-slot-6', slotLabel: 'Partner Logo Slot 06', isConfigured: false },
  ] as ClientLogoSlot[],
  feedbackSlots: [
    {
      id: 'feedback-slot-1',
      slotLabel: 'Verified Client Feedback Slot 01',
      clientName: 'Approved Client Name',
      role: 'Executive Title',
      organization: 'Partner Organization',
      quote:
        'Configurable testimonial slot reserved for verified, client-approved project feedback and outcomes.',
      isConfigured: false,
    },
    {
      id: 'feedback-slot-2',
      slotLabel: 'Verified Client Feedback Slot 02',
      clientName: 'Approved Client Name',
      role: 'Executive Title',
      organization: 'Partner Organization',
      quote:
        'Configurable testimonial slot reserved for verified, client-approved project feedback and outcomes.',
      isConfigured: false,
    },
    {
      id: 'feedback-slot-3',
      slotLabel: 'Verified Client Feedback Slot 03',
      clientName: 'Approved Client Name',
      role: 'Executive Title',
      organization: 'Partner Organization',
      quote:
        'Configurable testimonial slot reserved for verified, client-approved project feedback and outcomes.',
      isConfigured: false,
    },
  ] as FeedbackSlot[],
  portfolioSlots: [
    {
      id: 'case-nexcen-digital',
      slotLabel: 'Demonstration Blueprint',
      title: 'Enterprise Digital Architecture & Workflow Modernization',
      brandId: 'nexcen',
      brandName: 'NEXCEN',
      sector: 'Technology & Digital Solutions',
      scopeSummary:
        'Demonstration project architecture illustrating enterprise systems integration, custom web platforms, and operational digitization.',
      deliverables: ['Systems Architecture', 'Custom Web Application', 'Process Automation'],
      isConfigured: false,
    },
    {
      id: 'case-bizfin-advisory',
      slotLabel: 'Demonstration Blueprint',
      title: 'Corporate Financial Governance & Reporting Framework',
      brandId: 'bizfin-corporate',
      brandName: 'BizFin Corporate',
      sector: 'Finance & Accounting Services',
      scopeSummary:
        'Demonstration project architecture illustrating management accounting, statutory compliance alignment, and financial controls.',
      deliverables: ['Management Reporting', 'Compliance Structuring', 'Cashflow Advisory'],
      isConfigured: false,
    },
    {
      id: 'case-hire-now-talent',
      slotLabel: 'Demonstration Blueprint',
      title: 'Structured Workforce Acquisition & HR Operations Rollout',
      brandId: 'hire-now-lanka',
      brandName: 'Hire Now Lanka',
      sector: 'Recruitment, HR & Manpower Solutions',
      scopeSummary:
        'Demonstration project architecture illustrating multi-role recruitment pipelines, onboarding standards, and manpower coordination.',
      deliverables: ['Talent Sourcing', 'HR Policy Alignment', 'Workforce Deployment'],
      isConfigured: false,
    },
    {
      id: 'case-rewave-studio-brand',
      slotLabel: 'Demonstration Blueprint',
      title: 'Integrated Brand Identity & Multi-Channel Media Campaign',
      brandId: 'rewave-studio',
      brandName: 'Rewave Studio',
      sector: 'Marketing, Creative & Digital Content',
      scopeSummary:
        'Demonstration project architecture illustrating visual identity systems, commercial production, and strategic digital campaigns.',
      deliverables: ['Brand Identity', 'Creative Production', 'Campaign Strategy'],
      isConfigured: false,
    },
    {
      id: 'case-rewave-events-exp',
      slotLabel: 'Demonstration Blueprint',
      title: 'Executive Corporate Summit & Experiential Production',
      brandId: 'rewave-events',
      brandName: 'Rewave Events',
      sector: 'Events & Event Management',
      scopeSummary:
        'Demonstration project architecture illustrating end-to-end corporate event direction, stage architecture, and guest logistics.',
      deliverables: ['Event Direction', 'Stage & AV Production', 'Guest Experience'],
      isConfigured: false,
    },
    {
      id: 'case-arvid-apparel',
      slotLabel: 'Demonstration Blueprint',
      title: 'Corporate Identity Apparel & Custom Line Production',
      brandId: 'arvid',
      brandName: 'ARVID',
      sector: 'Clothing & Apparel',
      scopeSummary:
        'Demonstration project architecture illustrating bespoke corporate attire, quality textile sourcing, and contemporary apparel design.',
      deliverables: ['Apparel Design', 'Textile Selection', 'Production Management'],
      isConfigured: false,
    },
  ] as PortfolioSlot[],
  // Populate with verified executive names, positions, and approved portraits only. Never invent leadership profiles.
  teamSlots: [
    {
      id: 'team-slot-1',
      slotLabel: 'Configurable Leadership Slot 01',
      division: 'Group Executive Board',
      isConfigured: false,
    },
    {
      id: 'team-slot-2',
      slotLabel: 'Configurable Leadership Slot 02',
      division: 'Corporate Operations & Finance',
      isConfigured: false,
    },
    {
      id: 'team-slot-3',
      slotLabel: 'Configurable Leadership Slot 03',
      division: 'Technology & Creative Divisions',
      isConfigured: false,
    },
  ] as TeamProfileSlot[],
  newsSlots: [
    {
      id: 'news-ecosystem-architecture',
      slug: 'integrated-six-brand-ecosystem',
      category: 'Corporate Structure',
      publishedLabel: 'Configurable Editorial Brief',
      title: 'Unifying Six Specialized Disciplines Under One Management Framework',
      summary:
        'How 360 Management aligns technology, finance, human capital, creative media, experiential events, and apparel under cohesive governance.',
      body: [
        'Modern organizations frequently face fragmentation when engaging disconnected vendors across technology, finance, talent acquisition, and brand communications.',
        '360 Management (Pvt) Ltd. structures six specialized operating brands within a single coordinated management group based in Kelaniya, Sri Lanka.',
        'Through shared strategic oversight and specialized execution teams, clients gain direct access to domain depth without sacrificing cross-functional alignment.',
      ],
      isConfigured: false,
    },
    {
      id: 'news-workflow-methodology',
      slug: 'discover-plan-execute-grow',
      category: 'Methodology',
      publishedLabel: 'Configurable Editorial Brief',
      title: 'Inside Our Four-Stage Delivery Model: Discover, Plan, Execute, Grow',
      summary:
        'An overview of the structured operational discipline guiding every cross-brand engagement at 360 Management.',
      body: [
        'Sustainable organizational growth depends on disciplined execution rather than isolated tactical initiatives.',
        'Our four-stage methodology—Discover, Plan, Execute, and Grow—establishes clear accountability from initial operational diagnostics through measurable scaling.',
        'Replace or expand these editorial dispatches in src/config/siteConfig.ts with official corporate press releases and announcements.',
      ],
      isConfigured: false,
    },
    {
      id: 'news-digital-finance-synergy',
      slug: 'aligning-technology-and-financial-governance',
      category: 'Advisory Insights',
      publishedLabel: 'Configurable Editorial Brief',
      title: 'Bridging Digital Transformation and Financial Governance for Emerging Enterprises',
      summary:
        'Why pairing NEXCEN systems engineering with BizFin Corporate advisory creates resilient operational visibility.',
      body: [
        'Technology investments deliver lasting value only when anchored to sound financial controls and clear operational workflows.',
        'By coordinating digital architecture alongside management accounting and compliance disciplines, enterprises achieve cleaner reporting cycles and faster executive decision-making.',
      ],
      isConfigured: false,
    },
  ] as NewsSlot[],
};
