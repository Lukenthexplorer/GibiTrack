import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

describe("loginSchema / registerSchema email normalization", () => {
  it("trims and lowercases the email", () => {
    const result = loginSchema.safeParse({ email: "  Test@Example.COM  ", password: "x" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("test@example.com");
  });

  it("rejects an invalid email", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
  });

  it("requires an 8+ character password on register", () => {
    const result = registerSchema.safeParse({ name: "A", email: "a@b.com", password: "short" });
    expect(result.success).toBe(false);
  });

  it("accepts a valid registration", () => {
    const result = registerSchema.safeParse({ name: "Leitora", email: "leitora@example.com", password: "senhaforte123" });
    expect(result.success).toBe(true);
  });
});
