'use client';

export function AboutDialogContent() {
  return (
    <div className="space-y-6 text-sm text-foreground">
      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Overview</h2>
        <p className="text-muted-foreground">
          Review Free is a web application that allows users to generate quizzes from uploaded files. It's built with
          Next.js and uses AI to automatically create questions.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Features</h2>
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
          <li>
            <strong>File Upload</strong>: Upload files in various formats (pptx, docx, excel, pdf).
          </li>
          <li>
            <strong>AI-Powered Quiz Generation</strong>: Automatically creates multiple-choice and true/false questions
            from the uploaded content.
          </li>
          <li>
            <strong>Manual Quiz Creation</strong>: Build your quiz question by question, with full control over the
            content.
          </li>
          <li><strong>Interactive Quiz Taking</strong>: A user-friendly interface for taking quizzes.</li>
          <li><strong>Score Tracking</strong>: Get immediate feedback on your answers and track your scores.</li>
          <li><strong>Review Mode</strong>: Review your answers and see the correct solutions.</li>
          <li><strong>Quiz Sharing</strong>: Share quizzes with others via a link.</li>
          <li><strong>Temporary Storage</strong>: Quizzes are available for one week and then automatically deleted.</li>
        </ul>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Technologies Used</h2>
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
          <li><a href="https://nextjs.org/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Next.js</a> - React framework for building server-side rendered and static web applications.</li>
          <li><a href="https://firebase.google.com/docs/genkit" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Genkit</a> - Open-source framework to build AI-powered features.</li>
          <li><a href="https://www.radix-ui.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Radix UI</a> - Unstyled, accessible UI components.</li>
          <li><a href="https://tailwindcss.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Tailwind CSS</a> - A utility-first CSS framework.</li>
          <li><a href="https://www.typescriptlang.org/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">TypeScript</a> - Typed superset of JavaScript.</li>
        </ul>
      </div>
      
       <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Getting Started</h2>
        <p className="text-muted-foreground mb-2">
          To get a local copy up and running, follow these simple steps.
        </p>
        <h3 className="font-semibold mb-1">Prerequisites</h3>
        <ul className="list-disc pl-5 text-muted-foreground">
            <li>Node.js</li>
            <li>npm</li>
        </ul>
        <h3 className="font-semibold mt-4 mb-1">Installation</h3>
        <pre className="bg-muted p-4 rounded-md text-xs overflow-x-auto">
          <code>
{`1. Clone the repo
   git clone https://github.com/your_username_/Project-Name.git

2. Install NPM packages
   npm install

3. Run the development server
   npm run dev`}
          </code>
        </pre>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Usage</h2>
        <p className="text-muted-foreground">
          You can start by creating a quiz in one of two ways:
        </p>
         <ul className="list-decimal pl-5 mt-2 space-y-1 text-muted-foreground">
            <li><strong>AI-Generated Quiz</strong>: Upload a file, and the app will automatically generate a quiz for you.</li>
            <li><strong>Manual Quiz</strong>: Create a quiz from scratch, adding your own questions and answers.</li>
        </ul>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Project Structure</h2>
        <pre className="bg-muted p-4 rounded-md text-xs overflow-x-auto">
          <code>
{`.
├── public/
├── src/
│   ├── app/
│   │   ├── (pages)
│   ├── components/
│   │   ├── ui/
│   ├── lib/
│   └── ai/
├── package.json
└── next.config.ts`}
          </code>
        </pre>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Changelog</h2>
        <p className="text-muted-foreground">
          All notable changes to this project will be documented in this file.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Troubleshooting</h2>
        <p className="text-muted-foreground">
            If you encounter any issues, please check the browser's developer console for errors or open an issue on GitHub.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">Acknowledgments</h2>
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
            <li>Hat tip to anyone whose code was used</li>
            <li>Inspiration</li>
            <li>Nooby</li>
            <li>DT</li>
            <li>Firelink</li>
            <li>SBBC PC</li>
            <li>To my dog and cat</li>
        </ul>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2 font-headline">License</h2>
        <p className="text-muted-foreground">
            Distributed under the MIT License. See \`LICENSE\` for more information.
        </p>
      </div>
    </div>
  );
}
