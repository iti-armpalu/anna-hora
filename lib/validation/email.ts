import { z } from "zod"

/** Trimmed, lower-cased email — shared by every form that collects one */
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254))
