/**
 * @file Minimal JSON Schema subset applicator for YAML frontmatter schemas.
 */

/** Supported JSON Schema subset keywords used by docs/schemas/*.schema.yaml. */
export type JsonSchemaSubset = {
  /** JSON Schema `type` for this node. */
  type?: "object" | "string" | "array";
  /** Property names that must be present on an object. */
  required?: string[];
  /** Named child schemas for object properties. */
  properties?: Record<string, JsonSchemaSubset>;
  /** Exact value the instance must equal. */
  const?: unknown;
  /** Allowed discrete values. */
  enum?: unknown[];
  /** Regular expression the string value must match. */
  pattern?: string;
  /** Minimum string length. */
  minLength?: number;
  /** When false, object keys outside `properties` are errors. */
  additionalProperties?: boolean;
  /** Schema applied to each array element. */
  items?: JsonSchemaSubset;
};

/**
 * Validates `data` against a small JSON Schema subset (no $ref / allOf).
 *
 * @param data - Parsed frontmatter value.
 * @param schema - Schema object (from YAML).
 * @param pathPrefix - Dot path for error messages.
 * @returns Human-readable violation messages (empty when valid).
 */
type SchemaCheck = {
  data: unknown;
  schema: JsonSchemaSubset;
  pathPrefix: string;
};

function schemaLabel(pathPrefix: string): string {
  return pathPrefix === "" ? "frontmatter" : pathPrefix;
}

function objectSubsetErrors(
  record: Record<string, unknown>,
  schema: JsonSchemaSubset,
  pathPrefix: string,
): string[] {
  const errors: string[] = [];
  const properties = schema.properties ?? {};
  for (const [key, propSchema] of Object.entries(properties)) {
    if (!(key in record)) continue;
    const childPath = pathPrefix === "" ? key : `${pathPrefix}.${key}`;
    errors.push(...applyJsonSchemaSubset(record[key], propSchema, childPath));
  }
  if (schema.additionalProperties !== false) return errors;
  for (const key of Object.keys(record)) {
    if (!(key in properties)) errors.push(`unexpected field "${key}"`);
  }
  return errors;
}

function validateObjectSubset(check: SchemaCheck): string[] {
  const { data, schema, pathPrefix } = check;
  const label = schemaLabel(pathPrefix);
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return [`${label} must be an object`];
  }
  const record = data as Record<string, unknown>;
  const errors: string[] = [];
  for (const key of schema.required ?? []) {
    if (!(key in record)) errors.push(`missing required field "${key}"`);
  }
  errors.push(...objectSubsetErrors(record, schema, pathPrefix));
  return errors;
}

function validateStringSubset(check: SchemaCheck): string[] {
  const { data, schema, pathPrefix } = check;
  const label = schemaLabel(pathPrefix);
  const errors: string[] = [];
  if (typeof data !== "string") {
    errors.push(`field "${label}" must be a string`);
    return errors;
  }
  if (schema.minLength !== undefined && data.length < schema.minLength) {
    errors.push(
      `field "${label}" must be at least ${String(schema.minLength)} character(s)`,
    );
  }
  if (schema.pattern !== undefined) {
    const re = new RegExp(schema.pattern);
    if (!re.test(data)) {
      errors.push(`invalid ${label} "${data}" (pattern ${schema.pattern})`);
    }
  }
  applyConstEnumRules({
    errors,
    label,
    data,
    schema,
    formatEnumValue: (value) => `"${String(value)}"`,
  });
  return errors;
}

function validateArraySubset(check: SchemaCheck): string[] {
  const { data, schema, pathPrefix } = check;
  const label = schemaLabel(pathPrefix);
  const errors: string[] = [];
  if (!Array.isArray(data)) {
    errors.push(`field "${label}" must be an array`);
    return errors;
  }
  const itemSchema = schema.items;
  if (itemSchema !== undefined) {
    data.forEach((item, index) => {
      const childPath = `${label}[${String(index)}]`;
      errors.push(...applyJsonSchemaSubset(item, itemSchema, childPath));
    });
  }
  return errors;
}

/**
 * Validates `data` against a small JSON Schema subset (no $ref / allOf).
 *
 * @param data - Parsed frontmatter value.
 * @param schema - Schema object (from YAML).
 * @param pathPrefix - Dot path for error messages.
 * @returns Human-readable violation messages (empty when valid).
 */
export function applyJsonSchemaSubset(
  data: unknown,
  schema: JsonSchemaSubset,
  pathPrefix = "",
): string[] {
  const check: SchemaCheck = { data, schema, pathPrefix };
  const label = schemaLabel(pathPrefix);

  if (schema.type === "object") return validateObjectSubset(check);
  if (schema.type === "string") return validateStringSubset(check);
  if (schema.type === "array") return validateArraySubset(check);

  const errors: string[] = [];
  applyConstEnumRules({
    errors,
    label,
    data,
    schema,
    formatEnumValue: (value) => JSON.stringify(value),
  });
  return errors;
}

type ConstEnumTarget = {
  errors: string[];
  label: string;
  data: unknown;
  schema: JsonSchemaSubset;
  formatEnumValue: (value: unknown) => string;
};

function applyConstEnumRules(target: ConstEnumTarget): void {
  const { errors, label, data, schema, formatEnumValue } = target;
  if (schema.const !== undefined && data !== schema.const) {
    errors.push(`field "${label}" must be ${JSON.stringify(schema.const)}`);
  }
  if (schema.enum !== undefined && !schema.enum.includes(data)) {
    errors.push(`invalid ${label} ${formatEnumValue(data)}`);
  }
}
