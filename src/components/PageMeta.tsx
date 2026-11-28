import { useEffect } from 'react';
import { useCms } from '../context/CmsContext';
import type { SeoFields } from '../types/cms';
import { resolveSeoMeta, stripSitePrefix } from '../utils/cmsHelpers';

interface PageMetaProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  seo?: SeoFields;
  structuredData?: Record<string, unknown>;
}

function upsertMetaTag(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export const PageMeta: React.FC<PageMetaProps> = ({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImage,
  seo,
  structuredData,
}) => {
  const { cms } = useCms();

  useEffect(() => {
    const routePath = stripSitePrefix(canonicalPath ?? window.location.pathname);
    const resolved = resolveSeoMeta(
      routePath,
      { title, description, ogImage, canonicalPath: routePath },
      cms.pageSeo,
      seo
    );

    const companyName = cms.settings.company.name || '360 Management';
    const fullTitle = resolved.title.includes(companyName)
      ? resolved.title
      : `${resolved.title} | ${companyName}`;
    document.title = fullTitle;

    const origin =
      (cms.settings.company.siteOrigin || '').replace(/\/+$/, '') ||
      (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') ||
      window.location.origin;

    const canonicalUrl = `${origin}${resolved.canonicalPath}`;

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    upsertMetaTag('name', 'description', resolved.description);
    upsertMetaTag('name', 'robots', resolved.robots);
    if (resolved.keywords) {
      upsertMetaTag('name', 'keywords', resolved.keywords);
    }

    upsertMetaTag('property', 'og:title', resolved.ogTitle || fullTitle);
    upsertMetaTag('property', 'og:description', resolved.ogDescription || resolved.description);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', resolved.ogTitle || fullTitle);
    upsertMetaTag('name', 'twitter:description', resolved.ogDescription || resolved.description);

    if (resolved.ogImage) {
      const fullImageUrl = resolved.ogImage.startsWith('http')
        ? resolved.ogImage
        : `${origin}${resolved.ogImage}`;
      upsertMetaTag('property', 'og:image', fullImageUrl);
    }

    const scriptId = 'page-level-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (structuredData) {
      const scriptEl = existingScript ?? document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.setAttribute('type', 'application/ld+json');
      scriptEl.textContent = JSON.stringify(structuredData);
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, canonicalPath, ogType, ogImage, seo, structuredData, cms.pageSeo, cms.settings.company.name, cms.settings.company.siteOrigin]);

  return null;
};
