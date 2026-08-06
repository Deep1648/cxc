export type AppErrorCode =
  | 'UNAUTHENTICATED'
  | 'FAMILY_REQUIRED'
  | 'NOT_FAMILY_MEMBER'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'VERSION_CONFLICT'
  | 'VOTE_ALREADY_CAST'
  | 'POLL_CLOSED'
  | 'IDEMPOTENCY_CONFLICT'
  | 'REQUEST_IN_PROGRESS'
  | 'RATE_LIMITED'
  | 'FEATURE_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'INVALID_RESPONSE'
  | 'INTERNAL_ERROR'

export class AppError extends Error {
  constructor(
    public readonly code: AppErrorCode,
    message: string,
    public readonly requestId = '',
    public readonly details: Record<string, unknown> = {},
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function toAppError(error: unknown) {
  if (error instanceof AppError) return error
  const cause = error instanceof Error ? error.message : String(error)
  return new AppError('NETWORK_ERROR', '网络没有连上，请检查后重试', '', { cause })
}
