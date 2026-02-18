import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PenSquare, Wand2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight font-headline">Create a New Quiz</h1>
        <p className="text-lg text-muted-foreground mt-2">Choose how you'd like to build your quiz.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl">
        
        <Card>
          <CardHeader>
            <PenSquare className="h-10 w-10 mb-2 text-primary" />
            <CardTitle>Create Manually</CardTitle>
            <CardDescription>Build your quiz question by question, with full control over the content.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/quiz/new/manual">
                Start Building <ArrowRight className="ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div tabIndex={0}> {/* Wrapper for disabled element */}
                <Card className="opacity-50 cursor-not-allowed">
                  <CardHeader>
                    <Wand2 className="h-10 w-10 mb-2 text-primary" />
                    <CardTitle>Generate with AI</CardTitle>
                    <CardDescription>Upload a document, and let our AI create a quiz for you in seconds.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button disabled>
                      Generate Quiz <ArrowRight className="ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>This feature is temporarily disabled.</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

      </div>
    </main>
  );
}
