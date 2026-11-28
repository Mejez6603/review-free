'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DocumentError, readXlsxRows } from '@/lib/documents/document-extractor';
import { countQuestions, parseDelimited, rowsToQuestions, TEMPLATE_ROWS, toCsv, type ImportResult } from '@/lib/quiz/import-parser';
import { correctAnswerText } from '@/lib/quiz/scoring';
import type { Question } from '@/lib/quiz/types';
import { Download, FileUp } from 'lucide-react';
import { useState } from 'react';

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

function decodeCsv(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // Excel on Windows can save CSV files in an older encoding.
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

function previewList(result: ImportResult): Question[] {
  return [
    ...result.multipleChoiceQuestions.map(q => ({ ...q, type: 'multiple-choice' as const })),
    ...result.trueFalseQuestions.map(q => ({ ...q, type: 'true-false' as const })),
    ...result.identificationQuestions.map(q => ({ ...q, type: 'identification' as const })),
  ];
}

export function QuestionImportDialog({ onImport }: { onImport: (result: ImportResult) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [result, setResult] = useState<ImportResult | null>(null);
  const [fileError, setFileError] = useState('');

  const close = () => {
    setIsOpen(false);
    setPastedText('');
    setResult(null);
    setFileError('');
  };

  const handlePaste = (text: string) => {
    setPastedText(text);
    setFileError('');
    setResult(text.trim() ? rowsToQuestions(parseDelimited(text)) : null);
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // Allow choosing the same file again after fixing it.
    if (!file) return;
    setPastedText('');
    setResult(null);
    setFileError('');
    try {
      if (file.size > MAX_IMPORT_BYTES) throw new DocumentError('Please choose a file no larger than 2 MB.');
      const bytes = new Uint8Array(await file.arrayBuffer());
      const name = file.name.toLowerCase();
      if (name.endsWith('.xlsx')) setResult(rowsToQuestions(await readXlsxRows(bytes)));
      else if (name.endsWith('.csv')) setResult(rowsToQuestions(parseDelimited(decodeCsv(bytes))));
      else throw new DocumentError('Please choose an .xlsx or .csv file.');
    } catch (error) {
      setFileError(error instanceof DocumentError ? error.message : 'This file could not be read.');
    }
  };

  const downloadTemplate = () => {
    // The byte order mark tells Excel the file is UTF-8.
    const url = URL.createObjectURL(new Blob(['﻿' + toCsv(TEMPLATE_ROWS)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'quiz-questions-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const total = result ? countQuestions(result) : 0;

  return (
    <Dialog open={isOpen} onOpenChange={open => (open ? setIsOpen(true) : close())}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          <FileUp className="mr-2 h-4 w-4" />
          Import Questions
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>Import Questions</DialogTitle>
          <DialogDescription>
            Use one row per question: Type (MC, TF or ID), Question, Answer. For MC, add the choices in the next columns
            and give the correct choice&apos;s letter or text. For ID, the next columns are other answers to accept. To explain
            an answer, add one more cell that starts with &quot;Why:&quot;.
          </DialogDescription>
        </DialogHeader>

        <div>
          <Button type="button" variant="secondary" size="sm" onClick={downloadTemplate}>
            <Download className="mr-2 h-4 w-4" />
            Download Template
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="import-file">Upload an Excel (.xlsx, first sheet) or CSV file</Label>
          <Input id="import-file" type="file" accept=".xlsx,.csv" onChange={handleFile} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="import-text">Or paste cells copied from Excel or Google Sheets, or CSV text</Label>
          <Textarea
            id="import-text"
            rows={5}
            value={pastedText}
            onChange={event => handlePaste(event.target.value)}
            placeholder="TF,The sun rises in the east.,True"
          />
        </div>

        {fileError && <p role="alert" className="text-sm font-medium text-destructive">{fileError}</p>}

        {result && (
          <div className="space-y-3">
            <p className="text-sm font-medium">{total} question{total === 1 ? '' : 's'} ready to add.</p>
            {result.errors.length > 0 && (
              <div role="alert" className="text-sm text-destructive">
                <p className="font-medium">These rows will be skipped:</p>
                <ul className="max-h-32 list-disc overflow-y-auto pl-5">
                  {result.errors.map(error => <li key={error}>{error}</li>)}
                </ul>
              </div>
            )}
            {total > 0 && (
              <ol className="max-h-56 list-decimal space-y-2 overflow-y-auto rounded-md border p-3 pl-8 text-sm">
                {previewList(result).map((question, index) => (
                  <li key={index} className="break-words">
                    {question.question}
                    <span className="block text-muted-foreground">Answer: {correctAnswerText(question)}</span>
                    {question.explanation && <span className="block text-muted-foreground">Why: {question.explanation}</span>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
          <Button
            type="button"
            disabled={total === 0}
            onClick={() => {
              onImport(result!);
              close();
            }}
          >
            Add to Quiz
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
