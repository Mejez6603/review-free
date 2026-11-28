// Website name, address and description, used for browser tabs and link previews.
export const SITE_NAME = 'Review Free';
export const SITE_URL = 'https://review-free.vercel.app';
export const SITE_DESCRIPTION =
  'Free practice quizzes for exams and school. Take, create and share quizzes with leaderboards. No sign-up needed.';

/** The picture shown when a link is shared. It is drawn by src/app/opengraph-image.tsx. */
export const SHARE_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}: free practice quizzes for exams and school`,
};
