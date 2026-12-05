export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    code: string = "INTERNAL_ERROR",
    statusCode: number = 500,
    isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
  }
}

export class ConfigurationError extends AppError {
  constructor(message: string = "Required server configuration is missing.") {
    super(message, "CONFIGURATION_ERROR", 503);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Authentication required.") {
    super(message, "UNAUTHENTICATED", 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = "Insufficient permissions.") {
    super(message, "FORBIDDEN", 403);
  }
}

export class ValidationError extends AppError {
  constructor(message: string = "Invalid request payload.") {
    super(message, "VALIDATION_ERROR", 400);
  }
}

export class RateLimitError extends AppError {
  constructor(
    message: string = "Too many attempts. Please wait before trying again."
  ) {
    super(message, "RATE_LIMITED", 429);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Resource already exists.") {
    super(message, "CONFLICT", 409);
  }
}

export interface SafeErrorBody {
  error: {
    code: string;
    message: string;
  };
}

export function toSafeErrorResponse(err: unknown): {
  status: number;
  body: SafeErrorBody;
} {
  if (err instanceof AppError) {
    return {
      status: err.statusCode,
      body: {
        error: {
          code: err.code,
          message: err.message,
        },
      },
    };
  }

  return {
    status: 500,
    body: {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected server error occurred.",
      },
    },
  };
}
