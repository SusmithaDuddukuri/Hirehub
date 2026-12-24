// HireHub feature module: Add candidate portfolio library
// Standalone extension foundation; not automatically integrated.

export const featureName = "candidate-portfolio-library";

export const featureDescription = "Organize portfolio projects, links, descriptions, and supporting materials.";

export function createCandidatePortfolioLibrary(input = {}) {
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

export function validateCandidatePortfolioLibrary(record) {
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
