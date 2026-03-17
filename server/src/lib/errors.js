export class InputError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = "InputError";
    this.details = details;
  }
}

export class AuthError extends Error {
  constructor(message, details = null) {
    super(message);
    this.name = "AuthError";
    this.details = details;
  }
}

export class WixApiError extends Error {
  constructor(message, { status = 500, payload = null } = {}) {
    super(message);
    this.name = "WixApiError";
    this.status = status;
    this.payload = payload;
  }
}

export function normalizeError(error) {
  if (error instanceof Error) {
    return error;
  }

  return new Error(String(error ?? "Unknown error"));
}
