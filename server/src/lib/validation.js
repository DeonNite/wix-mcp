import { InputError } from "./errors.js";

export function expectNonEmptyString(value, name) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new InputError(`${name} is required`);
  }

  return value.trim();
}

export function optionalString(value, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim();
}

export function optionalBoolean(value, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

export function optionalStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function optionalPlainObject(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value;
  }

  return null;
}

export function normalizeMethod(value, fallback = "GET") {
  const method = typeof value === "string" ? value.trim().toUpperCase() : fallback;

  if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    throw new InputError("method must be one of GET, POST, PUT, PATCH, DELETE");
  }

  return method;
}

export function normalizeLimit(value, fallback = 6, max = 20) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return fallback;
  }

  return Math.max(1, Math.min(Math.trunc(value), max));
}

export function uniqueStrings(values) {
  return [...new Set(values.filter(Boolean))];
}
