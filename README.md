# Review Free

## Overview

Review Free is a web application that allows users to generate quizzes from uploaded files. It's built with Next.js and uses AI to automatically create questions.

## Features

- **File Upload**: Upload files in various formats (pptx, docx, excel, pdf).
- **AI-Powered Quiz Generation**: Automatically creates multiple-choice and true/false questions from the uploaded content.
- **Manual Quiz Creation**: Build your quiz question by question, with full control over the content.
- **Interactive Quiz Taking**: A user-friendly interface for taking quizzes.
- **Score Tracking**: Get immediate feedback on your answers and track your scores.
- **Review Mode**: Review your answers and see the correct solutions.
- **Quiz Sharing**: Share quizzes with others via a link.
- **Temporary Storage**: Quizzes are available for one week and then automatically deleted.

## Technologies Used

- [Next.js](https://nextjs.org/) - React framework for building server-side rendered and static web applications.
- [Genkit](https://firebase.google.com/docs/genkit) - Open-source framework to build AI-powered features.
- [Radix UI](https://www.radix-ui.com/) - Unstyled, accessible UI components.
- [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework.
- [TypeScript](https://www.typescriptlang.org/) - Typed superset of JavaScript.

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js
- npm

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/your_username_/Project-Name.git
   ```
2. Install NPM packages
   ```sh
   npm install
   ```
3. Run the development server
    ```sh
    npm run dev
    ```

## Deployment with Vercel

Follow these steps to deploy your application to Vercel.

### 1. Push to GitHub

Create a new repository on [GitHub](https://github.com/new) and push your code to it.

### 2. Set Up Vercel

1.  Create an account on [Vercel](https://vercel.com/signup).
2.  From your Vercel dashboard, click "Add New..." -> "Project".
3.  Import the GitHub repository you just created.
4.  In the "Configure Project" screen, expand the "Environment Variables" section. Add a new variable:
    -   **Name**: `GEMINI_API_KEY`
    -   **Value**: Your Google AI API key. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).
5.  Click "Deploy". Vercel will automatically detect that this is a Next.js project, build it, and deploy it.

## Usage

You can start by creating a quiz in one of two ways:
1.  **AI-Generated Quiz**: Upload a file, and the app will automatically generate a quiz for you.
2.  **Manual Quiz**: Create a quiz from scratch, adding your own questions and answers.

## Project Structure

```
.
├── content/        quiz question files (editor guide: content/README.md)
├── docs/           project documentation
├── public/         background music
├── scripts/        quiz check and upload script
├── src/
│   ├── app/        pages and server actions
│   ├── components/ layout, quiz, quiz-editor, illustrations, ui
│   ├── hooks/
│   ├── lib/        quiz, database, documents, config
│   └── ai/         AI generation (disabled for now)
├── UPDATE_LOG.txt
├── package.json
└── next.config.ts
```

Details are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Record every change in `UPDATE_LOG.txt`.

## Changelog

All notable changes to this project will be documented in this file.

## Troubleshooting

If you encounter any issues, please check the browser's developer console for errors or open an issue on GitHub.

## Acknowledgments

- Hat tip to anyone whose code was used
- Inspiration
- Nooby
- DT
- Firelink
- SBBC PC
- To my dog and cat

## License

Distributed under the MIT License. See `LICENSE` for more information.
