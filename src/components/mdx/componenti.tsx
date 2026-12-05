import Image from "next/image";
import Link from "next/link";
import type { MDXRemoteProps } from "next-mdx-remote/rsc";
import CtaButton from "@/components/ui/CtaButton";
import TrackedLink from "@/components/ui/TrackedLink";
import { PLUGIN_NAME, INSTALL_PATH } from "@/lib/brand";

// Components allowed inside content/articoli/*.mdx (docs/lancio/02-specifiche.md, section 6):
// headings, paragraphs, lists, tables, images (next/image), <Nota>, <CtaInstalla> and <Scarica>.

function Nota({ titolo = "Nota", children }: { titolo?: string; children: React.ReactNode }) {
  return (
    <aside className="my-8 border-l-2 border-accent bg-bg-1 px-6 py-5">
      <p className="font-label text-[13px] font-bold tracking-[2px] text-accent">{titolo.toUpperCase()}</p>
      <div className="mt-2 text-[15px] leading-relaxed text-text-1 [&>p]:m-0">{children}</div>
    </aside>
  );
}

function CtaInstalla({ pagina = "articolo" }: { pagina?: string }) {
  return (
    <div className="my-10 border border-accent-border bg-bg-1 p-8">
      <p className="text-xl font-bold text-text-0">Prova {PLUGIN_NAME} sul tuo sito.</p>
      <p className="mt-2 text-[15px] text-text-1">È gratuito e si installa in 5 minuti dal pannello di WordPress.</p>
      <CtaButton
        href={INSTALL_PATH}
        evento="click_installa"
        props={{ pagina, posizione: "pagina" }}
        className="mt-6"
      >
        INSTALLA GRATIS &rarr;
      </CtaButton>
    </div>
  );
}

/**
 * Download box for a free tool in public/ (e.g. href="/risorse/file.xlsx"). Every tool sends the
 * same event, download_strumento, with its own `strumento` slug (queue item 397).
 */
function Scarica({
  href,
  strumento,
  testo = "Scarica il file Excel",
  formato = "XLSX",
  nota = "GRATUITO",
  pagina = "articolo",
}: {
  href: string;
  strumento: string;
  testo?: string;
  formato?: string;
  /** Shown after the format, e.g. "GRATIS, SENZA EMAIL". */
  nota?: string;
  pagina?: string;
}) {
  return (
    <div className="my-8 flex flex-col gap-4 border border-accent-border bg-bg-1 p-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-label text-[13px] font-bold tracking-[2px] text-text-1">
        FILE {formato.toUpperCase()} · {nota.toUpperCase()}
      </p>
      <TrackedLink
        href={href}
        download
        evento="download_strumento"
        props={{ pagina, posizione: "pagina", strumento }}
        className="inline-flex items-center justify-center gap-2 bg-accent px-7 py-3.5 font-label text-sm font-bold tracking-wide text-bg-0 transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        {testo.toUpperCase()} &darr;
      </TrackedLink>
    </div>
  );
}

export const componentiMdx: NonNullable<MDXRemoteProps["components"]> = {
  h1: (p) => <h2 {...p} className="mt-12 text-3xl font-display font-extrabold tracking-[-0.5px] text-text-0" />,
  h2: (p) => <h2 {...p} className="mt-12 text-2xl font-bold tracking-[-1px] text-text-0" />,
  h3: (p) => <h3 {...p} className="mt-8 text-xl font-bold text-text-0" />,
  p: (p) => <p {...p} className="mt-5 text-base leading-[1.8] text-text-1" />,
  ul: (p) => <ul {...p} className="mt-5 list-disc space-y-2 pl-6 text-base leading-[1.8] text-text-1" />,
  ol: (p) => <ol {...p} className="mt-5 list-decimal space-y-2 pl-6 text-base leading-[1.8] text-text-1" />,
  strong: (p) => <strong {...p} className="font-bold text-text-0" />,
  blockquote: (p) => <blockquote {...p} className="mt-6 border-l-2 border-accent pl-6 italic text-text-1" />,
  a: ({ href = "", ...p }) =>
    href.startsWith("/") ? (
      <Link href={href} {...p} className="text-accent underline underline-offset-2 hover:brightness-110" />
    ) : (
      <a href={href} {...p} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:brightness-110" />
    ),
  table: (p) => (
    <div className="mt-6 overflow-x-auto">
      <table {...p} className="w-full border-collapse text-left text-sm text-text-1" />
    </div>
  ),
  th: (p) => <th {...p} className="border-b border-border px-3 py-2 font-label text-[13px] tracking-wider text-text-0" />,
  td: (p) => <td {...p} className="border-b border-border px-3 py-2" />,
  code: (p) => <code {...p} className="rounded bg-bg-2 px-1.5 py-0.5 font-mono text-sm text-accent" />,
  img: ({ src, alt }) =>
    typeof src === "string" ? (
      <Image
        src={src}
        alt={alt ?? ""}
        width={1200}
        height={675}
        sizes="(max-width: 780px) 100vw, 780px"
        className="mt-6 h-auto w-full border border-border"
      />
    ) : null,
  Nota,
  CtaInstalla,
  Scarica,
};
