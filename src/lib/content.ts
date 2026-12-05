import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { AUTORI, type SlugAutore } from "@/lib/brand";

// MDX articles in content/articoli/*.mdx (docs/lancio/02-specifiche.md, section 6).
// The slug is the file name. Drafts (`bozza: true`) are visible only in development and previews.

export const CATEGORIE = {
  "richieste-perse": "Richieste perse",
  "sito-crm": "Dal sito al CRM",
  "ai-onesta": "AI senza invenzioni",
  privacy: "Privacy",
  bottega: "Bottega",
} as const;

export type Categoria = keyof typeof CATEGORIE;

/** Closing call to action of an article: only one per article (editorial line, AV24). */
export const CTA_ARTICOLO = ["checkup", "installa", "prenota", "nessuna"] as const;
export type CtaArticolo = (typeof CTA_ARTICOLO)[number];

export interface FrontmatterArticolo {
  titolo: string;
  descrizione: string;
  /** ISO date, YYYY-MM-DD. */
  data: string;
  categoria: Categoria;
  tempoLettura: number;
  cover?: string;
  bozza: boolean;
  /** Author slug from AUTORI in brand.ts; without it the article is signed by the agency. */
  autore?: SlugAutore;
  /** Default "installa", the closing block every article had before 11/11/2026. */
  cta: CtaArticolo;
  /** Series label shown above the title and on the social image, e.g. "La domanda della settimana". */
  serie?: string;
  /** Words of the title drawn in lime on the social image (one accent only); must appear in the title. */
  evidenza?: string;
}

export interface Articolo extends FrontmatterArticolo {
  slug: string;
  /** MDX body without frontmatter. */
  corpo: string;
}

const CARTELLA = path.join(process.cwd(), "content", "articoli");
const SLUG_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Drafts show in development and on Vercel previews (protected, noindex), so Luigi can review an
// article before publishing; never on production.
const mostraBozze = process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview";

function dataIso(v: unknown): string {
  // gray-matter turns unquoted YAML dates into Date objects.
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10);
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  return "";
}

function leggiFile(file: string): Articolo {
  const slug = file.replace(/\.mdx$/, "");
  const { data, content } = matter(readFileSync(path.join(CARTELLA, file), "utf8"));
  const errori: string[] = [];

  if (!SLUG_VALIDO.test(slug)) errori.push("nome file non valido come slug");
  if (typeof data.titolo !== "string" || !data.titolo.trim()) errori.push("titolo");
  if (typeof data.descrizione !== "string" || !data.descrizione.trim()) errori.push("descrizione");
  const d = dataIso(data.data);
  if (!d) errori.push("data (YYYY-MM-DD)");
  if (!(typeof data.categoria === "string" && data.categoria in CATEGORIE)) errori.push("categoria");
  if (typeof data.tempoLettura !== "number" || data.tempoLettura <= 0) errori.push("tempoLettura");
  if (data.cover !== undefined && typeof data.cover !== "string") errori.push("cover");
  if (data.bozza !== undefined && typeof data.bozza !== "boolean") errori.push("bozza");
  if (data.autore !== undefined && !(typeof data.autore === "string" && data.autore in AUTORI)) errori.push("autore");
  if (data.cta !== undefined && !CTA_ARTICOLO.includes(data.cta)) errori.push(`cta (${CTA_ARTICOLO.join(" | ")})`);
  if (data.serie !== undefined && !(typeof data.serie === "string" && data.serie.trim())) errori.push("serie");
  if (data.evidenza !== undefined && !(typeof data.evidenza === "string" && typeof data.titolo === "string" && data.titolo.includes(data.evidenza)))
    errori.push("evidenza (deve essere una parte del titolo)");

  // A broken article must fail the build, not ship half-rendered.
  if (errori.length) throw new Error(`content/articoli/${file}: frontmatter non valido (${errori.join(", ")})`);

  return {
    slug,
    titolo: data.titolo,
    descrizione: data.descrizione,
    data: d,
    categoria: data.categoria as Categoria,
    tempoLettura: data.tempoLettura,
    cover: data.cover,
    bozza: data.bozza ?? false,
    autore: data.autore as SlugAutore | undefined,
    cta: (data.cta as CtaArticolo | undefined) ?? "installa",
    serie: data.serie,
    evidenza: data.evidenza,
    corpo: content,
  };
}

function tutti(): Articolo[] {
  let files: string[];
  try {
    files = readdirSync(CARTELLA).filter((f) => f.endsWith(".mdx"));
  } catch {
    return [];
  }
  return files
    .map(leggiFile)
    .filter((a) => mostraBozze || !a.bozza)
    .sort((a, b) => b.data.localeCompare(a.data) || a.slug.localeCompare(b.slug));
}

/** Published articles, newest first. Drafts appear only outside production. */
export function getArticoli({ categoria }: { categoria?: Categoria } = {}): Articolo[] {
  const lista = tutti();
  return categoria ? lista.filter((a) => a.categoria === categoria) : lista;
}

/** Published articles signed by one author, newest first. */
export function getArticoliAutore(autore: SlugAutore): Articolo[] {
  return tutti().filter((a) => a.autore === autore);
}

export function getArticolo(slug: string): Articolo | null {
  return tutti().find((a) => a.slug === slug) ?? null;
}

/** Categories that have at least one visible article, in the declared order. */
export function getCategorie(): { slug: Categoria; nome: string }[] {
  const usate = new Set(tutti().map((a) => a.categoria));
  return (Object.keys(CATEGORIE) as Categoria[])
    .filter((c) => usate.has(c))
    .map((c) => ({ slug: c, nome: CATEGORIE[c] }));
}

export function formatDataArticolo(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}
