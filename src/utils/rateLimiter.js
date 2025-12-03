// @ts-check

const bucket = new Map();

/**
 * Simple in-memory rate limiter keyed by a composite string (ip:route).
 * Returns true when the request is allowed and updates the bucket.
 * @param {string} key
 * @param {number} limit
 * @param {number} windowMs
 */
export function allowRequest(key, limit = 5, windowMs = 60_000) {
  const now = Date.now();
  const entry = bucket.get(key) || [];
  const recent = entry.filter((timestamp) => now - timestamp < windowMs);

  if (recent.length >= limit) {
    bucket.set(key, [...recent, now]);
    return false;
  }

  bucket.set(key, [...recent, now]);
  return true;
}

export function resetBucket() {
  bucket.clear();
}

/**
 * Builds a consistent rate-limit key from request metadata.
 * @param {import("next/server").NextRequest | { headers?: any, ip?: string }} request
 * @param {string} name
 */
export function rateLimitKey(request, name) {
  const forwarded =
    typeof request?.headers?.get === "function"
      ? request.headers.get("x-forwarded-for")
      : request?.headers?.["x-forwarded-for"];
  const ip =
    (typeof forwarded === "string" && forwarded.split(",")[0].trim()) ||
    request?.ip ||
    "unknown";
  return `${ip}:${name}`;
}
