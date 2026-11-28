'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { createManualQuizAction, updateManualQuizAction } from '@/app/actions';
import { useRouter } from 'next/navigation';
import { saveEditKey } from '@/lib/quiz/edit-keys';
import { useToast } from '@/lib/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import type { Quiz } from '@/lib/quiz/types';
import { emptyQuizForm, quizFormSchema, toFormValues, toIdentificationField, toQuizData, type QuizFormValues } from '@/lib/quiz/form-values';
import type { ImportResult } from '@/lib/quiz/import-parser';
import { QuestionImportDialog } from '@/components/quiz-editor/question-import-dialog';
import { ExplanationField } from '@/components/quiz-editor/explanation-field';
import { useUnsavedChangesWarning } from '@/lib/hooks/use-unsaved-changes-warning';

const LOCAL_STORAGE_KEY = 'manualQuizFormData';

type QuizEditorFormProps = {
  initialData?: Quiz;
  /** Required when editing an existing quiz. */
  editKey?: string;
};

export function QuizEditorForm({ initialData, editKey }: QuizEditorFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = !!initialData;
  
  const form = useForm<QuizFormValues>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: initialData ? toFormValues(initialData) : emptyQuizForm,
  });
  const [isSaved, setIsSaved] = useState(false);
  const { control, handleSubmit, reset, watch, formState, getValues, setValue } = form;


  const { fields: mcFields, append: appendMc, remove: removeMc } = useFieldArray({
    control: control,
    name: "multipleChoiceQuestions",
  });

  const { fields: tfFields, append: appendTf, remove: removeTf } = useFieldArray({
    control: control,
    name: "trueFalseQuestions",
  });

  const { fields: idFields, append: appendId, remove: removeId } = useFieldArray({
    control: control,
    name: "identificationQuestions",
  });

  // Edits to a saved quiz have no draft, so warn before they are lost.
  useUnsavedChangesWarning(isEditMode && formState.isDirty && !isSaved);

  const handleImport = (imported: ImportResult) => {
    appendMc(imported.multipleChoiceQuestions, { shouldFocus: false });
    appendTf(imported.trueFalseQuestions, { shouldFocus: false });
    appendId(imported.identificationQuestions.map(toIdentificationField), { shouldFocus: false });
    toast({ title: 'Questions Added', description: 'Check them below, then save the quiz.' });
  };

  // Load from localStorage on initial render
  useEffect(() => {
    if (!isEditMode) {
        const savedDataString = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedDataString) {
            try {
                const savedData = JSON.parse(savedDataString);
                // Older drafts do not have the newer fields.
                reset({ ...emptyQuizForm, ...savedData });
            } catch (e) {
                console.error("Failed to parse saved form data", e);
                localStorage.removeItem(LOCAL_STORAGE_KEY);
            }
        }
    }
  }, [reset, isEditMode]);

  // Watch for form changes and save to localStorage
  const watchedData = watch();
  useEffect(() => {
    // After saving, do not write the draft again, or it would reappear in the next new quiz.
    if (!formState.isSubmitting && !isEditMode && !isSaved) {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(watchedData));
    }
  }, [watchedData, formState.isSubmitting, isEditMode, isSaved]);


  const onSubmit = async (data: QuizFormValues) => {
    setIsSubmitting(true);
    try {
      const result = isEditMode && initialData
        ? await updateManualQuizAction(initialData.id, toQuizData(data), editKey ?? '')
        : await createManualQuizAction(toQuizData(data));

      if (result.status === 'success' && result.quizId) {
        setIsSaved(true);
        const keyWasLost = !!result.editKey && !saveEditKey(result.quizId, result.editKey);
        toast({
          title: "Success!",
          description: isEditMode
            ? "Your quiz has been updated."
            : keyWasLost
              ? "Your quiz has been created, but this browser could not save your edit key, so you will not be able to edit it."
              : "Your quiz has been created. Use \"Copy Edit Link\" to keep a way to edit it from another device.",
        });
        if (!isEditMode) {
            localStorage.removeItem(LOCAL_STORAGE_KEY);
        }
        router.push('/quizzes');
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.message,
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'An unexpected error occurred.',
        description: 'Please try again later.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <FormField
              control={control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg">Quiz Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. American History Chapter 5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject (optional)</FormLabel>
                    <FormControl><Input placeholder="e.g. History" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags (optional)</FormLabel>
                    <FormControl><Input placeholder="e.g. midterm, chapter 5" {...field} /></FormControl>
                    <FormDescription>Separate tags with commas.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">Have many questions? Import them from Excel, CSV or pasted text.</p>
          <QuestionImportDialog onImport={handleImport} />
        </div>

        {/* Multiple Choice Questions */}
        <Card>
            <CardHeader>
                <CardTitle>Multiple Choice Questions</CardTitle>
                <CardDescription>Add questions with several options.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {mcFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="ghost" size="icon" aria-label="Delete question" className="absolute top-2 right-2" onClick={() => removeMc(index)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <FormField
                            control={control}
                            name={`multipleChoiceQuestions.${index}.question`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="block pr-10">Question {index + 1}</FormLabel>
                                    <FormControl><Input placeholder="What is the capital of France?" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name={`multipleChoiceQuestions.${index}.correctAnswerIndex`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Options/Choices (select the correct one)</FormLabel>
                                    <FormDescription>Add at least two choices and select the correct answer.</FormDescription>
                                     <FormControl>
                                        <RadioGroup onValueChange={value => field.onChange(parseInt(value))} value={String(field.value)} className="space-y-2 pt-2">
                                            {watch(`multipleChoiceQuestions.${index}.options`, []).map((_, optionIndex) => (
                                                <div key={optionIndex} className="flex items-center gap-2">
                                                    <RadioGroupItem value={String(optionIndex)} id={`mc-${index}-option-${optionIndex}`} />
                                                    <FormField
                                                        control={control}
                                                        name={`multipleChoiceQuestions.${index}.options.${optionIndex}`}
                                                        render={({ field: optionField }) => (
                                                            <FormItem className="flex-1">
                                                                <FormControl><Input placeholder={`Option ${optionIndex + 1}`} {...optionField} /></FormControl>
                                                                <FormMessage />
                                                            </FormItem>
                                                        )}
                                                    />
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {formState.errors.multipleChoiceQuestions?.[index]?.options?.message && <p className="text-sm font-medium text-destructive">{formState.errors.multipleChoiceQuestions?.[index]?.options?.message}</p>}
                         <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => {
                                 const options = getValues(`multipleChoiceQuestions.${index}.options`) || [];
                                 setValue(`multipleChoiceQuestions.${index}.options`, [...options, ''], { shouldDirty: true });
                            }}>
                                <PlusCircle className="mr-2 h-4 w-4"/> Add Option
                            </Button>
                             <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={(watch(`multipleChoiceQuestions.${index}.options`) || []).length <= 2}
                                onClick={() => {
                                    const options = getValues(`multipleChoiceQuestions.${index}.options`) || [];
                                    if (options.length > 2) {
                                        // If the correct answer is being removed, make the user choose again.
                                        if (getValues(`multipleChoiceQuestions.${index}.correctAnswerIndex`) === options.length - 1) {
                                            setValue(`multipleChoiceQuestions.${index}.correctAnswerIndex`, -1, { shouldDirty: true });
                                        }
                                        setValue(`multipleChoiceQuestions.${index}.options`, options.slice(0, -1), { shouldDirty: true });
                                    }
                                }}>
                                <Trash2 className="mr-2 h-4 w-4"/> Remove Last Option
                            </Button>
                        </div>
                        <ExplanationField control={control} name={`multipleChoiceQuestions.${index}.explanation`} />
                    </div>
                ))}
                 <Button type="button" variant="secondary" onClick={() => appendMc({ question: '', options: ['', '', '', ''], correctAnswerIndex: 0 })}>
                    <PlusCircle className="mr-2 h-4 w-4"/> Add Multiple Choice Question
                </Button>
            </CardContent>
        </Card>

        {/* True/False Questions */}
        <Card>
            <CardHeader>
                <CardTitle>True/False Questions</CardTitle>
                <CardDescription>Add simple true or false questions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {tfFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="ghost" size="icon" aria-label="Delete question" className="absolute top-2 right-2" onClick={() => removeTf(index)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <FormField
                            control={control}
                            name={`trueFalseQuestions.${index}.question`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="block pr-10">Question {index + 1}</FormLabel>
                                    <FormControl><Input placeholder="The sky is green." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name={`trueFalseQuestions.${index}.correctAnswer`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Correct Answer</FormLabel>
                                    <FormControl>
                                        <RadioGroup onValueChange={value => field.onChange(value === 'true')} value={String(field.value)} className="flex gap-4">
                                            <FormItem className="flex items-center space-x-2">
                                                <FormControl><RadioGroupItem value="true" id={`tf-${index}-true`} /></FormControl>
                                                <Label htmlFor={`tf-${index}-true`}>True</Label>
                                            </FormItem>
                                            <FormItem className="flex items-center space-x-2">
                                                <FormControl><RadioGroupItem value="false" id={`tf-${index}-false`} /></FormControl>
                                                <Label htmlFor={`tf-${index}-false`}>False</Label>
                                            </FormItem>
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <ExplanationField control={control} name={`trueFalseQuestions.${index}.explanation`} />
                    </div>
                ))}
                <Button type="button" variant="secondary" onClick={() => appendTf({ question: '', correctAnswer: true })}>
                     <PlusCircle className="mr-2 h-4 w-4"/> Add True/False Question
                </Button>
            </CardContent>
        </Card>

        {/* Identification Questions */}
        <Card>
            <CardHeader>
                <CardTitle>Identification Questions</CardTitle>
                <CardDescription>Players type the answer. Capital letters, extra spaces and a final period are ignored.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {idFields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                        <Button type="button" variant="ghost" size="icon" aria-label="Delete question" className="absolute top-2 right-2" onClick={() => removeId(index)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        <FormField
                            control={control}
                            name={`identificationQuestions.${index}.question`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="block pr-10">Question {index + 1}</FormLabel>
                                    <FormControl><Input placeholder="Who wrote Noli Me Tangere?" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name={`identificationQuestions.${index}.answer`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Correct Answer</FormLabel>
                                    <FormControl><Input placeholder="Jose Rizal" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name={`identificationQuestions.${index}.alternatives`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Other accepted answers (optional)</FormLabel>
                                    <FormControl><Input placeholder="Rizal; Dr. Jose Rizal" {...field} /></FormControl>
                                    <FormDescription>Separate answers with semicolons.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <ExplanationField control={control} name={`identificationQuestions.${index}.explanation`} />
                    </div>
                ))}
                <Button type="button" variant="secondary" onClick={() => appendId({ question: '', answer: '', alternatives: '', explanation: '' })}>
                     <PlusCircle className="mr-2 h-4 w-4"/> Add Identification Question
                </Button>
            </CardContent>
        </Card>
        
        {formState.errors.root && <p className="text-sm font-medium text-destructive text-center mb-4">{formState.errors.root.message}</p>}

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditMode ? 'Update Quiz' : 'Create Quiz'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
