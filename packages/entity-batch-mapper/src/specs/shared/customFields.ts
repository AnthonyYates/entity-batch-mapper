export function toFieldDictionary(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object") {
    return {};
  }

  return value as Record<string, unknown>;
}

function isIgnoredMetadataField(key: string): boolean {
  return key.endsWith(":org")
    || key.endsWith(":DisplayText")
    || key.endsWith(":DisplayTooltip");
}

export function pickExtraFields(customFields: unknown): Record<string, unknown> {
  const dictionary = toFieldDictionary(customFields);
  const extra: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(dictionary)) {
    if (isIgnoredMetadataField(key)) {
      continue;
    }

    if (!key.startsWith("x_")) {
      continue;
    }

    extra[key] = value;
  }

  return extra;
}

export function pickUdefFields(customFields: unknown): Record<string, unknown> {
  const dictionary = toFieldDictionary(customFields);
  const udef: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(dictionary)) {
    if (isIgnoredMetadataField(key)) {
      continue;
    }

    if (key.startsWith("x_")) {
      continue;
    }

    udef[key] = value;
  }

  return udef;
}