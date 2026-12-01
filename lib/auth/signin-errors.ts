/** Reasons the sign-in flow sends a customer back to /signin?error=<code> */
export const SIGNIN_ERROR = {
  failed: "signin_failed",
  unavailable: "unavailable",
} as const

export type SigninErrorCode = (typeof SIGNIN_ERROR)[keyof typeof SIGNIN_ERROR]

export const SIGNIN_ERROR_PARAM = "error"

export function isSigninErrorCode(value: unknown): value is SigninErrorCode {
  return Object.values(SIGNIN_ERROR).includes(value as SigninErrorCode)
}
