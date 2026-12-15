export abstract class ApplicationException extends Error {
    constructor(
        message: string,
        public status: number = 500,
        cause?: unknown
    ) {
        super(message, { cause });
        this.name = this.constructor.name;
    }
}

export class BadRequestException extends ApplicationException {
    constructor(message = "Bad Request", cause?: unknown) {
        super(message, 400, cause);
    }
}

export class UnauthorizedException extends ApplicationException {
    constructor(message = "Unauthorized", cause?: unknown) {
        super(message ?? "Unauthorized ", 401, cause);
    }
}

export class ForbiddenException extends ApplicationException {
    constructor(message = "Forbidden", cause?: unknown) {
        super(message, 403, cause);
    }
}

export class NotFoundException extends ApplicationException {
    constructor(message = "Not Found", cause?: unknown) {
        super(message ?? "NotFound", 404, cause);
    }
}

export class InternalException extends ApplicationException {
    constructor(message = "Not Found", cause?: unknown) {
        super(message ?? "Internal server error", 500, cause);
    }
}

export class ConflictException extends ApplicationException {
    constructor(message = "Conflict", cause?: unknown) {
        super(message, 409, cause);
    }
}

export class TooManyRequestsException extends ApplicationException {
    constructor(message = "Too many requests", cause?: unknown) {
        super(message, 429, cause);
    }
}