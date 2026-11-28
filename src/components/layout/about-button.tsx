'use client';

import { CircleHelp, Eye, FilePlus2, Gift, PencilLine, RotateCcw, Share2, Target, Trophy } from 'lucide-react';
import { FeedbackForm } from '@/components/layout/feedback-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const FEATURES = [
  { icon: PencilLine, text: 'Take quizzes' },
  { icon: FilePlus2, text: 'Create or import' },
  { icon: Share2, text: 'Share by link or QR' },
  { icon: Trophy, text: 'Leaderboards' },
  { icon: RotateCcw, text: 'Review mistakes' },
  { icon: Gift, text: 'Free, no sign-up' },
];

const STATEMENTS = [
  { icon: Target, title: 'Mission', text: 'To give every learner free and simple practice for exams and school.' },
  { icon: Eye, title: 'Vision', text: 'A place where anyone can review, create and share quizzes, anytime, on any device.' },
];

// The theme's default tab highlight is too faint to see.
const ACTIVE_TAB = 'data-[state=active]:bg-primary data-[state=active]:text-primary-foreground';

export function AboutButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <CircleHelp className="h-5 w-5" />
          <span className="sr-only">About and feedback</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline">About Review Free</DialogTitle>
          <DialogDescription>Free quizzes for practice and review.</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="about">
          <TabsList className="grid w-full grid-cols-2 border">
            <TabsTrigger value="about" className={ACTIVE_TAB}>About</TabsTrigger>
            <TabsTrigger value="feedback" className={ACTIVE_TAB}>Feedback</TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="space-y-4 pt-2">
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FEATURES.map(feature => (
                <li key={feature.text} className="flex flex-col items-center gap-2 rounded-lg border p-3 text-center">
                  <feature.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  <span className="text-sm">{feature.text}</span>
                </li>
              ))}
            </ul>

            {STATEMENTS.map(statement => (
              <section key={statement.title} className="flex gap-3 rounded-lg border border-l-4 border-l-primary p-3">
                <statement.icon className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <h3 className="font-headline font-bold">{statement.title}</h3>
                  <p className="text-sm text-muted-foreground">{statement.text}</p>
                </div>
              </section>
            ))}

            <p className="text-center text-xs text-muted-foreground">
              Practice questions only, not official exam items. Check official sources.
            </p>
          </TabsContent>

          {/* Kept mounted so a half-written message survives switching tabs. */}
          <TabsContent value="feedback" forceMount className="pt-2 data-[state=inactive]:hidden">
            <FeedbackForm />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
