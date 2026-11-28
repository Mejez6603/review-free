// Turns pasted text, a CSV file or spreadsheet rows into quiz questions.
//
// Columns: Type | Question | Answer | then, depending on the type:
//   MC (multiple choice): the choices. The answer is the choice's text or its letter (A, B, C...).
//   TF (true or false):   nothing. The answer is True or False.
//   ID (identification):  other answers to accept (optional).
// Any extra cell that starts with "Why:" explains the answer (optional).

import { MAX_EXPLANATION_LENGTH } from '@/lib/quiz/schema';
import { normalizeAnswer } from '@/lib/quiz/scoring';
import type { IdentificationQuestion, MultipleChoiceQuestion, TrueFalseQuestion } from '@/lib/quiz/types';

export const MAX_IMPORT_ROWS = 500;

const EXPLANATION_CELL = /^why:\s*/i;

export const TEMPLATE_ROWS: string[][] = [
    ['Type', 'Question', 'Answer', 'Choice A / Other answer', 'Choice B / Other answer', 'Choice C', 'Choice D'],
    ['MC', 'What is the capital of France?', 'B', 'London', 'Paris', 'Rome', 'Madrid'],
    ['TF', 'The sun rises in the east.', 'True', 'Why: Earth spins from west to east.'],
    ['ID', 'Who wrote Noli Me Tangere?', 'Jose Rizal', 'Rizal'],
];

export type ImportResult = {
    multipleChoiceQuestions: MultipleChoiceQuestion[];
    trueFalseQuestions: TrueFalseQuestion[];
    identificationQuestions: IdentificationQuestion[];
    errors: string[];
};

const TYPES: Record<string, 'mc' | 'tf' | 'id'> = {
    mc: 'mc', 'multiple choice': 'mc', 'multiple-choice': 'mc',
    tf: 'tf', 'true or false': 'tf', 'true/false': 'tf', 'true false': 'tf',
    id: 'id', identification: 'id',
};

/** Splits pasted spreadsheet cells (tab separated) or CSV text into rows. */
export function parseDelimited(input: string): string[][] {
    const text = input.replace(/^﻿/, '');
    const delimiter = text.includes('\t') ? '\t' : ',';
    // A cell is only treated as quoted when its closing quote ends the cell.
    // This keeps text such as: "Hello" is a greeting
    const quoted = new RegExp(`"((?:[^"]|"")*)"(?=${delimiter}|\\r|\\n|$)`, 'y');
    const plain = new RegExp(`[^${delimiter}\\r\\n]*`, 'y');

    const rows: string[][] = [];
    let row: string[] = [];
    let position = 0;
    while (position <= text.length) {
        quoted.lastIndex = position;
        const quotedMatch = quoted.exec(text);
        if (quotedMatch) {
            row.push(quotedMatch[1].replace(/""/g, '"'));
            position = quoted.lastIndex;
        } else {
            plain.lastIndex = position;
            row.push(plain.exec(text)![0]);
            position = plain.lastIndex;
        }
        if (text[position] === delimiter) {
            position++;
            continue;
        }
        rows.push(row);
        row = [];
        if (position >= text.length) break;
        position += text.startsWith('\r\n', position) ? 2 : 1;
        if (position >= text.length) break;
    }
    return rows;
}

export function toCsv(rows: string[][]): string {
    return rows
        .map(row => row.map(cell => (/[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell)).join(','))
        .join('\r\n');
}

export function rowsToQuestions(rows: string[][]): ImportResult {
    const result: ImportResult = {
        multipleChoiceQuestions: [],
        trueFalseQuestions: [],
        identificationQuestions: [],
        errors: [],
    };
    let count = 0;

    for (const [index, rawRow] of rows.entries()) {
        const row = Array.from(rawRow, cell => (cell ?? '').trim());
        if (row.every(cell => !cell)) continue;

        const [typeText = '', question = '', answer = '', ...cells] = row;
        if (typeText.toLowerCase() === 'type') continue; // Header row.

        const fail = (reason: string) => result.errors.push(`Row ${index + 1}: ${reason}`);
        if (++count > MAX_IMPORT_ROWS) {
            result.errors.push(`Only the first ${MAX_IMPORT_ROWS} questions were read.`);
            break;
        }

        // The explanation cell is blanked, not removed, so the choice letters keep their columns.
        const explanations = cells.filter(cell => EXPLANATION_CELL.test(cell));
        const extra = cells.map(cell => (EXPLANATION_CELL.test(cell) ? '' : cell));
        const explanation = explanations[0]?.replace(EXPLANATION_CELL, '');
        const explained = explanation ? { explanation } : {};

        const type = Object.prototype.hasOwnProperty.call(TYPES, typeText.toLowerCase())
            ? TYPES[typeText.toLowerCase()]
            : undefined;
        if (!type) fail(`"${typeText}" is not a question type. Use MC, TF or ID.`);
        else if (!question) fail('The question is empty.');
        else if (!answer) fail('The answer is empty.');
        else if (explanations.length > 1) fail('Only one "Why:" cell is allowed.');
        else if (explanation && explanation.length > MAX_EXPLANATION_LENGTH) fail(`The explanation is longer than ${MAX_EXPLANATION_LENGTH} characters.`);
        else if (type === 'tf') {
            const value = normalizeAnswer(answer);
            if (value === 'true' || value === 't') result.trueFalseQuestions.push({ question, correctAnswer: true, ...explained });
            else if (value === 'false' || value === 'f') result.trueFalseQuestions.push({ question, correctAnswer: false, ...explained });
            else fail('The answer must be True or False.');
        } else if (type === 'id') {
            result.identificationQuestions.push({ question, answers: [answer, ...extra.filter(Boolean)], ...explained });
        } else {
            const choices = extra.map((text, column) => ({ text, column })).filter(choice => choice.text);
            if (choices.length < 2) {
                fail('Multiple choice needs at least two choices.');
                continue;
            }
            // Match the choice's text first, so a choice that is itself a single letter still works.
            let correct = choices.findIndex(choice => choice.text.toLowerCase() === answer.toLowerCase());
            if (correct < 0 && /^[a-z]$/i.test(answer)) {
                // Letters follow the columns: A is the first choice column.
                const column = answer.toUpperCase().charCodeAt(0) - 65;
                correct = choices.findIndex(choice => choice.column === column);
            }
            if (correct < 0) fail('The answer does not match any choice or choice letter.');
            else result.multipleChoiceQuestions.push({ question, options: choices.map(c => c.text), correctAnswerIndex: correct, ...explained });
        }
    }
    return result;
}

export function countQuestions(result: ImportResult): number {
    return result.multipleChoiceQuestions.length + result.trueFalseQuestions.length + result.identificationQuestions.length;
}
