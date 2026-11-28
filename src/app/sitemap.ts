import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config/site';
import { getAllQuizzes } from '@/lib/database/quiz-repository';

// Read when requested, so new and deleted quizzes are always correct.
export const dynamic = 'force-dynamic';

/** The pages search engines should know about, served at /sitemap.xml. Edit pages are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const quizzes = await getAllQuizzes();

  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/quizzes` },
    ...quizzes.map(quiz => ({ url: `${SITE_URL}/quiz/${quiz.id}` })),
  ];
}
