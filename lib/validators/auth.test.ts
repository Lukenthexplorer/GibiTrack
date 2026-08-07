import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, usernameSchema } from "./auth";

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
    const result = registerSchema.safeParse({ username: "leitora", email: "a@b.com", password: "short" });
    expect(result.success).toBe(false);
  });

  it("accepts a valid registration", () => {
    const result = registerSchema.safeParse({ username: "leitora", email: "leitora@example.com", password: "senhaforte123" });
    expect(result.success).toBe(true);
  });
});

describe("usernameSchema", () => {
  it("trims and lowercases", () => {
    const result = usernameSchema.safeParse("  Renata_Souza  ");
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toBe("renata_souza");
  });

  it("rejects usernames shorter than 3 characters", () => {
    expect(usernameSchema.safeParse("ab").success).toBe(false);
  });

  it("rejects usernames starting with a digit or symbol", () => {
    expect(usernameSchema.safeParse("1renata").success).toBe(false);
    expect(usernameSchema.safeParse("_renata").success).toBe(false);
  });

  it("rejects spaces and most punctuation", () => {
    expect(usernameSchema.safeParse("renata souza").success).toBe(false);
    expect(usernameSchema.safeParse("renata!souza").success).toBe(false);
  });

  it("accepts letters, digits, underscore and hyphen after the first letter", () => {
    expect(usernameSchema.safeParse("renata-souza_2").success).toBe(true);
  });
});
