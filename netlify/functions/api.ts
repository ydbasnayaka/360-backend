import express from 'express';
import serverless from 'serverless-http';
import { createApiApp } from '../../server/createApp';

/**
 * Normalizes Netlify Function path prefixes so Express always matches `/api/*` and `/sitemap.xml`
 * regardless of whether Netlify passes `/api/...`, `/.netlify/functions/api/...`, or `/.netlify/functions/api/api/...`.
 */
export function normalizeNetlifyFunctionUrl(rawUrl: string): string {
  let url = rawUrl || '/';
  if (url.startsWith('/.netlify/functions/api')) {
    url = url.slice('/.netlify/functions/api'.length) || '/';
  }
  if (url.startsWith('/api/api/')) {
    url = url.slice('/api'.length);
  }
  if (!url.startsWith('/api') && !url.startsWith('/sitemap.xml')) {
    url = `/api${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return url;
}

const wrapper = express();
wrapper.disable('x-powered-by');
wrapper.use((req, _res, next) => {
  req.url = normalizeNetlifyFunctionUrl(req.url);
  next();
});
wrapper.use(createApiApp());

export const handler = serverless(wrapper, {
  binary: [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/octet-stream',
    'image/*',
    'multipart/form-data',
  ],
});
