// Sends feedback and question reports to the site owner through Web3Forms.
// Web3Forms delivers each message to the email address registered with this key,
// so that address never appears in the website. The key is meant to be public.
// Call this from the visitor's browser: server-side calls need a paid plan.
const WEB3FORMS_ACCESS_KEY = '88a01d14-2718-4de0-be9d-5425f043fb94';
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
const SEND_TIMEOUT_MS = 15000;

export type SendResult = 'sent' | 'failed' | 'rate-limited';

export type OwnerMessage = {
  subject: string;
  message: string;
  /** Both optional. An email lets the owner reply. */
  name?: string;
  email?: string;
  /** True when the hidden spam trap was ticked. */
  botcheck: boolean;
  /** Extra labelled lines shown in the email. */
  details?: Record<string, string>;
};

export async function sendToOwner({ subject, message, name, email, botcheck, details }: OwnerMessage): Promise<SendResult> {
  try {
    const response = await fetch(WEB3FORMS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        ...details,
        access_key: WEB3FORMS_ACCESS_KEY,
        from_name: 'Review Free Feedback',
        subject,
        message,
        // Empty values are left out.
        name: name?.trim() || undefined,
        email: email?.trim() || undefined,
        botcheck,
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    if (response.status === 429) return 'rate-limited';

    const result = await response.json();
    return response.ok && result.success ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

export const sendErrorText = (result: SendResult) =>
  result === 'rate-limited'
    ? 'Too many messages right now. Please try again later.'
    : 'Not sent. Check your connection and try again.';
