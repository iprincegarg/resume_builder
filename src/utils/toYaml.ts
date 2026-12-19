/**
 * Lightweight deterministic YAML serializer for inspecting canonical resume JSON.
 */
function formatScalar(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  const str = String(value);
  if (str === '') return '""';
  if (
    /[:#\-[\]{},&*?|>!'"%@`\n]/.test(str) ||
    /^\s|\s$/.test(str) ||
    /^(true|false|null|yes|no|on|off)$/i.test(str) ||
    /^-?\d+(\.\d+)?$/.test(str)
  ) {
    return JSON.stringify(str);
  }
  return str;
}

export function toYaml(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value
      .map((item) => {
        if (item !== null && typeof item === 'object') {
          const nested = toYaml(item, indent + 1);
          const firstLineCut = nested.indexOf('\n');
          if (firstLineCut === -1) {
            return `${pad}- ${nested.trimStart()}`;
          }
          const first = nested.slice(0, firstLineCut).trimStart();
          const rest = nested.slice(firstLineCut + 1);
          return `${pad}- ${first}\n${rest}`;
        }
        return `${pad}- ${formatScalar(item)}`;
      })
      .join('\n');
  }

  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, v]) => v !== undefined,
    );
    if (entries.length === 0) return '{}';
    return entries
      .map(([k, v]) => {
        const key = /^[a-zA-Z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
        if (v !== null && typeof v === 'object') {
          if (Array.isArray(v) && v.length === 0) return `${pad}${key}: []`;
          if (!Array.isArray(v) && Object.keys(v).length === 0) return `${pad}${key}: {}`;
          return `${pad}${key}:\n${toYaml(v, indent + 1)}`;
        }
        return `${pad}${key}: ${formatScalar(v)}`;
      })
      .join('\n');
  }

  return `${pad}${formatScalar(value)}`;
}
