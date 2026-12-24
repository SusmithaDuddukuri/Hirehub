// HireHub feature module: Add candidate certification registry
// This module is standalone and is not wired into application routes.

export const featureName = "candidate-certification-registry";

export const featureDescription = "Record professional certifications, issuers, and expiry dates.";

export function createCandidateCertificationRegistry(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Input must be an object.");
  }

  return {
    id: input.id ?? null,
    ...input,
    feature: featureName,
    createdAt: input.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

export function validateCandidateCertificationRegistry(record) {
  const errors = [];

  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return { valid: false, errors: ["A record object is required."] };
  }

  if (!record.id) {
    errors.push("A record identifier is required.");
  }

  if (record.feature !== featureName) {
    errors.push("The record feature identifier is invalid.");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
