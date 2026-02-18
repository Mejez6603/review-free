import { FileUploadForm } from '@/components/file-upload-form';

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight font-headline">Learn Faster with AI</h1>
        <p className="text-lg text-muted-foreground mt-2">Turn any document into an interactive quiz in seconds.</p>
      </div>
      <FileUploadForm />
    </main>
  );
}
