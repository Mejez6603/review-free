// Turns an uploaded study document into something the AI can read.
// PDFs are sent to Gemini as they are. DOCX, PPTX and XLSX files are ZIP archives
// of XML, so their text is pulled out here using only built-in web APIs.

export type ExtractedDocument =
    | { kind: 'pdf'; dataUri: string }
    | { kind: 'text'; text: string };

/** An error whose message is safe and useful to show to the user. */
export class DocumentError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'DocumentError';
    }
}

const MIN_TEXT_CHARS = 100;
const MAX_TEXT_CHARS = 400_000;
// Upper limit on unzipped data, so a tiny malicious file cannot exhaust memory.
const MAX_UNZIPPED_BYTES = 40 * 1024 * 1024;

type ZipEntry = { method: number; compressedSize: number; localHeaderOffset: number };

const damaged = () => new DocumentError('This file appears to be damaged and could not be read.');

/** Lists the files inside a ZIP archive by reading its central directory. */
function listZipEntries(bytes: Uint8Array): Map<string, ZipEntry> {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

    // The "end of central directory" record sits at the end, before an optional comment.
    let end = -1;
    for (let i = bytes.length - 22; i >= 0 && i >= bytes.length - 22 - 0xffff; i--) {
        if (view.getUint32(i, true) === 0x06054b50) {
            end = i;
            break;
        }
    }
    if (end < 0) throw damaged();

    const count = view.getUint16(end + 10, true);
    let offset = view.getUint32(end + 16, true);
    const decoder = new TextDecoder();
    const entries = new Map<string, ZipEntry>();

    for (let i = 0; i < count; i++) {
        if (offset + 46 > bytes.length || view.getUint32(offset, true) !== 0x02014b50) throw damaged();
        const nameLength = view.getUint16(offset + 28, true);
        const extraLength = view.getUint16(offset + 30, true);
        const commentLength = view.getUint16(offset + 32, true);
        // Some tools write Windows-style separators.
        const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength)).replace(/\\/g, '/');
        entries.set(name, {
            method: view.getUint16(offset + 10, true),
            compressedSize: view.getUint32(offset + 20, true),
            localHeaderOffset: view.getUint32(offset + 42, true),
        });
        offset += 46 + nameLength + extraLength + commentLength;
    }
    return entries;
}

function createZipReader(bytes: Uint8Array) {
    const entries = listZipEntries(bytes);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let unzippedBytes = 0;

    const countBytes = (length: number) => {
        unzippedBytes += length;
        if (unzippedBytes > MAX_UNZIPPED_BYTES) {
            throw new DocumentError('This document is too large to process. Try splitting it into smaller files.');
        }
    };

    async function inflate(data: Uint8Array): Promise<Uint8Array> {
        const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        const reader = stream.getReader();
        const chunks: Uint8Array[] = [];
        let length = 0;
        for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            countBytes(value.length);
            chunks.push(value);
            length += value.length;
        }
        const result = new Uint8Array(length);
        let position = 0;
        for (const chunk of chunks) {
            result.set(chunk, position);
            position += chunk.length;
        }
        return result;
    }

    return {
        names: [...entries.keys()],
        /** Returns a file's text, or undefined if the archive does not contain it. */
        async read(name: string): Promise<string | undefined> {
            const entry = entries.get(name);
            if (!entry) return undefined;
            const header = entry.localHeaderOffset;
            if (header + 30 > bytes.length || view.getUint32(header, true) !== 0x04034b50) throw damaged();
            const start = header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true);
            const data = bytes.subarray(start, start + entry.compressedSize);

            let content: Uint8Array;
            if (entry.method === 0) {
                countBytes(data.length);
                content = data;
            } else if (entry.method === 8) {
                try {
                    content = await inflate(data);
                } catch (error) {
                    throw error instanceof DocumentError ? error : damaged();
                }
            } else {
                throw damaged();
            }
            return new TextDecoder().decode(content);
        },
    };
}

type ZipReader = ReturnType<typeof createZipReader>;

function decodeXml(text: string): string {
    const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
    return text.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (match, code: string) => {
        if (code[0] !== '#') return named[code];
        const point = code[1] === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return point <= 0x10ffff ? String.fromCodePoint(point) : match;
    });
}

/**
 * Reads the text of a Word ("w") or PowerPoint ("a") XML part.
 * Each paragraph becomes one line.
 */
function paragraphText(xml: string, prefix: 'w' | 'a'): string {
    const token = new RegExp(
        `<${prefix}:t(?:\\s[^>]*)?>([^<]*)</${prefix}:t>|(</${prefix}:p>|<${prefix}:br(?:\\s[^>]*)?/>)|(<${prefix}:tab/>)`,
        'g',
    );
    let text = '';
    for (const match of xml.matchAll(token)) {
        if (match[1] !== undefined) text += decodeXml(match[1]);
        else if (match[2]) text += '\n';
        else text += '\t';
    }
    return text;
}

/** Finds numbered parts such as slide1.xml, slide2.xml ... slide10.xml in numeric order. */
function numberedParts(zip: ZipReader, pattern: RegExp): string[] {
    return zip.names
        .filter(name => pattern.test(name))
        .sort((a, b) => Number(a.match(pattern)![1]) - Number(b.match(pattern)![1]));
}

async function extractDocx(zip: ZipReader): Promise<string> {
    const body = await zip.read('word/document.xml');
    if (body === undefined) throw damaged();
    return paragraphText(body, 'w');
}

async function extractPptx(zip: ZipReader): Promise<string> {
    const slides = numberedParts(zip, /^ppt\/slides\/slide(\d+)\.xml$/);
    if (slides.length === 0) throw damaged();
    const parts: string[] = [];
    for (const [index, name] of slides.entries()) {
        const text = paragraphText((await zip.read(name)) ?? '', 'a').trim();
        if (text) parts.push(`Slide ${index + 1}:\n${text}`);
    }
    return parts.join('\n\n');
}

/** Joins all the <t> runs of one spreadsheet string, skipping phonetic hints. */
function spreadsheetString(xml: string): string {
    const withoutPhonetics = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
    return [...withoutPhonetics.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map(m => decodeXml(m[1])).join('');
}

function cellValue(attributes: string, inner: string, shared: string[]): string {
    const type = attributes.match(/\bt="([^"]*)"/)?.[1];
    if (type === 'inlineStr') return spreadsheetString(inner);
    const raw = inner.match(/<v>([^<]*)<\/v>/)?.[1];
    if (raw === undefined) return '';
    if (type === 's') return shared[Number(raw)] ?? '';
    if (type === 'b') return raw === '1' ? 'TRUE' : 'FALSE';
    return decodeXml(raw);
}

async function extractXlsx(zip: ZipReader): Promise<string> {
    const sheets = numberedParts(zip, /^xl\/worksheets\/sheet(\d+)\.xml$/);
    if (sheets.length === 0) throw damaged();

    const sharedXml = (await zip.read('xl/sharedStrings.xml')) ?? '';
    const shared = [...sharedXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => spreadsheetString(m[1]));

    const parts: string[] = [];
    for (const [index, name] of sheets.entries()) {
        const xml = (await zip.read(name)) ?? '';
        const rows: string[] = [];
        for (const row of xml.matchAll(/<row\b[^>]*?(?<!\/)>([\s\S]*?)<\/row>/g)) {
            const cells: string[] = [];
            for (const cell of row[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
                const value = cellValue(cell[1], cell[2] ?? '', shared);
                if (value.trim()) cells.push(value);
            }
            if (cells.length) rows.push(cells.join('\t'));
        }
        if (rows.length) parts.push(`Sheet ${index + 1}:\n${rows.join('\n')}`);
    }
    return parts.join('\n\n');
}

/** "A" is column 0, "B" is 1, "AA" is 26. */
function columnIndex(letters: string): number {
    return [...letters].reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

/**
 * Reads the first worksheet as a grid, keeping each cell in its row and column.
 * Used for importing questions.
 */
export async function readXlsxRows(bytes: Uint8Array): Promise<string[][]> {
    if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new DocumentError('This file could not be opened. It may be password-protected or saved in an older Excel format.');
    }
    const zip = createZipReader(bytes);
    const [firstSheet] = numberedParts(zip, /^xl\/worksheets\/sheet(\d+)\.xml$/);
    if (!firstSheet) throw damaged();

    const sharedXml = (await zip.read('xl/sharedStrings.xml')) ?? '';
    const shared = [...sharedXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => spreadsheetString(m[1]));
    const xml = (await zip.read(firstSheet)) ?? '';

    const rows: string[][] = [];
    for (const row of xml.matchAll(/<row\b([^>]*?)(?<!\/)>([\s\S]*?)<\/row>/g)) {
        const rowNumber = Number(row[1].match(/\br="(\d+)"/)?.[1] ?? rows.length + 1);
        if (rowNumber > 10_000) break;
        const cells: string[] = [];
        for (const cell of row[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
            const letters = cell[1].match(/\br="([A-Z]+)\d+"/)?.[1];
            const column = letters ? columnIndex(letters) : cells.length;
            if (column >= 50) continue;
            cells[column] = cellValue(cell[1], cell[2] ?? '', shared);
        }
        // Keep blank rows so error messages match the spreadsheet's row numbers.
        while (rows.length < rowNumber - 1) rows.push([]);
        rows[rowNumber - 1] = Array.from(cells, value => value ?? '');
    }
    return rows;
}

function toBase64(bytes: Uint8Array): string {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary);
}

const officeReaders: Record<string, (zip: ZipReader) => Promise<string>> = {
    docx: extractDocx,
    pptx: extractPptx,
    xlsx: extractXlsx,
};

export async function extractDocument(fileName: string, bytes: Uint8Array): Promise<ExtractedDocument> {
    // The extension is more reliable than the MIME type reported by the browser.
    const extension = fileName.split('.').pop()?.toLowerCase() ?? '';

    if (extension === 'pdf') {
        const start = String.fromCharCode(...bytes.subarray(0, 1024));
        if (!start.includes('%PDF-')) throw new DocumentError('This file is not a valid PDF.');
        return { kind: 'pdf', dataUri: `data:application/pdf;base64,${toBase64(bytes)}` };
    }

    if (!Object.prototype.hasOwnProperty.call(officeReaders, extension)) {
        throw new DocumentError('Unsupported file type. Please upload a PDF, DOCX, PPTX or XLSX file.');
    }
    // Password-protected and old-format Office files are not ZIP archives.
    if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new DocumentError('This file could not be opened. It may be password-protected or saved in an older Office format.');
    }

    const text = (await officeReaders[extension](createZipReader(bytes))).trim();

    // Do not count our own "Slide 1:" / "Sheet 1:" labels as document content.
    const contentLength = text.replace(/^(Slide|Sheet) \d+:$/gm, '').trim().length;
    if (contentLength < MIN_TEXT_CHARS) {
        throw new DocumentError('There is not enough text in this file to make a quiz. Text inside pictures cannot be read.');
    }
    if (text.length > MAX_TEXT_CHARS) {
        throw new DocumentError('This document has too much text. Try splitting it into smaller files.');
    }
    return { kind: 'text', text };
}
