'use client';

import type { Control, FieldPath } from 'react-hook-form';
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import type { QuizFormValues } from '@/lib/quiz/form-values';
import { MAX_EXPLANATION_LENGTH } from '@/lib/quiz/schema';

type Props = {
  control: Control<QuizFormValues>;
  name: Extract<FieldPath<QuizFormValues>, `${string}.explanation`>;
};

export function ExplanationField({ control, name }: Props) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>Explanation (optional)</FormLabel>
          <FormControl>
            <Textarea {...field} value={field.value ?? ''} rows={2} maxLength={MAX_EXPLANATION_LENGTH} placeholder="Why is this the correct answer?" />
          </FormControl>
          <FormDescription>Shown after the answer is checked.</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
