/** Error carrying an HTTP status so route handlers stay thin. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
