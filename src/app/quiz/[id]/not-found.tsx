import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto bg-secondary p-3 rounded-full w-fit">
            <FileQuestion className="h-8 w-8 text-muted-foreground" />
          </div>
          <CardTitle className="mt-4 font-headline">Quiz Not Found</CardTitle>
          <CardDescription>
            The quiz you are looking for doesn't exist. The link may be wrong, or its creator may have deleted it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/">Create a new quiz</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
