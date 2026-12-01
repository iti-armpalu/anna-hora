// components/home/_data.ts

export const homeContent = {
    hero: {
        image: {
            src: "/anna-hora-hero-1.webp",
            alt: "A woman seated on the floor in a white silk lounge shirt, looking down.",
        },
        heading: {
            top: "For the moments",
            em: "you keep to yourself",
        },
        description: "Not just silk. A ritual. A feeling. A way to come home to yourself.",
        ctas: {
            primary: {
                label: "Shop the collection",
                href: "/shop",
            },
            secondary: {
                label: "About ANNA HORA",
                href: "/about",
            },
        },
    },

    categories: {
        heading: "Designed for",
        headingEm: "moments that are yours alone",
        description:
            "Shirts, shorts and trousers — each made to move with you. Comfortable, confident, and always intentional.",
        cardCta: (title: string): string => `Shop ${title.toLowerCase()}`,
    },

    ourSilk: {
        image: {
            src: "/anna-hora-silk.webp",
            alt: "A collage showing the Signature Edit Green Lounge Trousers — waistband detail, hem close-up, and worn outdoors while reading.",
        },
        heading: "The art of",
        headingEm: "Mulberry silk",
        // Mobile shows this short version; the full paragraphs are desktop only
        mobileSummary:
            "It took 18 months to find a silk that felt right — not just to the touch, but in principle. The result is a fabric that moves like water and wears like second skin.",
        paragraphs: [
            "Our silk reflects everything ANNA HORA stands for — quiet luxury, integrity, and thoughtful design. It's chosen with care, crafted with intention, and worn with ease. We only partner with skilled artisans who honour tradition while designing for those who value beauty with purpose.",
            "It took 18 months to find a silk that felt right — not just to the touch, but in principle. It had to meet our standards for comfort, quality, and consciousness. The result? A fabric that moves like water, wears like second skin, and elevates the everyday. It's silk that speaks to confidence, calm, and the freedom to feel — the ANNA HORA way of living.",
        ],
        cta: {
            label: "Learn more about our silk",
            href: "/our-silk",
        },
    },

    featuredProducts: {
        heading: "Featured pieces",
        description: "Handpicked selections for your most cherished moments",
        cta: {
            label: "View all",
            href: "/shop",
        },
    },

    gifting: {
        heading: "Thoughtful gifting",
        description: "Because the best gifts feel personal.",
        subDescription:
            "Each piece is carefully wrapped and ready to honour her rituals, her milestones, or simply, Her.",
        giftCard: {
            image: {
                src: "/anna-hora-giftcard-2.webp",
                alt: "An ANNA HORA gift card tied with a branded green satin ribbon on marble table top",
            },
            heading: "Gift cards",
            description:
                "Instant. Effortless. Always right. The easiest way to gift her something she'll love — in her own time, in her own style.",
            badge: "Now available",
            cta: {
                label: "Shop gift cards",
                href: "/gift-guide",
            },
        },
        packaging: {
            image: {
                src: "/packing-4.jpeg",
                alt: "An ANNA HORA order packed in branded tissue and packaging with a sealed sticker.",
            },
            heading: "Complimentary signature packaging",
            description:
                "Every order arrives in our signature packaging, complete with a handwritten note — because the unboxing should feel as special as what's inside.",
            badge: "Always included",
            cta: {
                label: "See our packaging",
                href: "/gift-guide",
            },
        },
    },

}