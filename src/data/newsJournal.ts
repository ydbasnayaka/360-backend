export type JournalCategory =
  | 'Corporate Structure'
  | 'Technology & Transformation'
  | 'Operational Methodology'
  | 'Creative Media & Branding'
  | 'Recruitment & HR';

export interface JournalMediaAsset {
  src: string;
  alt: string;
  caption?: string;
  focalPointClass?: string;
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  category: JournalCategory;
  divisionName: string;
  brandId: string;
  publishedAt: string;
  publishedLabel: string;
  readTime: string;
  isSampleEntry: boolean;
  coverImage: JournalMediaAsset;
  shortIntro: string;
  content: string[];
  keyHighlights?: string[];
  gallery: JournalMediaAsset[];
  relatedSlugs?: string[];
}

export const JOURNAL_CATEGORIES: JournalCategory[] = [
  'Corporate Structure',
  'Technology & Transformation',
  'Operational Methodology',
  'Creative Media & Branding',
  'Recruitment & HR',
];

/**
 * Corporate News & Editorial Dispatches built around 360 Management
 * and its four core operating brands (Rewave Studio, NEXCEN, BizFin Corporate, Hire Now Lanka).
 */
export const DEFAULT_JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'news-ecosystem-architecture',
    slug: 'integrated-brand-ecosystem',
    title: 'Unifying Four Specialized Disciplines Under One Management Framework',
    category: 'Corporate Structure',
    divisionName: '360 Management',
    brandId: '360',
    publishedAt: '2026-01-01',
    publishedLabel: 'Official Group Briefing',
    readTime: '3 min read',
    isSampleEntry: false,
    coverImage: {
      src: '/assets/images/journal-corporate-overview.jpg',
      alt: 'Modern corporate headquarters atrium featuring dark basalt stone and illuminated crimson glass wall',
      focalPointClass: 'object-center',
    },
    shortIntro:
      'How 360 Management aligns marketing, technology, finance, and human resources under cohesive corporate governance.',
    content: [
      'Modern organizations frequently face fragmentation when engaging disconnected vendors across marketing, technology, finance, and talent acquisition.',
      '360 Management (Pvt) Ltd. structures specialized operating brands within a single coordinated management group based in Kelaniya, Sri Lanka—bringing together Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka.',
      'Through shared strategic oversight and specialized execution teams, clients gain direct access to domain depth without sacrificing cross-functional alignment.',
    ],
    keyHighlights: [
      'Unified corporate oversight across marketing, technology, finance, and human resources',
      'Direct specialist delivery teams without fragmented vendor handoffs',
      'Headquartered in Kelaniya, Colombo, Sri Lanka',
    ],
    gallery: [
      {
        src: '/assets/images/journal-corporate-overview.jpg',
        alt: 'Architectural corporate atrium with dark stone and crimson accent lighting',
        caption: 'Unified corporate group architecture and executive environment',
        focalPointClass: 'object-center',
      },
      {
        src: '/assets/images/bizfin-corporate-finance.jpg',
        alt: 'Senior corporate leadership team reviewing governance documentation in boardroom',
        caption: 'Cross-functional corporate oversight and reporting alignment',
        focalPointClass: 'object-[center_30%]',
      },
    ],
    relatedSlugs: [
      'aligning-technology-and-financial-governance',
      'discover-plan-execute-grow',
    ],
  },
  {
    id: 'news-digital-finance-synergy',
    slug: 'aligning-technology-and-financial-governance',
    title: 'Bridging Digital Transformation and Financial Governance for Emerging Enterprises',
    category: 'Technology & Transformation',
    divisionName: 'NEXCEN · BizFin Corporate',
    brandId: 'nexcen',
    publishedAt: '2026-01-02',
    publishedLabel: 'Advisory Briefing',
    readTime: '3 min read',
    isSampleEntry: false,
    coverImage: {
      src: '/assets/images/journal-tech-transformation.jpg',
      alt: 'Enterprise software architecture topology and cloud dashboards displayed on ultrawide monitor in dark studio',
      focalPointClass: 'object-center',
    },
    shortIntro:
      'Why pairing NEXCEN systems engineering with BizFin Corporate advisory creates resilient operational visibility.',
    content: [
      'Technology investments deliver lasting value only when anchored to sound financial controls and clear operational workflows.',
      'NEXCEN architects custom web platforms, enterprise resource planning tools, and workflow automation systems, while BizFin Corporate structures bookkeeping, management accounting, budgeting, and statutory compliance.',
      'By coordinating digital architecture alongside financial governance disciplines, enterprises achieve cleaner reporting cycles and faster executive decision-making.',
    ],
    keyHighlights: [
      'Custom web engineering, ERP integration, and workflow automation via NEXCEN',
      'Monthly management accounts, ledger governance, and cashflow structuring via BizFin Corporate',
      'Centralized operational visibility across teams and finance functions',
    ],
    gallery: [
      {
        src: '/assets/images/journal-tech-transformation.jpg',
        alt: 'Ultrawide studio display showing enterprise system architecture',
        caption: 'NEXCEN digital infrastructure & systems architecture workspace',
        focalPointClass: 'object-center',
      },
      {
        src: '/assets/images/nexcen-digital-solutions.jpg',
        alt: 'Engineering team collaborating around dual monitors with dark analytics UI',
        caption: 'Enterprise engineering collaboration & workflow integration',
        focalPointClass: 'object-[center_35%]',
      },
    ],
    relatedSlugs: [
      'integrated-brand-ecosystem',
      'discover-plan-execute-grow',
    ],
  },
  {
    id: 'news-workflow-methodology',
    slug: 'discover-plan-execute-grow',
    title: 'Inside Our Four-Stage Delivery Model: Discover, Plan, Execute, Grow',
    category: 'Operational Methodology',
    divisionName: '360 Management',
    brandId: '360',
    publishedAt: '2026-01-03',
    publishedLabel: 'Methodology Briefing',
    readTime: '3 min read',
    isSampleEntry: false,
    coverImage: {
      src: '/assets/images/nexcen-digital-solutions.jpg',
      alt: 'Corporate engineering and strategy specialists reviewing structured operational analytics on dark studio screens',
      focalPointClass: 'object-[center_35%]',
    },
    shortIntro:
      'An overview of the structured operational discipline guiding every cross-brand engagement at 360 Management.',
    content: [
      'Sustainable organizational growth depends on disciplined execution rather than isolated tactical initiatives.',
      'Our four-stage methodology—Discover, Plan, Execute, and Grow—establishes clear accountability from initial operational diagnostics through measurable scaling.',
      'Dedicated division leads map cross-brand roadmaps, execute deliverables with quality assurance checkpoints, and continuously refine performance post-launch.',
    ],
    keyHighlights: [
      'Discover: Examine operational bottlenecks, positioning, and commercial priorities',
      'Plan: Map cross-brand roadmaps, resources, and governance milestones',
      'Execute & Grow: Deliver systems, campaigns, and workforce solutions with ongoing optimization',
    ],
    gallery: [
      {
        src: '/assets/images/nexcen-digital-solutions.jpg',
        alt: 'Cross-functional strategy team reviewing workflow dashboards',
        caption: 'Structured discovery and execution workspace',
        focalPointClass: 'object-[center_35%]',
      },
      {
        src: '/assets/images/bizfin-corporate-finance.jpg',
        alt: 'Executive review meeting assessing operational performance reports',
        caption: 'Ongoing governance and performance review',
        focalPointClass: 'object-[center_30%]',
      },
    ],
    relatedSlugs: [
      'integrated-brand-ecosystem',
      'aligning-technology-and-financial-governance',
    ],
  },
  {
    id: 'news-rewave-studio-capabilities',
    slug: 'brand-storytelling-and-commercial-media',
    title: 'Strategic Brand Storytelling & Commercial Media at Rewave Studio',
    category: 'Creative Media & Branding',
    divisionName: 'Rewave Studio',
    brandId: 'rewave-studio',
    publishedAt: '2026-01-04',
    publishedLabel: 'Division Briefing',
    readTime: '3 min read',
    isSampleEntry: false,
    coverImage: {
      src: '/assets/images/journal-brand-production.jpg',
      alt: 'Creative director studio desk with cinema lenses, color calibration monitor, and tactile brand layout boards',
      focalPointClass: 'object-center',
    },
    shortIntro:
      'How Rewave Studio translates corporate ambition into cohesive brand identity systems, commercial film production, and multi-channel campaigns.',
    content: [
      'Rewave Studio serves as the creative, marketing, and digital content powerhouse within 360 Management—building recognizable corporate identities and consistent market communication.',
      'Our production scope spans logo architecture and brand guidelines, corporate documentary and commercial video production, strategic social media calendars, and executive communications.',
      'Every creative engagement is structured around cohesive presentation and clear commercial messaging.',
    ],
    keyHighlights: [
      'Brand identity systems, collateral suites, and visual guidelines',
      'Commercial film direction, color grading, and motion storytelling',
      'Strategic digital marketing and corporate communications',
    ],
    gallery: [
      {
        src: '/assets/images/journal-brand-production.jpg',
        alt: 'Minimalist branding studio desk with calibrated monitor and studio optics',
        caption: 'Brand identity curation & visual direction suite',
        focalPointClass: 'object-center',
      },
      {
        src: '/assets/images/rewave-studio-creative.jpg',
        alt: 'Creative director working at cinema color-grading workstation with red key light',
        caption: 'Commercial video post-production and color grading studio',
        focalPointClass: 'object-[center_35%]',
      },
    ],
    relatedSlugs: [
      'talent-acquisition-and-workforce-governance',
      'integrated-brand-ecosystem',
    ],
  },
  {
    id: 'news-hire-now-lanka-workforce',
    slug: 'talent-acquisition-and-workforce-governance',
    title: 'Connecting Capable Talent With Growing Organizations via Hire Now Lanka',
    category: 'Recruitment & HR',
    divisionName: 'Hire Now Lanka',
    brandId: 'hire-now-lanka',
    publishedAt: '2026-01-05',
    publishedLabel: 'Division Briefing',
    readTime: '3 min read',
    isSampleEntry: false,
    coverImage: {
      src: '/assets/images/hire-now-lanka-hr.jpg',
      alt: 'Corporate HR specialists conducting an executive candidate interview inside a sleek glass conference room',
      focalPointClass: 'object-[center_30%]',
    },
    shortIntro:
      'Structured candidate screening, compliant HR documentation frameworks, and responsive manpower coordination tailored to enterprise expansion.',
    content: [
      'Hire Now Lanka specializes in recruitment, HR advisory, and workforce solutions across Sri Lanka—helping organizations build dependable teams matched to operational requirements.',
      'Capabilities span targeted executive and specialist recruitment, operational staffing coordination, employee handbook and onboarding frameworks, and strategic workforce planning.',
      'Organizations scaling new departments benefit from higher role-to-candidate alignment and consistent HR governance.',
    ],
    keyHighlights: [
      'Competency screening and structured candidate interviews',
      'Employee handbooks, role definitions, and onboarding workflows',
      'Responsive manpower coordination aligned to expansion phases',
    ],
    gallery: [
      {
        src: '/assets/images/hire-now-lanka-hr.jpg',
        alt: 'Leadership team conducting candidate assessment in architectural glass room',
        caption: 'Executive talent acquisition and structured assessment',
        focalPointClass: 'object-[center_30%]',
      },
      {
        src: '/assets/images/banner-360-leadership.jpg',
        alt: 'Executive leadership team collaborating on workforce readiness and organizational governance',
        caption: 'Cross-division workforce readiness and leadership alignment',
        focalPointClass: 'object-center',
      },
    ],
    relatedSlugs: [
      'brand-storytelling-and-commercial-media',
      'integrated-brand-ecosystem',
    ],
  },
];
