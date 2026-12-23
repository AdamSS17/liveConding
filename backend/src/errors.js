export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export class ValidationError extends HttpError {
  constructor(message) { super(400, message); }
}
export class ForbiddenError extends HttpError {
  constructor(message) { super(403, message); }
}
export class ConflictError extends HttpError {
  constructor(message) { super(409, message); }
}
