/** An API error with the machine-readable code and details from the API's error body. */
export class ApiError extends Error {
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

/** Turns an API error body into one readable sentence. Only plain-text details are shown. */
export const messageFrom = (error: unknown, fallback: string): string => {
  const body = error as { message?: unknown; details?: unknown } | undefined;
  if (
    Array.isArray(body?.details) &&
    body.details.length > 0 &&
    body.details.every((d) => typeof d === 'string')
  ) {
    return body.details.join('. ');
  }
  return typeof body?.message === 'string' ? body.message : fallback;
};

/** Returns the data of an API call, or throws an ApiError with a readable message. */
export async function unwrap<T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
  fallback = 'Something went wrong. Please try again.',
): Promise<T> {
  const { data, error } = await request;
  if (data === undefined) {
    const body = error as { code?: unknown; details?: unknown } | undefined;
    throw new ApiError(
      messageFrom(error, fallback),
      typeof body?.code === 'string' ? body.code : undefined,
      body?.details,
    );
  }
  return data;
}
