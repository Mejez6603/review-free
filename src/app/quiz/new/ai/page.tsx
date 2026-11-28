import { FileUploadForm } from '@/components/file-upload-form';
import { AI_GENERATION_ENABLED } from '@/lib/features';
import { redirect } from 'next/navigation';

export const maxDuration = 60; // 1 minute timeout for Vercel

export default function AiQuizPage() {
  if (!AI_GENERATION_ENABLED) redirect('/');

  return (
    <main className="flex-1 flex flex-col items-center p-4 md:p-6">
      <FileUploadForm />
    </main>
  );
}
