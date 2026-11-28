// Shared by the upload form (browser) and the server action.

// Vercel rejects request bodies over about 4.5 MB, so stay safely below that.
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_FILE_LABEL = '4 MB';

export const SUPPORTED_EXTENSIONS = ['.pdf', '.docx', '.pptx', '.xlsx'];
