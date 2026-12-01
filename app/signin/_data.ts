import type { SigninErrorCode } from "@/lib/auth/signin-errors"

export const signinContent = {
  title: "Sign in or create an account",
  description: "Continue to Shopify's secure sign-in. New here? You can create your account in the same step.",
  benefitsTitle: "With your account",
  benefits: ["Track your orders and deliveries", "Request returns online", "Keep your details for faster checkout"],
  cta: "Continue",
  errors: {
    signin_failed: "We couldn't sign you in. Please try again.",
    unavailable: "Sign-in is briefly unavailable. Please try again in a few minutes.",
  } satisfies Record<SigninErrorCode, string>,
  image: {
    src: "/anna-hora-white-silk.png",
    alt: "A woman walks in an off-white silk lounge set against a white panelled wall.",
  },
  // Brand line from the home page, so the voice is consistent
  quote: { text: "Designed for", em: "moments that are yours alone" },
}
