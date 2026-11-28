import type {Metadata} from 'next';
import './globals.css';
import { AppHeader } from '@/components/layout/app-header';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { AI_GENERATION_ENABLED } from '@/lib/config/feature-flags';

export const metadata: Metadata = {
  title: 'Review Free',
  description: 'Turn any document into an interactive quiz in seconds.',
};

// Embed README content directly to avoid filesystem access on the server
const readmeContent = `# Review Free: Your Personal AI Quiz Generator

## What is Review Free?

Review Free is a modern web application designed to revolutionize your study and review sessions. Have you ever wished you could quickly test your knowledge on a document, a presentation, or lecture notes? Review Free makes this possible. By simply uploading a file, you can leverage the power of Artificial Intelligence to instantly generate an interactive quiz. This tool is perfect for students, educators, and professionals who need an efficient way to reinforce learning and assess comprehension.

Our platform is built for ease of use, allowing you to go from document to interactive quiz in just a few clicks. You also have the flexibility to create quizzes manually, giving you complete control over the questions and answers.

## Core Features

-   **AI-Powered Quiz Generation**${AI_GENERATION_ENABLED ? '' : ' _(temporarily unavailable)_'}: This is the heart of Review Free. Upload your study materials in various formats (\`.pptx\`, \`.docx\`, \`.xlsx\`, \`.pdf\`), and our advanced AI will analyze the content and automatically create a set of relevant multiple-choice and true/false questions. It saves you hours of work and helps you focus on what's important: learning.

-   **Manual Quiz Creation & Editing**: For those who prefer a hands-on approach, our intuitive editor allows you to build quizzes from scratch. You can write your own questions, define multiple-choice options, set the correct answers, and craft true/false statements. You can also edit any quiz, whether it was created manually or by the AI.

-   **Interactive & Engaging Quiz Experience**: Taking a quiz is designed to be a smooth and engaging experience. Our clean interface provides instant feedback, showing you which answers were correct and which were not. This immediate reinforcement helps solidify your knowledge.

-   **Performance Tracking & Leaderboards**: See how you stack up! After completing a quiz, you'll see your score and a summary of your performance. For every quiz, there's a leaderboard that ranks all participants by score and speed, adding a fun, competitive edge to your study sessions.

-   **Review Mode**: Learning from your mistakes is crucial. The results page includes a detailed review section where you can go through each question, see your answer, and check the correct answer.

-   **Easy Sharing**: Want to challenge your friends or share a quiz with your students? Every quiz has a unique link that you can easily copy and share.

-   **Temporary by Design**: To keep things fresh and focused, all quizzes and their results are automatically deleted after one week. This ensures that the platform remains clutter-free and encourages timely review.

## The Technology Behind Review Free

Review Free is built using a stack of modern, powerful, and scalable technologies:

-   **Next.js**: The application is built with the Next.js React framework, enabling a fast, server-rendered user experience. We use the latest App Router for optimized performance and a clean project structure.

-   **Genkit (with Google's Gemini AI)**: The AI magic is powered by Genkit, an open-source framework from Google that helps us integrate powerful generative AI models like Gemini. This is what reads your documents and creates the quiz questions.

-   **Firebase Firestore**: To ensure your quizzes are saved and accessible anywhere, we use Firebase Firestore as our database. It's a scalable, real-time NoSQL database that works seamlessly with our serverless Vercel deployment.

-   **ShadCN UI & Tailwind CSS**: The user interface is crafted with ShadCN UI, a set of beautifully designed and accessible components, and styled with Tailwind CSS, a utility-first CSS framework that allows for rapid and consistent design.

-   **TypeScript**: The entire codebase is written in TypeScript, which helps us write safer, more maintainable code by adding static types to JavaScript.

-   **Vercel**: The application is deployed on Vercel, a platform optimized for hosting Next.js applications. It provides automatic deployments, global CDN, and serverless functions to run our backend logic.
`;


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased flex flex-col min-h-svh", "bg-background")}>
        <AppHeader readmeContent={readmeContent} />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
