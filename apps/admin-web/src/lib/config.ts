export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/** Product images are stored as a path on the API server. Put the API address in front. */
export const imageSrc = (path: string | null | undefined): string | null =>
  path ? `${API_URL}${path}` : null;
