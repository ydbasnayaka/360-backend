import React from 'react';
import { resolvePublicSitePath } from '../utils/cmsHelpers';

export interface PageLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

/**
 * Standard document navigation anchor used for SEO-indexed pages, brands, and news articles.
 * Automatically routes public links under `/site/*` so both standalone visits and the embedded
 * CMS Web Preview iframe stay inside the public website without colliding with the root CMS (`/`).
 */
export const PageLink: React.FC<PageLinkProps> = ({ to, children, ...rest }) => {
  return (
    <a href={resolvePublicSitePath(to)} {...rest}>
      {children}
    </a>
  );
};
