/**
 * Custom error class for application-specific errors
 * Extends the native Error class with additional properties for HTTP status codes
 * and operational error classification
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(statusCode: number, message: string, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Maintains proper stack trace for where error was thrown
    Error.captureStackTrace(this, this.constructor);

    // Set the prototype explicitly to ensure instanceof works correctly
    Object.setPrototypeOf(this, AppError.prototype);
  }

  /**
   * Factory method for 400 Bad Request errors
   * Used for invalid input, validation failures, or business rule violations
   */
  static badRequest(message: string): AppError {
    return new AppError(400, message);
  }

  /**
   * Factory method for 401 Unauthorized errors
   * Used for authentication failures (missing or invalid credentials)
   */
  static unauthorized(message: string = 'Authentication required'): AppError {
    return new AppError(401, message);
  }

  /**
   * Factory method for 403 Forbidden errors
   * Used for authorization failures (authenticated but insufficient permissions)
   */
  static forbidden(message: string = 'Insufficient permissions'): AppError {
    return new AppError(403, message);
  }

  /**
   * Factory method for 404 Not Found errors
   * Used when a requested resource does not exist
   */
  static notFound(message: string = 'Resource not found'): AppError {
    return new AppError(404, message);
  }

  /**
   * Factory method for 409 Conflict errors
   * Used for conflicts like duplicate resources or concurrent modification issues
   */
  static conflict(message: string): AppError {
    return new AppError(409, message);
  }

  /**
   * Factory method for 500 Internal Server errors
   * Used for unexpected server errors (non-operational errors)
   */
  static internalServer(
    message: string = 'Internal server error',
    isOperational: boolean = false
  ): AppError {
    return new AppError(500, message, isOperational);
  }
}
