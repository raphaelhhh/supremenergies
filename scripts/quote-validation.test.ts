import { expect, test } from "bun:test";
import { quoteContactSchema } from "../src/lib/quote-validation";

const contact = { first_name: "Camille", email: "camille@example.com", phone: "06 12 34 56 78", consent: false };
test("a quote can be requested without optional marketing consent", () => {
  expect(quoteContactSchema.safeParse(contact).success).toBe(true);
});
test("contact details must be valid before reaching the recap", () => {
  for (const invalid of [{ first_name: " " }, { email: "incorrect" }, { phone: "123" }, { phone: "bonjour0612345678" }]) {
    expect(quoteContactSchema.safeParse({ ...contact, ...invalid }).success).toBe(false);
  }
});
test("common French and international phone formatting is accepted", () => {
  for (const phone of ["06.12.34.56.78", "+33 (0)6 12 34 56 78", "+44 7700 900123"]) {
    expect(quoteContactSchema.safeParse({ ...contact, phone }).success).toBe(true);
  }
});