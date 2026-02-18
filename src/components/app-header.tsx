import Link from 'next/link';
import { BookOpenText } from 'lucide-react';

export function AppHeader() {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <BookOpenText className="h-6 w-6 text-primary" />
              <span className="font-headline">Review Free</span>
            </Link>
            <nav>
                <Link href="/quizzes" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Quizzes
                </Link>
            </nav>
        </div>
      </div>
    </header>
  );
}
