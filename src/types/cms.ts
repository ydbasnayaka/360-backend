import type { BrandEntity } from '../data/brands';
import type { ClientEntity } from '../data/clients';
import type { JournalArticle } from '../data/newsJournal';

export interface SeoFields {
  metaTitle?: string;
  metaDescription?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  keywords?: string;
  canonicalPath?: string;
  robots?: string;
}

export interface PageSeoRecord extends SeoFields {
  id: string;
  routePath: string;
  pageLabel: string;
}

export interface BrandCategoryEntity {
  id: string;
  slug: string;
  label: string;
  displayOrder: number;
}

export interface NewsCategoryEntity {
  id: string;
  slug: string;
  label: string;
  displayOrder: number;
}

export interface CmsBrandEntity extends BrandEntity {
  categoryId: string;
  seo?: SeoFields;
}

export interface CmsNewsArticle extends Omit<JournalArticle, 'category'> {
  category: string;
  logoUrl?: string;
  isPublished: boolean;
  seo?: SeoFields;
}

export interface FeedbackEntity {
  id: string;
  company: string;
  quote: string;
  author: string;
  role: string;
  initials: string;
  avatarUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface StatBarItem {
  id: string;
  value: string;
  label: string;
  autoBrandCount?: boolean;
  displayOrder: number;
}

export interface WorkflowStepConfig {
  id: string;
  step: string;
  title: string;
  line1: string;
  line2: string;
  description: string;
}

export type SocialPlatform =
  | 'linkedin'
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'twitter'
  | 'tiktok'
  | 'website';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  href: string;
  enabled: boolean;
}

export interface TeamMemberEntity {
  id: string;
  fullName: string;
  title: string;
  division: string;
  photoUrl?: string;
  bio?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface PageHeroConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  bannerImageUrl: string;
  bannerImageAlt: string;
  focalPointClass: string;
  logoOverlayUrl?: string;
}

export interface SiteSettings {
  company: {
    name: string;
    legalName: string;
    tagline: string;
    email: string;
    address: string;
    phone: string;
    officeHours: string;
    copyrightText: string;
    siteOrigin: string;
  };
  branding: {
    logoLightUrl: string;
    logoDarkUrl: string;
    faviconUrl: string;
  };
  homeHero: {
    headlineLine1: string;
    headlineLine2: string;
    introParagraph: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    heroImageUrl: string;
    heroLogoUrl: string;
    heroVideoUrl: string;
  };
  watchStory: {
    eyebrow: string;
    title: string;
    imageUrl: string;
    videoUrl: string;
    description: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
  };
  whoWeAre: {
    headingPrefix: string;
    headingHighlight: string;
    imageUrl: string;
    imageAlt: string;
    paragraphs: string[];
  };
  ecosystemSection: {
    title: string;
    description: string;
  };
  whyChooseUs: {
    eyebrow: string;
    title: string;
    description: string;
    stats: StatBarItem[];
  };
  workflowSection: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    steps: WorkflowStepConfig[];
  };
  clientsSection: {
    headingPrefix: string;
    headingHighlight: string;
  };
  feedbacksSection: {
    title: string;
  };
  enquiryForm: {
    eyebrow: string;
    heading: string;
    cardTitle: string;
    cardSubtitle: string;
    submitLabel: string;
    recipientEmail: string;
    requirementOptions: string[];
  };
  whatsapp: {
    enabled: boolean;
    phoneNumber: string;
    prefillMessage: string;
    bubbles: string[];
    displayMs: number;
    pauseMs: number;
  };
  socials: SocialLinkItem[];
  pageHeroes: {
    news: PageHeroConfig;
    brands: PageHeroConfig;
    about: PageHeroConfig;
    contact: PageHeroConfig;
    clients: PageHeroConfig;
  };
  aboutPage: {
    modelEyebrow: string;
    modelTitlePrefix: string;
    modelTitleHighlight: string;
    modelDescription: string;
    purposeTitle: string;
    purposeBody: string;
    structureTitle: string;
    structureBody: string;
    standardTitle: string;
    standardBody: string;
    teamMembers: TeamMemberEntity[];
  };
}

export type EnquiryStatus = 'new' | 'in_progress' | 'resolved' | 'archived';

export interface EnquiryRecord {
  id: string;
  referenceId: string;
  fullName: string;
  companyName: string;
  corporateEmail: string;
  phoneNumber: string;
  interestedService: string;
  message: string;
  status: EnquiryStatus;
  notes: string;
  source: string;
  submittedAtIso: string;
  updatedAtIso: string;
}

export interface CmsPublicData {
  settings: SiteSettings;
  brandCategories: BrandCategoryEntity[];
  brands: CmsBrandEntity[];
  newsCategories: NewsCategoryEntity[];
  news: CmsNewsArticle[];
  clients: ClientEntity[];
  feedbacks: FeedbackEntity[];
  pageSeo: PageSeoRecord[];
  updatedAtIso: string;
}

export interface CmsAdminData extends CmsPublicData {
  enquiries: EnquiryRecord[];
}

export interface MediaAssetItem {
  url: string;
  name: string;
  folder: string;
}
