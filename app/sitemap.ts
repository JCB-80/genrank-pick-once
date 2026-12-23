import type { MetadataRoute } from 'next';
import { snapshot } from '@/lib/snapshot';
import { SCENARIOS } from '@/lib/scenarios';
import { absoluteUrl, brandPath, categoryPath, pickPath } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date(snapshot.builtAt);
  const urls: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: built, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/about/'), lastModified: built, changeFrequency: 'monthly', priority: 0.4 },
  ];
  for (const sc of SCENARIOS) {
    urls.push({ url: absoluteUrl(pickPath(sc.key)), lastModified: built, changeFrequency: 'weekly', priority: 0.8 });
    for (const b of sc.budgets) {
      urls.push({ url: absoluteUrl(pickPath(sc.key, b)), lastModified: built, changeFrequency: 'weekly', priority: 0.9 });
    }
  }
  for (const key of Object.keys(snapshot.categories)) {
    urls.push({ url: absoluteUrl(categoryPath(key)), lastModified: built, changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const slug of Object.keys(snapshot.brands)) {
    urls.push({ url: absoluteUrl(brandPath(slug)), lastModified: built, changeFrequency: 'weekly', priority: 0.7 });
  }
  return urls;
}
