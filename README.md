# Review Free

Free practice quizzes for exams and school.

Live website: <https://review-free.vercel.app/>

## Overview

Review Free lets anyone take, create and share quizzes in the browser, with no sign-up. It's built with Next.js and stores quizzes in Firebase Firestore.

AI quiz generation from documents is built in but **currently turned off** because of usage limits. Quizzes can be created by hand or imported from a spreadsheet.

The included quizzes are practice questions, not official exam items. Check answers against official sources.

## Features

- **Take quizzes**: Multiple choice, true or false, and identification (typed answers). Questions and choices are shuffled, and an unfinished quiz is remembered after a page refresh.
- **20-question round**: A shorter session of random questions for quizzes with more than 20. Round scores don't go on the leaderboard.
- **Answer explanations**: A quiz creator can add an optional explanation to any question. It appears after the answer is checked and in the results review.
- **Review mistakes**: See the correct answers, then retry only the questions you missed.
- **Leaderboards**: Full-quiz results are ranked by score, then time.
- **Create quizzes**: Type questions one by one, or import them from Excel, CSV or pasted text.
- **Edit your quizzes**: The browser that created a quiz keeps its private edit key. Use "Copy Edit Link" to edit from another device. Anyone can duplicate a quiz into their own copy.
- **Find and share**: Search by title, subject or tag, and share a quiz by link or QR code.
- **Feedback and reports**: Visitors can send feedback or report a question without using their own email app. Name and email are optional.

## Technologies Used

- [Next.js](https://nextjs.org/) and [React](https://react.dev/): the web application
- [TypeScript](https://www.typescriptlang.org/): typed JavaScript
- [Firebase Firestore](https://firebase.google.com/docs/firestore): quiz and leaderboard storage
- [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/) and [shadcn/ui](https://ui.shadcn.com/): styling and interface parts
- [Web3Forms](https://web3forms.com/): delivers feedback and question reports by email
- [Genkit](https://genkit.dev/): AI quiz generation (turned off for now)

## Getting Started

### Prerequisites

- Node.js 18.18 or newer
- npm

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/Mejez6603/review-free.git
   cd review-free
   ```
2. Install the packages
   ```sh
   npm install
   ```
3. Run the development server, then open <http://localhost:9002>
   ```sh
   npm run dev
   ```
4. Before pushing changes, check for code errors
   ```sh
   npm run typecheck
   ```

**Careful:** the Firebase settings are in `src/lib/database/firebase-client.ts` and point to the live database. Anything you create, change or delete while testing on your computer changes the real website. To use your own database, replace those settings with your Firebase project's.

## Database Rules

`firestore.rules` protects quizzes so only someone with a quiz's edit key can change or delete it. Vercel does not publish this file. After changing it, copy it into the Firebase console (Firestore Database, then Rules) and press **Publish**.

## Security Headers

`next.config.ts` tells the browser what the site may load. If you add an outside service, such as a script, font, picture, API, analytics or embedded video, add its address to the Content-Security-Policy list there. Otherwise the browser blocks it.

## Deployment with Vercel

This project is connected to Vercel, so pushing to the `main` branch updates the live website.

To deploy your own copy:

1. Push the code to your own GitHub repository.
2. In Vercel, choose "Add New..." then "Project", and import that repository.
3. Click "Deploy".
4. Set up your own Firebase project, publish `firestore.rules` to it, and put its settings in `src/lib/database/firebase-client.ts`.
5. Change the website address in `src/lib/config/site.ts` (used by link previews).
6. Replace the Web3Forms access key in `src/lib/feedback/web3forms.ts` with your own, or messages will go to the original owner.

A `GEMINI_API_KEY` environment variable is only needed if AI generation is turned back on in `src/lib/config/feature-flags.ts`. You can get a key from [Google AI Studio](https://aistudio.google.com/app/apikey).

## Project Structure

```
.
├── content/        quiz question files (editor guide: content/README.md)
├── docs/           project documentation
├── public/         background music and splash logo
├── scripts/        quiz check and upload script
├── src/
│   ├── app/        pages and server actions
│   ├── components/ layout, quiz, quiz-editor, illustrations, ui
│   ├── lib/        quiz, database, documents, feedback, config, hooks
│   └── ai/         AI generation (turned off for now)
├── firestore.rules
├── UPDATE_LOG.txt
├── package.json
└── next.config.ts
```

Details are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Changelog

All changes are recorded in [UPDATE_LOG.txt](UPDATE_LOG.txt). Add an entry after every change.

## Troubleshooting

If something goes wrong, check the browser's developer console for errors, use the Feedback tab on the website, or open an issue on GitHub.

## Acknowledgments

- Hat tip to anyone whose code was used
- Inspiration
- Nooby
- DT
- Firelink
- SBBC PC
- To my dog and cat

## License

Distributed under the MIT License.
