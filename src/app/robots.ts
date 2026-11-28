import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config/site';

/** Served at /robots.txt. This only guides search engines; it does not protect any page. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/quiz/*/edit', '/quiz/*/results'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
