// Copy for the "Notify me" form shown when a sold-out size is selected on the product page
export const BACK_IN_STOCK_COPY = {
    soldOut: "sold out",
    intro: (size: string): string => `Size ${size} is sold out. Leave your email and we'll let you know when it's back.`,
    emailLabel: "Email address",
    placeholder: "Your email address",
    cta: "Notify me",
    submitting: "Sending…",
    newsletterOptIn: "Also send me occasional emails from ANNA HORA",
    success: (size: string): string => `Thank you. We'll email you when size ${size} is back.`,
    errors: {
        invalidEmail: "Please enter a valid email address.",
        generic: "Something went wrong. Please try again.",
    },
} as const
