import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidEmail,
  isStrongPassword,
  normalizeEmail,
  passwordsMatch,
} from "../src/utils/validation.js";
import {
  allowRequest,
  resetBucket,
  rateLimitKey,
} from "../src/utils/rateLimiter.js";

test("email validation handles common valid/invalid shapes", () => {
  assert.ok(isValidEmail("user@example.com"));
  assert.ok(!isValidEmail("invalid-email"));
  assert.ok(!isValidEmail("user@localhost"));
});

test("password strength requires length and mix", () => {
  assert.ok(isStrongPassword("Password123"));
  assert.ok(!isStrongPassword("short1"));
  assert.ok(!isStrongPassword("nonumbers"));
});

test("email normalization trims and lowercases", () => {
  assert.equal(normalizeEmail("  Mixed@Example.COM "), "mixed@example.com");
});

test("password confirmation check", () => {
  assert.ok(passwordsMatch("secret123", "secret123"));
  assert.ok(!passwordsMatch("secret123", "Secret123"));
});

test("rate limiter respects limits within the window", () => {
  resetBucket();
  const key = "ip:test-route";
  for (let i = 0; i < 5; i += 1) {
    assert.ok(allowRequest(key, 5, 1000));
  }
  assert.ok(!allowRequest(key, 5, 1000));
});

test("rate limit key falls back gracefully", () => {
  const key = rateLimitKey({ headers: { "x-forwarded-for": "1.2.3.4" } }, "demo");
  assert.equal(key, "1.2.3.4:demo");
});
