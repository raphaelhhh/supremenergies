import { z } from "zod";

// Match the server's accepted phone formatting, without requiring marketing consent.
export const quoteContactSchema = z.object({
  first_name: z.string().trim().min(1, "Indiquez votre prénom.").max(80, "Le prénom est trop long."),
  email: z.string().trim().email("Vérifiez votre adresse e-mail.").max(255),
  phone: z.string().trim().min(1, "Indiquez votre téléphone.").max(32).refine(value => {
    const digits = value.replace(/\D/g, "");
    return /^\+?[\d\s().-]+$/.test(value) && digits.length >= 8 && digits.length <= 15;
  }, "Vérifiez votre téléphone (ex. 06 12 34 56 78)."),
  consent: z.boolean(),
});