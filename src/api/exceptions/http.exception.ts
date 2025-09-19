export class HttpException extends Error {
  status: number;
  errors?: any;

  constructor(status: number, message: string, errors?: any) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.name = 'HttpException';
  }
}

export class ValidationException extends HttpException {
  constructor(errors: any) {
    super(400, 'Validation failed', errors);
    this.name = 'ValidationException';
  }
}