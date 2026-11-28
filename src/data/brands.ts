export interface BrandGalleryImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface BrandEntity {
  id: string;
  slug: string;
  name: string;
  cardTitle: string;
  cardSubtitle: string;
  shortCategory: string;
  brandGroup: 'corporate' | 'creative' | 'other';
  tagline: string;
  summary: string;
  overview: string;
  capabilities: {
    title: string;
    description: string;
  }[];
  keyOutcomes: string[];
  idealFor: string[];
  accentTint: string;
  logoLightUrl?: string;
  logoDarkUrl?: string;
  bannerImage: {
    src: string;
    alt: string;
    focalPointClass: string;
  };
  gallery?: BrandGalleryImage[];
  displayOrder: number;
  isActive: boolean;
}

export const ECOSYSTEM_BRANDS: BrandEntity[] = [
  {
    id: 'rewave-studio',
    slug: 'rewave-studio',
    name: 'Rewave Studio',
    cardTitle: 'REWAVE STUDIO',
    cardSubtitle: 'Marketing Solutions',
    shortCategory: 'Marketing, Creative & Digital Content Solutions',
    brandGroup: 'creative',
    tagline: 'Strategic brand storytelling and high-craft media production.',
    summary:
      'Brand identity systems, digital marketing campaigns, commercial video production, and cohesive visual communication.',
    overview:
      'Rewave Studio is the creative, marketing, and digital content powerhouse within 360 Management. We translate corporate ambition into distinctive visual identities, targeted digital campaigns, and compelling audiovisual storytelling.',
    capabilities: [
      {
        title: 'Brand Identity & Design Systems',
        description:
          'Logo architecture, corporate brand guidelines, collateral suites, and cohesive visual language.',
      },
      {
        title: 'Video Production & Commercial Media',
        description:
          'Corporate films, brand documentaries, product showcases, and social-first motion storytelling.',
      },
      {
        title: 'Digital Marketing & Campaign Management',
        description:
          'Strategic social media management, content calendars, paid media creative, and audience engagement.',
      },
      {
        title: 'Corporate Communications & Copywriting',
        description:
          'Clear, persuasive brand messaging across digital channels, executive decks, and company profiles.',
      },
    ],
    keyOutcomes: [
      'Cohesive, recognizable brand presentation',
      'Broadcast-grade visual and video assets',
      'Consistent multi-channel market presence',
    ],
    idealFor: [
      'Brands launching or repositioning in competitive markets',
      'Companies needing ongoing creative and media retainers',
      'Corporate groups elevating visual and digital credibility',
    ],
    accentTint: '#E51B2A',
    logoLightUrl: '/assets/logo/Rewave_-_White_74136eb1.png',
    logoDarkUrl: '/assets/logo/Rewave_-_Black_a1700051.png',
    bannerImage: {
      src: '/assets/images/rewave-studio-creative.jpg',
      alt: 'Rewave Studio creative director inside commercial video production and color grading studio with red accent lighting',
      focalPointClass: 'object-[65%_35%] md:object-[center_35%]',
    },
    gallery: [
      {
        src: '/assets/images/rewave-studio-creative.jpg',
        alt: 'Rewave Studio color grading and commercial media suite',
        caption: 'Commercial video production and post-production studio',
      },
      {
        src: '/assets/images/journal-brand-production.jpg',
        alt: 'Brand identity design desk with studio optics and layout boards',
        caption: 'Brand identity architecture and visual direction',
      },
    ],
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'nexcen',
    slug: 'nexcen',
    name: 'NEXCEN',
    cardTitle: 'NEXCEN',
    cardSubtitle: 'Admin, ERP & Web Solutions',
    shortCategory: 'Technology & Digital Solutions',
    brandGroup: 'corporate',
    tagline: 'Precision digital engineering and enterprise systems.',
    summary:
      'Custom software platforms, enterprise resource planning, web engineering, and digital infrastructure built for operational scale.',
    overview:
      'NEXCEN serves as the technology and digital engineering arm of 360 Management. We partner with organizations to modernize legacy workflows, architect bespoke web and cloud applications, and deploy reliable enterprise administration systems.',
    capabilities: [
      {
        title: 'Custom Web & Application Engineering',
        description:
          'Responsive corporate platforms, client portals, and tailored web applications built on modern TypeScript architectures.',
      },
      {
        title: 'ERP & Administrative Systems',
        description:
          'Unified operational tools connecting inventory, approvals, reporting, and cross-departmental workflows.',
      },
      {
        title: 'Process Automation & Integration',
        description:
          'Connecting disparate business software to eliminate manual data entry and improve operational visibility.',
      },
      {
        title: 'Digital Infrastructure Advisory',
        description:
          'Structured architecture planning, cloud readiness, security best practices, and ongoing technical stewardship.',
      },
    ],
    keyOutcomes: [
      'Centralized operational visibility across teams',
      'Reduced manual administrative friction',
      'Scalable, maintainable digital architecture',
    ],
    idealFor: [
      'Growing enterprises digitizing core workflows',
      'Organizations seeking bespoke customer or partner portals',
      'Teams consolidating disconnected spreadsheets and tools',
    ],
    accentTint: '#E51B2A',
    bannerImage: {
      src: '/assets/images/nexcen-digital-solutions.jpg',
      alt: 'NEXCEN software engineering and enterprise systems environment with dark architectural displays and red ambient lighting',
      focalPointClass: 'object-[68%_35%] md:object-[center_35%]',
    },
    gallery: [
      {
        src: '/assets/images/nexcen-digital-solutions.jpg',
        alt: 'NEXCEN engineering team collaborating at dual-monitor workstations',
        caption: 'Enterprise software engineering and workflow integration',
      },
      {
        src: '/assets/images/journal-tech-transformation.jpg',
        alt: 'Enterprise system topology and analytics workspace',
        caption: 'Scalable cloud and ERP architecture',
      },
    ],
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'bizfin-corporate',
    slug: 'bizfin-corporate',
    name: 'BizFin Corporate',
    cardTitle: 'BIZ FIN',
    cardSubtitle: 'Finance & Accounting Services',
    shortCategory: 'Finance, Accounting & Corporate Services',
    brandGroup: 'corporate',
    tagline: 'Disciplined financial stewardship and corporate clarity.',
    summary:
      'Structured bookkeeping, management accounting, statutory compliance support, and financial planning for sustainable enterprises.',
    overview:
      'BizFin Corporate delivers rigorous finance, accounting, and corporate advisory services designed to give leadership teams clear, accurate visibility into financial health, cashflow discipline, and regulatory readiness.',
    capabilities: [
      {
        title: 'Management Accounting & Reporting',
        description:
          'Timely monthly financial statements, variance reviews, and executive dashboards that inform strategic decisions.',
      },
      {
        title: 'Bookkeeping & Ledger Governance',
        description:
          'Accurate day-to-day transaction recording, reconciliations, and audit-ready financial documentation.',
      },
      {
        title: 'Tax & Statutory Compliance Support',
        description:
          'Coordinated preparation for statutory filings, corporate governance calendars, and regulatory documentation.',
      },
      {
        title: 'Budgeting & Cashflow Structuring',
        description:
          'Forward-looking financial modeling, working capital discipline, and cost-structure optimization.',
      },
    ],
    keyOutcomes: [
      'Audit-ready financial records and clear reporting',
      'Stronger working capital and budget visibility',
      'Reliable compliance coordination',
    ],
    idealFor: [
      'SMEs formalizing corporate financial governance',
      'Leadership teams needing structured monthly management accounts',
      'New ventures establishing clean accounting foundations',
    ],
    accentTint: '#E51B2A',
    bannerImage: {
      src: '/assets/images/bizfin-corporate-finance.jpg',
      alt: 'BizFin Corporate executive financial advisors reviewing structured corporate governance reports in boardroom',
      focalPointClass: 'object-[68%_30%] md:object-[center_30%]',
    },
    gallery: [
      {
        src: '/assets/images/bizfin-corporate-finance.jpg',
        alt: 'BizFin Corporate financial advisory boardroom session',
        caption: 'Management accounting and executive financial governance',
      },
    ],
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'hire-now-lanka',
    slug: 'hire-now-lanka',
    name: 'Hire Now Lanka',
    cardTitle: 'HIRE NOW LANKA',
    cardSubtitle: 'HR Solutions',
    shortCategory: 'HR, Recruitment & Manpower Solutions',
    brandGroup: 'corporate',
    tagline: 'Connecting capable talent with ambitious organizations.',
    summary:
      'End-to-end talent acquisition, human resource structuring, and dependable manpower coordination across industries.',
    overview:
      'Hire Now Lanka specializes in recruitment, HR advisory, and workforce solutions. We help businesses build capable teams through structured candidate screening, compliant HR frameworks, and responsive staffing support.',
    capabilities: [
      {
        title: 'Executive & Specialist Recruitment',
        description:
          'Targeted candidate sourcing, competency screening, and structured interview coordination for permanent roles.',
      },
      {
        title: 'Manpower & Operational Staffing',
        description:
          'Reliable workforce deployment and coordination tailored to operational, commercial, and project demands.',
      },
      {
        title: 'HR Policy & Onboarding Frameworks',
        description:
          'Clear employee handbooks, role descriptions, performance review templates, and structured onboarding workflows.',
      },
      {
        title: 'Workforce Planning Advisory',
        description:
          'Organizational structure alignment and talent pipeline planning matched to business expansion phases.',
      },
    ],
    keyOutcomes: [
      'Higher role-to-candidate alignment during hiring',
      'Consistent onboarding and HR documentation',
      'Responsive staffing capacity for operational growth',
    ],
    idealFor: [
      'Organizations scaling teams across Sri Lanka',
      'Businesses establishing formal HR structures',
      'Operations requiring dependable manpower coordination',
    ],
    accentTint: '#E51B2A',
    logoLightUrl: '/assets/logo/Hire_Now_Lanka_-_White_39b745d5.png',
    logoDarkUrl: '/assets/logo/Hire_Now_Lanka_Logo_-_Black_Text__PNG__6efce6a9.png',
    bannerImage: {
      src: '/assets/images/hire-now-lanka-hr.jpg',
      alt: 'Hire Now Lanka human resources and executive recruitment team conducting a candidate interview in glass office',
      focalPointClass: 'object-[65%_30%] md:object-[center_30%]',
    },
    gallery: [
      {
        src: '/assets/images/hire-now-lanka-hr.jpg',
        alt: 'Hire Now Lanka executive recruitment interview room',
        caption: 'Structured talent acquisition and HR advisory',
      },
    ],
    displayOrder: 4,
    isActive: true,
  },
];

export interface GroupService {
  id: string;
  number: string;
  title: string;
  leadBrand: string;
  brandSlug: string;
  description: string;
  deliverables: string[];
  imageSrc: string;
  imageAlt: string;
  focalPointClass: string;
}

export const GROUP_SERVICES: GroupService[] = [
  {
    id: 'srv-marketing',
    number: '01',
    title: 'Brand Strategy, Creative & Content',
    leadBrand: 'Rewave Studio',
    brandSlug: 'rewave-studio',
    description:
      'Crafting distinctive brand identities, commercial video productions, and strategic digital campaigns that build market authority.',
    deliverables: ['Brand Identity', 'Video Production', 'Digital Campaigns'],
    imageSrc: '/assets/images/rewave-studio-creative.jpg',
    imageAlt:
      'Rewave Studio creative director at a cinema color grading and video production suite with red studio lighting',
    focalPointClass: 'object-[center_35%]',
  },
  {
    id: 'srv-tech',
    number: '02',
    title: 'Technology, ERP & Digital Systems',
    leadBrand: 'NEXCEN',
    brandSlug: 'nexcen',
    description:
      'Architecting custom web platforms, internal administration tools, and connected software workflows that modernize daily operations.',
    deliverables: ['Web Engineering', 'ERP Implementation', 'Workflow Automation'],
    imageSrc: '/assets/images/nexcen-digital-solutions.jpg',
    imageAlt:
      'NEXCEN technology and digital solutions engineering team collaborating at sleek dark dual-monitor workstations',
    focalPointClass: 'object-[center_35%]',
  },
  {
    id: 'srv-finance',
    number: '03',
    title: 'Corporate Finance & Accounting',
    leadBrand: 'BizFin Corporate',
    brandSlug: 'bizfin-corporate',
    description:
      'Providing disciplined bookkeeping, management reporting, budgeting frameworks, and compliance support for confident leadership decisions.',
    deliverables: ['Management Accounts', 'Financial Controls', 'Compliance Coordination'],
    imageSrc: '/assets/images/bizfin-corporate-finance.jpg',
    imageAlt:
      'BizFin Corporate financial advisors reviewing management accounting and governance reports in an executive boardroom',
    focalPointClass: 'object-[center_30%]',
  },
  {
    id: 'srv-hr',
    number: '04',
    title: 'Recruitment, HR & Manpower',
    leadBrand: 'Hire Now Lanka',
    brandSlug: 'hire-now-lanka',
    description:
      'Sourcing vetted professionals, structuring compliant HR processes, and coordinating workforce capacity aligned to operational demand.',
    deliverables: ['Talent Acquisition', 'HR Documentation', 'Workforce Deployment'],
    imageSrc: '/assets/images/hire-now-lanka-hr.jpg',
    imageAlt:
      'Hire Now Lanka recruitment and HR specialists conducting an executive candidate consultation in a modern glass meeting room',
    focalPointClass: 'object-[center_30%]',
  },
];

export interface ValuePillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
}

export const WHY_CHOOSE_PILLARS: ValuePillar[] = [
  {
    id: 'integrated-ecosystem',
    title: 'Integrated Multi-Brand Ecosystem',
    subtitle: 'Specialized Divisions, One Group',
    description:
      'Coordinate marketing, technology, finance, and human resources through one cohesive management partner rather than fragmented vendors.',
  },
  {
    id: 'single-accountability',
    title: 'Single Point of Accountability',
    subtitle: 'Unified Governance',
    description:
      'Every engagement benefits from clear project ownership, transparent communication, and aligned milestones across specialist teams.',
  },
  {
    id: 'modern-execution',
    title: 'Traditional Rigor Meets Digital Speed',
    subtitle: 'Practical Innovation',
    description:
      'We pair established corporate management fundamentals with modern digital tools to simplify workflows and elevate organizational clarity.',
  },
  {
    id: 'tailored-scalability',
    title: 'Tailored to Your Growth Stage',
    subtitle: 'Modular Engagement',
    description:
      'Engage a single specialized brand for an immediate priority or combine multiple group divisions as your enterprise expands.',
  },
];

export interface WorkflowStage {
  id: string;
  step: string;
  title: 'Discover' | 'Plan' | 'Execute' | 'Grow';
  subtitle: string;
  description: string;
  outputs: string[];
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'discover',
    step: '01',
    title: 'Discover',
    subtitle: 'Understand Your Goals',
    description:
      'We examine your operational landscape, organizational bottlenecks, market positioning, and commercial priorities before recommending solutions.',
    outputs: ['Stakeholder Discovery', 'Operational Diagnostic', 'Scope Alignment'],
  },
  {
    id: 'plan',
    step: '02',
    title: 'Plan',
    subtitle: 'Create a Smart Strategy',
    description:
      'Our specialists map a clear execution blueprint—assigning the right 360 Management brand capabilities, timelines, and governance checkpoints.',
    outputs: ['Cross-Brand Roadmap', 'Resource Architecture', 'Milestone Schedule'],
  },
  {
    id: 'execute',
    step: '03',
    title: 'Execute',
    subtitle: 'Bring Ideas to Life',
    description:
      'Dedicated delivery teams build systems, structure finances, recruit talent, and launch creative campaigns with disciplined quality control.',
    outputs: ['Specialist Delivery', 'Quality Assurance', 'Progress Transparency'],
  },
  {
    id: 'grow',
    step: '04',
    title: 'Grow',
    subtitle: 'Achieve Greater Results',
    description:
      'Post-launch, we refine performance, strengthen operational resilience, and unlock additional group capabilities as your business scales.',
    outputs: ['Performance Review', 'Continuous Optimization', 'Long-Term Partnership'],
  },
];

export interface IndustrySector {
  id: string;
  name: string;
  focusBrands: string;
  description: string;
  capabilities: string[];
}

export const INDUSTRIES_SERVED: IndustrySector[] = [
  {
    id: 'corporate-enterprise',
    name: 'Corporate Groups & Multi-Entity Enterprises',
    focusBrands: 'NEXCEN · BizFin Corporate',
    description:
      'Streamlining inter-departmental reporting, ERP integration, financial governance, and executive communications.',
    capabilities: ['ERP & Workflow Systems', 'Management Reporting', 'Corporate Identity'],
  },
  {
    id: 'retail-consumer',
    name: 'Retail & Consumer Brands',
    focusBrands: 'Rewave Studio · NEXCEN',
    description:
      'Building recognizable visual identities, digital brand campaigns, commercial video storytelling, and custom web platforms.',
    capabilities: ['Brand Campaigns', 'Commercial Video', 'Web & Digital Platforms'],
  },
  {
    id: 'hospitality-services',
    name: 'Hospitality, Services & Operations',
    focusBrands: 'Hire Now Lanka · BizFin Corporate',
    description:
      'Supporting high-service teams with reliable workforce deployment, HR governance, and disciplined accounting controls.',
    capabilities: ['Talent Acquisition', 'Workforce Deployment', 'Financial Governance'],
  },
  {
    id: 'emerging-smes',
    name: 'High-Growth SMEs & Emerging Ventures',
    focusBrands: 'All 360 Management Brands',
    description:
      'Providing turnkey back-office accounting, talent sourcing, digital infrastructure, and market launch support under one roof.',
    capabilities: ['Turnkey Operations', 'Talent Acquisition', 'Digital Presence'],
  },
];

export interface GovernancePillar {
  id: string;
  code: string;
  title: string;
  roleScope: string;
  description: string;
}

export const LEADERSHIP_GOVERNANCE: GovernancePillar[] = [
  {
    id: 'group-executive',
    code: '01',
    title: 'Group Executive Stewardship',
    roleScope: 'Strategic Direction & Capital Discipline',
    description:
      'Oversees group-wide strategy, cross-brand resource alignment, and client partnership standards across 360 Management (Pvt) Ltd.',
  },
  {
    id: 'division-leads',
    code: '02',
    title: 'Operating Brand Leadership',
    roleScope: 'Domain Excellence Across Core Divisions',
    description:
      'Dedicated operational leads guide Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka.',
  },
  {
    id: 'client-delivery',
    code: '03',
    title: 'Cross-Functional Delivery Governance',
    roleScope: 'Quality, Compliance & Execution',
    description:
      'Ensures multi-brand client engagements maintain unified schedules, clean reporting, and verified milestone sign-off.',
  },
];
