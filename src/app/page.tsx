'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PenSquare, Wand2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MascotCharacters } from '@/components/illustrations/mascot-characters';
import { AI_GENERATION_ENABLED } from '@/lib/config/feature-flags';

export default function Home() {
  return (
    <main className="flex-1 w-full flex items-center justify-center p-4">
      <div className="grid lg:grid-cols-2 items-center gap-16 w-full max-w-6xl mx-auto">
        <div className="hidden lg:flex justify-center">
          <MascotCharacters />
        </div>
        <div className="flex justify-center w-full">
          <div className="w-full max-w-lg space-y-8">
              <div className="text-left">
                  <h1 className="text-4xl font-bold tracking-tight font-headline">Create a New Quiz</h1>
                  <p className="text-lg text-muted-foreground mt-2">Choose how you'd like to build your quiz.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-8">
                  <Card>
                      <CardHeader>
                          <PenSquare className="h-8 w-8 mb-4 text-primary" />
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

                  <Card className={AI_GENERATION_ENABLED ? undefined : 'opacity-50'}>
                      <CardHeader>
                          <Wand2 className="h-8 w-8 mb-4 text-primary" />
                          <CardTitle>Generate with AI</CardTitle>
                          <CardDescription>
                              {AI_GENERATION_ENABLED
                                  ? 'Upload a document, and let our AI create a quiz for you in seconds.'
                                  : 'Temporarily unavailable. Please create your quiz manually for now.'}
                          </CardDescription>
                      </CardHeader>
                      <CardContent>
                          {AI_GENERATION_ENABLED ? (
                              <Button asChild>
                                  <Link href="/quiz/new/ai">
                                      Generate Quiz <ArrowRight className="ml-2" />
                                  </Link>
                              </Button>
                          ) : (
                              <Button disabled>
                                  Generate Quiz <ArrowRight className="ml-2" />
                              </Button>
                          )}
                      </CardContent>
                  </Card>
              </div>
          </div>
        </div>
      </div>
    </main>
  );
}
