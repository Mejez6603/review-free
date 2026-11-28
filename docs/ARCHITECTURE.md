# Project Architecture

Review Free is a Next.js (App Router) application that stores quizzes in Firebase Firestore.

## Top level

| Path | What it holds |
|---|---|
| `src/` | Application source code |
| `content/` | Quiz question files for editors (see [content/README.md](../content/README.md)) |
| `scripts/` | Maintenance scripts run from a computer, not by the website |
| `public/` | Files served as they are: background music, header logo (`logo/mark.png`), splash picture |
| `docs/` | Project documentation; `docs/images/` holds the README pictures |
| `LICENSE.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` | License, contributor guide, behavior rules, reporting security problems |
| `firestore.rules` | Database security rules, published by hand in the Firebase console |
| `UPDATE_LOG.txt` | Record of changes to the project |

## Source code (`src/`)

| Path | What it holds |
|---|---|
| `app/` | Pages and server actions, plus the website icons (`icon.png`, `apple-icon.png`, `favicon.ico`) and the link preview picture. **Folder names here become web addresses**, so renaming them changes links people have saved. |
| `components/layout/` | Site header and About button |
| `components/quiz/` | Taking a quiz, results, sharing and quiz card actions |
| `components/quiz-editor/` | Creating, importing and editing quizzes |
| `components/illustrations/` | Animated mascots: `mascot-stage.tsx` is the shared design; the other files hold each group and the quiz reactions |
| `components/ui/` | Reusable interface building blocks (shadcn/ui; keep the original names) |
| `lib/quiz/` | Quiz rules: data types, validation, scoring, filtering, importing, edit keys |
| `lib/database/` | Firebase connection and all quiz reading and writing |
| `lib/documents/` | Reading uploaded documents and upload size limits |
| `lib/config/` | Feature switches, such as AI generation (currently off), and the website name, address and description |
| `lib/splash/` | The studio logo animation shown when the website is opened |
| `lib/feedback/` | Sending feedback and question reports through Web3Forms |
| `lib/hooks/` | Shared React hooks |
| `lib/` (other files) | General helpers |
| `ai/` | AI quiz generation (disabled for now) |

## How the parts connect

1. A page in `app/` shows components from `components/`.
2. Components that save or delete call server actions in `app/actions.ts`.
3. Server actions validate with `lib/quiz/` and save through `lib/database/quiz-repository.ts`.
4. Pages that only display data read through the same repository file.

## Naming conventions

- File and folder names use lowercase words joined by hyphens: `quiz-editor-form.tsx`.
- A file is named after what it does. Its folder says which area it belongs to.
- React components use PascalCase inside the file: `QuizEditorForm`.
- Import with the `@/` alias, for example `@/lib/quiz/scoring`.
