export class AppBaseError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ValidationError extends AppBaseError {
  constructor(message: string) {
    super("VALIDATION_ERROR", message, 400);
  }
}

export class AuthenticationError extends AppBaseError {
  constructor(message: string) {
    super("AUTHENTICATION_ERROR", message, 401);
  }
}

export class AuthorizationError extends AppBaseError {
  constructor(message: string) {
    super("AUTHORIZATION_ERROR", message, 403);
  }
}

export class NotFoundError extends AppBaseError {
  constructor(message: string) {
    super("NOT_FOUND", message, 404);
  }
}

export class ConflictError extends AppBaseError {
  constructor(message: string) {
    super("CONFLICT", message, 409);
  }
}

export class DatabaseError extends AppBaseError {
  constructor(message: string) {
    super("DATABASE_ERROR", message, 500);
  }
}
