import { HTTPSTATUS, HttpStatusCodeType } from "../common/config/http.config.js";
import { ErrorCodeEnum, ErrorCodeEnumType } from "../common/enums/error-code.enum.js";

export class AppError extends Error {
  public readonly statusCode: HttpStatusCodeType;
  public readonly errorCode?: ErrorCodeEnumType;

  constructor(
    message: string,
    statusCode: HttpStatusCodeType = HTTPSTATUS.INTERNAL_SERVER_ERROR,
    errorCode?: ErrorCodeEnumType,
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class UnauthorizedException extends AppError {
  constructor(
    message = "Unauthorized Access",
    errorCode: ErrorCodeEnumType = ErrorCodeEnum.ACCESS_UNAUTHORIZED,
  ) {
    super(message, HTTPSTATUS.UNAUTHORIZED, errorCode);
  }
}
