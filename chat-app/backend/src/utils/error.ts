export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Request resource not found") {
    super(message, 404);
  }
}

export class ValidationError extends AppError {
  constructor(message: string = "Data validation failed") {
    super(message, 400);
  }
}

export class ServerError extends AppError {
  constructor(message: string) {
    super(message, 500);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = "Not authorized to access requested resource") {
    super(message, 403);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Not authenticated") {
    super(message, 401);
  }
}
