/**
 * Paieškos normalizavimas: lietuviški diakritikai pašalinami, kad „karstos“
 * rastų „Karštos kakavos rinkinys“. Tas pats algoritmas naudojamas rašant į
 * `Product.searchText` ir ieškant.
 */
const DIACRITICS: Record<string, string> = {
  ą: "a",
  č: "c",
  ę: "e",
  ė: "e",
  į: "i",
  š: "s",
  ų: "u",
  ū: "u",
  ž: "z",
};

export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .split("")
    .map((char) => DIACRITICS[char] ?? char)
    .join("")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
