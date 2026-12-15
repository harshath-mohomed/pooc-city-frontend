/** Turns an API error body into one readable sentence. */
export const messageFrom = (error: unknown, fallback: string): string => {
  const body = error as { message?: unknown; details?: unknown } | undefined;
  if (Array.isArray(body?.details) && body.details.length > 0) {
    return body.details.map(String).join('. ');
  }
  return typeof body?.message === 'string' ? body.message : fallback;
};

/** Returns the data of an API call, or throws an Error with a readable message. */
export async function unwrap<T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
  fallback = 'Something went wrong. Please try again.',
): Promise<T> {
  const { data, error } = await request;
  if (data === undefined) throw new Error(messageFrom(error, fallback));
  return data;
}

/** For calls with no response body (204). Throws when the call failed. */
export async function ensureOk(
  request: Promise<{ error?: unknown; response: Response }>,
  fallback = 'Something went wrong. Please try again.',
): Promise<void> {
  const { error, response } = await request;
  if (!response.ok) throw new Error(messageFrom(error, fallback));
}
