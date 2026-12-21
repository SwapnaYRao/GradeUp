import { getCollection } from 'astro:content';

export async function GET({ site }: { site: URL }) {
  const work = await getCollection('work');
  const paths = ['/', '/what-we-do/', '/approach/', '/work/', '/about/', '/contact/', '/privacy/', ...work.map((w) => `/work/${w.id}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${new URL(p, site)}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
