export interface StructuredNameParts {
  firstName: string;
  middleName?: string;
  lastName: string;
}

const HONORIFIC_PREFIXES = new Set(['dr.', 'dr', 'prof.', 'prof', 'mr.', 'ms.', 'mrs.']);

/**
 * Formats structured first/middle/last names into a clean display name.
 */
export function formatStructuredFullName(parts: StructuredNameParts): string {
  return [parts.firstName, parts.middleName, parts.lastName]
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join(' ');
}

/**
 * Builds a short display name such as "Maya L." from structured parts or full name.
 */
export function formatShortName(
  parts: Partial<StructuredNameParts>,
  fallbackFullName = ''
): string {
  const first = (parts.firstName || '').trim();
  const last = (parts.lastName || '').trim();
  if (first && last) {
    return `${first} ${last[0].toUpperCase()}.`;
  }
  const split = splitLegacyFullName(fallbackFullName);
  if (split.firstName && split.lastName) {
    return `${split.firstName} ${split.lastName[0].toUpperCase()}.`;
  }
  return (first || fallbackFullName || 'User').trim();
}

/**
 * Parses a legacy single-string full name (e.g., "Dr. Marcus Vance, BSRS, R.T.(R)")
 * into First, optional Middle, and Last name parts for editing existing records.
 */
export function splitLegacyFullName(fullName?: string): StructuredNameParts {
  const raw = (fullName || '').trim();
  if (!raw) {
    return { firstName: '', middleName: '', lastName: '' };
  }
  // Drop trailing credential suffixes after the first comma (e.g. ", RT(S)")
  const nameWithoutSuffix = raw.split(',')[0].trim();
  const tokens = nameWithoutSuffix.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return { firstName: '', middleName: '', lastName: '' };
  }
  // Drop leading academic/clinical honorifics when populating first/last fields
  if (tokens.length > 1 && HONORIFIC_PREFIXES.has(tokens[0].toLowerCase())) {
    tokens.shift();
  }
  if (tokens.length === 1) {
    return { firstName: tokens[0], middleName: '', lastName: '' };
  }
  if (tokens.length === 2) {
    return { firstName: tokens[0], middleName: '', lastName: tokens[1] };
  }
  return {
    firstName: tokens[0],
    middleName: tokens.slice(1, -1).join(' '),
    lastName: tokens[tokens.length - 1],
  };
}

/**
 * Resolves structured name parts from a record that may have either explicit fields
 * or a legacy single `name` string.
 */
export function resolveStructuredName(record: {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  name?: string;
}): StructuredNameParts {
  if ((record.firstName || '').trim() || (record.lastName || '').trim()) {
    return {
      firstName: (record.firstName || '').trim(),
      middleName: (record.middleName || '').trim(),
      lastName: (record.lastName || '').trim(),
    };
  }
  return splitLegacyFullName(record.name);
}
