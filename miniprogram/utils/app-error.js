"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.toAppError = toAppError;
class AppError extends Error {
    constructor(code, message, requestId = '', details = {}) {
        super(message);
        this.code = code;
        this.requestId = requestId;
        this.details = details;
        this.name = 'AppError';
    }
}
exports.AppError = AppError;
function toAppError(error) {
    if (error instanceof AppError)
        return error;
    const cause = error instanceof Error ? error.message : String(error);
    return new AppError('NETWORK_ERROR', '网络没有连上，请检查后重试', '', { cause });
}
