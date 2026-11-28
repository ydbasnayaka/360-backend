import { ECOSYSTEM_BRANDS, WORKFLOW_STAGES } from './brands';
import { DEFAULT_CLIENTS } from './clients';
import { DEFAULT_JOURNAL_ARTICLES, JOURNAL_CATEGORIES } from './newsJournal';
import type {
  BrandCategoryEntity,
  CmsBrandEntity,
  CmsNewsArticle,
  CmsPublicData,
  EnquiryRecord,
  FeedbackEntity,
  NewsCategoryEntity,
  PageSeoRecord,
  SiteSettings,
} from '../types/cms';

export const DEFAULT_BRAND_CATEGORIES: BrandCategoryEntity[] = [
  { id: 'corporate', slug: 'corporate', label: 'Enterprise & Advisory', displayOrder: 1 },
  { id: 'creative', slug: 'creative', label: 'Marketing & Creative', displayOrder: 2 },
];

export const DEFAULT_NEWS_CATEGORIES: NewsCategoryEntity[] = JOURNAL_CATEGORIES.map((label, idx) => ({
  id: `news-cat-${idx + 1}`,
  slug: label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, ''),
  label,
  displayOrder: idx + 1,
}));

export const DEFAULT_FEEDBACKS: FeedbackEntity[] = [
  {
    id: 'fb-1',
    company: 'Spark Shift',
    quote:
      'Excellent service, very professional, and high-quality work. Highly recommend to anyone looking. Thank you!',
    author: 'Mr. Shanaka Jayawardana',
    role: 'Client Partner',
    initials: 'SJ',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'fb-2',
    company: 'Yuva Lens',
    quote:
      "I recently collaborated with Rewave for a video project under Yuva Lens, and I couldn't be more impressed with his work. From the initial planning to the final edit, the team at Rewave was highly professional, creative, and detail-oriented.",
    author: 'Mr. Yadhoshan Thamizharaci',
    role: 'Client Partner',
    initials: 'YT',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'fb-3',
    company: "Manda's Food",
    quote:
      'Rewave Studio provided an excellent service with great creativity and professionalism. Their team understood our requirements and delivered quality work on time. Highly recommended for anyone looking for reliable and creative marketing solutions!',
    author: 'Mrs. Tharuka Silva',
    role: 'Client Partner',
    initials: 'TS',
    displayOrder: 3,
    isActive: true,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  company: {
    name: '360 Management',
    legalName: '360 Management (Pvt) Ltd.',
    tagline: 'Solutions Beyond Boundaries',
    email: 'contact@360management.lk',
    address: 'No. 22/5, Biyagama Road, Kelaniya, Colombo, Sri Lanka',
    phone: '+94 78 989 8498',
    officeHours: 'Monday – Friday, 08:30 – 17:30 IST',
    copyrightText: '© 2026 Web design & development by NEXCEN | 360 Management (Pvt) Ltd. All rights reserved.',
    siteOrigin: 'https://360management.lk',
  },
  branding: {
    logoLightUrl: '/assets/logo/360_-_White_8ff03c21.png',
    logoDarkUrl: '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5.png',
    faviconUrl: '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5_e4752958.png',
  },
  homeHero: {
    headlineLine1: 'Solutions Beyond',
    headlineLine2: 'Boundaries',
    introParagraph:
      'We provide end-to-end management solutions that empower your people, streamline your operations and drive sustainable growth.',
    primaryCtaLabel: 'Explore Our Brands',
    secondaryCtaLabel: 'Watch our Story',
    heroImageUrl: '/assets/logo/Crimson_Gallery_of_Light__1__5e7c4d74.png',
    heroLogoUrl: '',
    heroVideoUrl: '',
  },
  watchStory: {
    eyebrow: '360 Management (Pvt) Ltd',
    title: 'Our Corporate Story',
    imageUrl: '/assets/logo/Driving_Continuous_Growth_Together__1__362dd15c.png',
    videoUrl: '',
    description:
      'Established in 2025, 360 Management (Pvt) Ltd. brings together specialized brands—Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka—to simplify operations and accelerate enterprise growth.',
    primaryCtaLabel: 'Explore Full Profile',
    secondaryCtaLabel: 'Read Who We Are',
  },
  whoWeAre: {
    headingPrefix: 'Who We',
    headingHighlight: 'Are',
    imageUrl: '/assets/logo/Driving_Continuous_Growth_Together__1__362dd15c.png',
    imageAlt: '360 Management Driving Continuous Growth Together analytics presentation',
    paragraphs: [
      'Established in 2025, 360 Management (Pvt) Ltd, is an integrated business management company bringing together four specialized brands: Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka.',
      'We specialize in providing comprehensive management solutions across Marketing, Finance, Administration, and Human Resources, combining traditional expertise with modern digital technologies. Our goal is to simplify business operations, improve organizational performance, and deliver effective solutions that meet our clients’ unique needs.',
      'At 360 Management, we believe in creating value through collaboration, innovation, and reliable management support, helping businesses operate smarter and grow with confidence.',
    ],
  },
  ecosystemSection: {
    title: 'Our Eco-System of Brands',
    description:
      'We provide integrated business solutions across marketing, administration, technology, finance, and human resources to streamline operations, strengthen performance, and drive sustainable business growth.',
  },
  whyChooseUs: {
    eyebrow: 'WHY CHOOSE US',
    title: 'More Than Management, We Build Partnerships',
    description:
      "With our industry experience, We've helped brands grow, connect and inspire through creative and strategic management solutions.",
    stats: [
      {
        id: 'stat-brands',
        value: '4',
        label: 'SPECIALISED BRANDS',
        autoBrandCount: true,
        displayOrder: 1,
      },
      {
        id: 'stat-clients',
        value: '50+',
        label: 'HAPPY CLIENTS',
        autoBrandCount: false,
        displayOrder: 2,
      },
      {
        id: 'stat-years',
        value: '3+',
        label: 'YEARS EXPERIENCE',
        autoBrandCount: false,
        displayOrder: 3,
      },
      {
        id: 'stat-projects',
        value: '40+',
        label: 'PROJECTS DELIVERED',
        autoBrandCount: false,
        displayOrder: 4,
      },
    ],
  },
  workflowSection: {
    eyebrow: 'OUR WORKFLOW',
    titleLine1: 'A Simple Process,',
    titleLine2: 'A Big Impact',
    description: 'We follow a proven process to turn Your ideas into power results.',
    steps: [
      {
        id: 'discover',
        step: '01',
        title: 'Discover',
        line1: 'Understand',
        line2: 'Your Goals',
        description: WORKFLOW_STAGES[0].description,
      },
      {
        id: 'plan',
        step: '02',
        title: 'Plan',
        line1: 'Create a',
        line2: 'Smart Strategy',
        description: WORKFLOW_STAGES[1].description,
      },
      {
        id: 'execute',
        step: '03',
        title: 'Execute',
        line1: 'Bring Ideas',
        line2: 'To Life',
        description: WORKFLOW_STAGES[2].description,
      },
      {
        id: 'grow',
        step: '04',
        title: 'Grow',
        line1: 'Achieve Greater',
        line2: 'Results',
        description: WORKFLOW_STAGES[3].description,
      },
    ],
  },
  clientsSection: {
    headingPrefix: 'OUR',
    headingHighlight: 'CLIENTS',
  },
  feedbacksSection: {
    title: 'FEEDBACKS',
  },
  enquiryForm: {
    eyebrow: 'LET’S BUILD YOUR FUTURE',
    heading: 'Ready to Take Your Business Beyond Boundaries?',
    cardTitle: "Let's Discuss Your Business Needs!",
    cardSubtitle:
      'Fill out the form below to connect with our management team and discover the right solutions to support your business growth.',
    submitLabel: 'SUBMIT YOUR REQUEST',
    recipientEmail: 'contact@360management.lk',
    requirementOptions: [
      'Marketing',
      'Technology',
      'Finance & Accounting',
      'Human Resources',
      'Administration',
      'Other',
    ],
  },
  whatsapp: {
    enabled: true,
    phoneNumber: '+94 78 989 8498',
    prefillMessage: 'Hello 360 Management, I would like to connect with your team.',
    bubbles: [
      'Call us or chat on WhatsApp!',
      'Need help growing your business?',
      'Talk to our 360° specialists',
      'Have a question? Message us now',
      "Let's discuss your next project",
    ],
    displayMs: 4200,
    pauseMs: 1600,
  },
  socials: [
    {
      id: 'social-linkedin',
      platform: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com',
      enabled: true,
    },
    {
      id: 'social-facebook',
      platform: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com',
      enabled: true,
    },
    {
      id: 'social-instagram',
      platform: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com',
      enabled: true,
    },
    {
      id: 'social-youtube',
      platform: 'youtube',
      label: 'YouTube',
      href: 'https://www.youtube.com',
      enabled: true,
    },
  ],
  pageHeroes: {
    news: {
      eyebrow: 'Corporate Briefings',
      title: 'News, Perspectives & Group Updates',
      subtitle:
        'Editorial briefings on operational governance, multi-brand execution, and digital modernization across the 360 Management group.',
      bannerImageUrl: '/assets/images/banner-news-editorial.jpg',
      bannerImageAlt:
        '360 Management corporate news and project briefing presentation room with dark glass architecture and red ambient lighting',
      focalPointClass: 'object-[70%_40%] md:object-center',
    },
    brands: {
      eyebrow: '360 Management Group',
      title: 'Our Ecosystem of Specialized Brands',
      subtitle:
        'Each division operates with specialized leadership and deep functional expertise while maintaining seamless coordination across the wider 360 Management group.',
      bannerImageUrl: '/assets/images/journal-corporate-overview.jpg',
      bannerImageAlt:
        '360 Management corporate headquarters atrium featuring basalt architecture and crimson illuminated glass',
      focalPointClass: 'object-center',
    },
    about: {
      eyebrow: 'About 360 Management',
      title: 'An Integrated Business Management Group Built for Modern Enterprises',
      subtitle:
        'Headquartered in Kelaniya, Sri Lanka, 360 Management (Pvt) Ltd. unites specialized operating brands under cohesive corporate oversight—delivering connected operational execution without vendor fragmentation.',
      bannerImageUrl: '/assets/images/banner-360-leadership.jpg',
      bannerImageAlt:
        '360 Management senior corporate leadership collaborating in an executive glass boardroom at dusk',
      focalPointClass: 'object-[72%_35%] md:object-center',
    },
    contact: {
      eyebrow: 'Corporate Desk',
      title: 'Connect With 360 Management',
      subtitle:
        'Reach our corporate management team in Kelaniya, Sri Lanka to discuss cross-brand capabilities or route your enquiry directly to a specialized operating division.',
      bannerImageUrl: '/assets/images/banner-services-consulting.jpg',
      bannerImageAlt: '360 Management corporate consultation desk',
      focalPointClass: 'object-center',
    },
    clients: {
      eyebrow: 'Client Ecosystem',
      title: 'Built on Trust, Governance, and Verified Partnerships',
      subtitle:
        'Explore the valued client organizations partnering with 360 Management across marketing, technology, finance, and human resources.',
      bannerImageUrl: '/assets/images/banner-360-leadership.jpg',
      bannerImageAlt: '360 Management client partnerships executive room',
      focalPointClass: 'object-center',
    },
  },
  aboutPage: {
    modelEyebrow: 'Corporate Model',
    modelTitlePrefix: 'Simplifying Complexity Through',
    modelTitleHighlight: 'Unified Governance',
    modelDescription:
      'Organizations achieve stronger momentum when marketing, technology, financial controls, and talent acquisition work in concert.',
    purposeTitle: 'Our Purpose',
    purposeBody:
      'Provide dependable, cross-functional management support that simplifies operations and enables sustainable commercial growth.',
    structureTitle: 'Our Structure',
    structureBody:
      'Distinct operating brands with deep domain focus, backed by shared strategic coordination at the group level.',
    standardTitle: 'Our Standard',
    standardBody:
      'Transparent reporting, clear milestones, and long-term accountability across every client engagement.',
    teamMembers: [
      {
        id: 'team-1',
        fullName: 'Group Executive Board',
        title: 'Strategic Governance & Direction',
        division: 'Group Executive Board',
        displayOrder: 1,
        isActive: true,
      },
      {
        id: 'team-2',
        fullName: 'Operations & Finance Directorate',
        title: 'Corporate Operations & Financial Controls',
        division: 'Corporate Operations & Finance',
        displayOrder: 2,
        isActive: true,
      },
      {
        id: 'team-3',
        fullName: 'Technology & Creative Directorate',
        title: 'Digital & Brand Execution Leads',
        division: 'Technology & Creative Divisions',
        displayOrder: 3,
        isActive: true,
      },
    ],
  },
};

export const DEFAULT_PAGE_SEO: PageSeoRecord[] = [
  {
    id: 'seo-home',
    routePath: '/',
    pageLabel: 'Home Page',
    metaTitle: '360 Management | Solutions Beyond Boundaries',
    metaDescription:
      '360 Management (Pvt) Ltd. provides integrated business management solutions across technology, marketing, finance, administration, and human resources.',
    ogTitle: '360 Management | Solutions Beyond Boundaries',
    ogDescription:
      'Integrated business management group uniting Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka.',
    ogImageUrl: '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5.png',
    keywords: '360 Management, Sri Lanka business management, Rewave Studio, NEXCEN, BizFin Corporate, Hire Now Lanka',
    canonicalPath: '/',
    robots: 'index, follow',
  },
  {
    id: 'seo-news',
    routePath: '/news',
    pageLabel: 'News & Journal Page',
    metaTitle: 'News & Insights | 360 Management',
    metaDescription:
      'Official 360 Management Corporate News & Briefings across marketing, technology, finance, and human resources.',
    ogTitle: 'News & Insights | 360 Management',
    ogDescription:
      'Editorial briefings on operational governance, multi-brand execution, and digital modernization.',
    ogImageUrl: '/assets/images/banner-news-editorial.jpg',
    keywords: '360 Management news, corporate briefings, Sri Lanka enterprise insights',
    canonicalPath: '/news',
    robots: 'index, follow',
  },
  {
    id: 'seo-brands',
    routePath: '/brands',
    pageLabel: 'Brands Directory Page',
    metaTitle: 'Our Ecosystem of Brands | 360 Management',
    metaDescription:
      'Explore the specialized brands within 360 Management: Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka.',
    ogTitle: 'Our Ecosystem of Brands | 360 Management',
    ogDescription:
      'Specialized operating brands for marketing, technology, corporate finance, and human resources.',
    ogImageUrl: '/assets/images/journal-corporate-overview.jpg',
    keywords: 'Rewave Studio, NEXCEN, BizFin Corporate, Hire Now Lanka, 360 Management brands',
    canonicalPath: '/brands',
    robots: 'index, follow',
  },
  {
    id: 'seo-about',
    routePath: '/about',
    pageLabel: 'About Us Page',
    metaTitle: 'About Us | 360 Management',
    metaDescription:
      'Discover 360 Management (Pvt) Ltd., our integrated corporate model, vision, governance principles, and brand ecosystem in Kelaniya, Sri Lanka.',
    ogTitle: 'About Us | 360 Management',
    ogDescription:
      'Headquartered in Kelaniya, Sri Lanka, 360 Management unites specialized operating brands under cohesive corporate oversight.',
    ogImageUrl: '/assets/images/banner-360-leadership.jpg',
    keywords: 'About 360 Management, Kelaniya corporate management group, Sri Lanka',
    canonicalPath: '/about',
    robots: 'index, follow',
  },
  {
    id: 'seo-contact',
    routePath: '/contact',
    pageLabel: 'Contact Page',
    metaTitle: 'Contact Us | 360 Management',
    metaDescription:
      'Contact 360 Management (Pvt) Ltd. in Kelaniya, Sri Lanka or submit a corporate enquiry to contact@360management.lk.',
    ogTitle: 'Contact Us | 360 Management',
    ogDescription:
      'Connect with our corporate management desk in Kelaniya, Sri Lanka.',
    ogImageUrl: '/assets/images/banner-services-consulting.jpg',
    keywords: 'Contact 360 Management, Kelaniya Colombo, corporate enquiry',
    canonicalPath: '/contact',
    robots: 'index, follow',
  },
  {
    id: 'seo-clients',
    routePath: '/clients',
    pageLabel: 'Clients Page',
    metaTitle: 'Our Clients & Partnerships | 360 Management',
    metaDescription:
      'Explore the valued client organizations partnering with 360 Management across marketing, technology, finance, and human resources.',
    ogTitle: 'Our Clients & Partnerships | 360 Management',
    ogDescription: 'Trusted enterprise partnerships across Sri Lanka.',
    ogImageUrl: '/assets/images/banner-360-leadership.jpg',
    keywords: '360 Management clients, corporate partnerships Sri Lanka',
    canonicalPath: '/clients',
    robots: 'index, follow',
  },
];

export function buildDefaultCmsBrands(): CmsBrandEntity[] {
  return ECOSYSTEM_BRANDS.map((brand) => ({
    ...brand,
    categoryId: brand.brandGroup,
    seo: {
      metaTitle: `${brand.name} — ${brand.shortCategory} | 360 Management`,
      metaDescription: `${brand.name} is a specialized operating brand of 360 Management delivering ${brand.shortCategory.toLowerCase()}. ${brand.summary}`,
      canonicalPath: `/brands/${brand.slug}`,
      ogImageUrl: brand.bannerImage.src,
      robots: 'index, follow',
    },
  }));
}

export function buildDefaultCmsNews(): CmsNewsArticle[] {
  return DEFAULT_JOURNAL_ARTICLES.map((article) => ({
    ...article,
    isPublished: true,
    seo: {
      metaTitle: `${article.title} | 360 Management Journal`,
      metaDescription: article.shortIntro,
      canonicalPath: `/news/${article.slug}`,
      ogImageUrl: article.coverImage.src,
      robots: 'index, follow',
    },
  }));
}

export function buildDefaultPublicCmsData(): CmsPublicData {
  return {
    settings: JSON.parse(JSON.stringify(DEFAULT_SITE_SETTINGS)) as SiteSettings,
    brandCategories: JSON.parse(JSON.stringify(DEFAULT_BRAND_CATEGORIES)) as BrandCategoryEntity[],
    brands: buildDefaultCmsBrands(),
    newsCategories: JSON.parse(JSON.stringify(DEFAULT_NEWS_CATEGORIES)) as NewsCategoryEntity[],
    news: buildDefaultCmsNews(),
    clients: JSON.parse(JSON.stringify(DEFAULT_CLIENTS)),
    feedbacks: JSON.parse(JSON.stringify(DEFAULT_FEEDBACKS)) as FeedbackEntity[],
    pageSeo: JSON.parse(JSON.stringify(DEFAULT_PAGE_SEO)) as PageSeoRecord[],
    updatedAtIso: new Date().toISOString(),
  };
}

export const DEFAULT_SEED_ENQUIRIES: EnquiryRecord[] = [];
