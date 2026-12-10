import { HTTPSTATUS } from "../../src/common/config/http.config.js";
import { ErrorCodeEnum } from "../../src/common/enums/error-code.enum.js";
import {
  AppError,
  BadRequestException,
  ForbiddenException,
  HttpException,
  InternalServerException,
  NotFoundException,
  UnauthorizedException,
} from "../../src/utils/app-error.js";

describe("AppError", () => {
  it("defaults to a 500 with no error code", () => {
    const error = new AppError("boom");

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("boom");
    expect(error.statusCode).toBe(HTTPSTATUS.INTERNAL_SERVER_ERROR);
    expect(error.errorCode).toBeUndefined();
    expect(error.name).toBe("AppError");
    expect(error.stack).toBeDefined();
  });

  it("keeps a custom status and error code", () => {
    const error = new HttpException("nope", HTTPSTATUS.CONFLICT, ErrorCodeEnum.VALIDATION_ERROR);

    expect(error.statusCode).toBe(HTTPSTATUS.CONFLICT);
    expect(error.errorCode).toBe(ErrorCodeEnum.VALIDATION_ERROR);
    expect(error.name).toBe("HttpException");
  });

  it.each([
    [InternalServerException, 500, "Internal Server Error", ErrorCodeEnum.INTERNAL_SERVER_ERROR],
    [NotFoundException, 404, "Resource not found", ErrorCodeEnum.RESOURCE_NOT_FOUND],
    [BadRequestException, 400, "Bad Request", ErrorCodeEnum.VALIDATION_ERROR],
    [UnauthorizedException, 401, "Unauthorized Access", ErrorCodeEnum.ACCESS_UNAUTHORIZED],
    [ForbiddenException, 403, "Forbidden", undefined],
  ] as const)("%o has the right defaults", (ErrorClass, status, message, code) => {
    const error = new ErrorClass();

    expect(error).toBeInstanceOf(AppError);
    expect(error.statusCode).toBe(status);
    expect(error.message).toBe(message);
    expect(error.errorCode).toBe(code);
  });
});
