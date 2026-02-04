export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message);
    this.statusCode = 400;
  }
}

export class LoginError extends AppError {
  showCaptcha: boolean;

  constructor(
    message: string,
    statusCode: number = 400,
    showCaptcha: boolean = false,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.showCaptcha = showCaptcha;
  }
}
