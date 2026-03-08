/**
 * Translates API enum values using i18n.
 * Falls back to the raw key if no translation is found.
 *
 * Usage:
 *   const { labelFor } = useCatalogLabels();
 *   labelFor('vehicleCategory', 'compact_tractor') // → "Compacte" / "Compact"
 */
export function useCatalogLabels() {
  const { t, te } = useI18n();

  function labelFor(group: string, key: string): string {
    const i18nKey = `enum.${group}.${key}`;
    return te(i18nKey) ? t(i18nKey) : key;
  }

  /** Map an array of raw keys to { value, label } option objects */
  function toOptions(group: string, keys: string[]) {
    return keys.map((key) => ({ value: key, label: labelFor(group, key) }));
  }

  return { labelFor, toOptions };
}
