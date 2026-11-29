/** Japanese display of content authored by the Korean map owner. */
export function japaneseMapTranslation(
  value: {
    sourceLang?: unknown;
    translated?: unknown;
  } | null,
): string | null {
  return value?.sourceLang === "ko" &&
    typeof value.translated === "string" &&
    value.translated.trim()
    ? value.translated
    : null;
}
