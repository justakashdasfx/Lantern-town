/** Reads a custom property from Tiled data (works for both the array and the object form). */
export function prop(props: unknown, name: string): unknown {
  if (Array.isArray(props)) {
    const hit = props.find((p: { name?: string }) => p.name === name) as { value?: unknown } | undefined;
    return hit?.value;
  }
  if (props && typeof props === 'object') return (props as Record<string, unknown>)[name];
  return undefined;
}
