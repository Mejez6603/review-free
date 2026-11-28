// The edit keys for quizzes created (or unlocked) in this browser.

const STORAGE_KEY = 'reviewFreeEditKeys';

function readKeys(): Record<string, string> {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
    } catch {
        return {};
    }
}

function writeKeys(keys: Record<string, string>): boolean {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
        return true;
    } catch {
        return false;
    }
}

export function getEditKey(quizId: string): string | undefined {
    return readKeys()[quizId];
}

/** Returns false if the browser would not store the key. */
export function saveEditKey(quizId: string, editKey: string): boolean {
    return writeKeys({ ...readKeys(), [quizId]: editKey });
}

export function removeEditKey(quizId: string) {
    const keys = readKeys();
    delete keys[quizId];
    writeKeys(keys);
}

// The key goes after "#", which browsers do not send to the server, so it stays out of server logs.
export function editLink(origin: string, quizId: string, editKey: string): string {
    return `${origin}/quiz/${quizId}/edit#key=${editKey}`;
}

export function editKeyFromHash(hash: string): string | undefined {
    return new URLSearchParams(hash.replace(/^#/, '')).get('key') ?? undefined;
}
