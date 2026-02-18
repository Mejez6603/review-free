import { FileUploadForm } from '@/components/file-upload-form';

export const maxDuration = 60; // 1 minute timeout for Vercel

export default function AiQuizPage() {
  return (
    <main className="flex-1 flex flex-col items-center p-4 md:p-6">
      <FileUploadForm />
    </main>
  );
}
