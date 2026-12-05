import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import NavBar from "@/components/layout/NavBar";
import Footer from "@/components/layout/Footer";
import CtaButton from "@/components/ui/CtaButton";
import { Puntini } from "@/components/ui/Sfondo";
import JsonLd from "@/components/seo/JsonLd";
import { componentiMdx } from "@/components/mdx/componenti";
import { CATEGORIE, formatDataArticolo, getArticoli, getArticolo } from "@/lib/content";
import { AGENCY_NAME, AUTORI, SITE_URL, INSTALL_PATH } from "@/lib/brand";
import { metaSocial } from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticoli().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const articolo = getArticolo(slug);
  if (!articolo) return { title: "Articolo non trovato" };
  return {
    title: articolo.titolo,
    description: articolo.descrizione,
    alternates: { canonical: `/risorse/${slug}` },
    robots: articolo.bozza ? { index: false, follow: false } : undefined,
    ...metaSocial({
      percorso: `/risorse/${slug}`,
      titolo: articolo.titolo,
      descrizione: articolo.descrizione,
      tipo: "article",
      pubblicato: articolo.data,
      autori: articolo.autore ? [`/autore/${articolo.autore}`] : undefined,
      immaginePropria: true,
    }),
  };
}

export default async function ArticoloPage({ params }: PageProps) {
  const { slug } = await params;
  const articolo = getArticolo(slug);
  if (!articolo) notFound();

  const lista = getArticoli();
  const indice = lista.findIndex((a) => a.slug === slug);
  // List is newest first: the "next" article to read is the previous (older) one, else the newest.
  const prossimo = lista.length > 1 ? lista[(indice + 1) % lista.length] : null;
  const autore = articolo.autore ? { slug: articolo.autore, ...AUTORI[articolo.autore] } : null;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: articolo.titolo,
          description: articolo.descrizione,
          datePublished: articolo.data,
          inLanguage: "it",
          mainEntityOfPage: `${SITE_URL}/risorse/${slug}`,
          ...(articolo.cover ? { image: `${SITE_URL}${articolo.cover}` } : {}),
          author: autore
            ? { "@type": "Person", name: autore.nome, jobTitle: autore.ruolo, url: `${SITE_URL}/autore/${autore.slug}` }
            : { "@type": "Organization", name: AGENCY_NAME, url: SITE_URL },
          publisher: { "@type": "Organization", name: AGENCY_NAME, url: SITE_URL },
        }}
      />
      <NavBar />
      <main className="relative bg-bg-0 pt-24 lg:pt-28">
        <Puntini className="bottom-auto h-[520px]" />
        <article className="relative mx-auto max-w-[780px] px-6 pb-20 pt-16">
          <div className="mb-8 flex items-center gap-2 font-label text-[13px] tracking-[1px] text-text-1">
            <Link href="/risorse" className="transition-colors hover:text-accent">RISORSE</Link>
            <span aria-hidden>/</span>
            <span className="text-accent">{CATEGORIE[articolo.categoria].toUpperCase()}</span>
            {articolo.bozza && <span className="ml-2 border border-amber px-2 py-0.5 text-amber">BOZZA</span>}
          </div>

          {articolo.serie && (
            <p className="mb-4 font-label text-[13px] font-bold tracking-[2px] text-text-1">{articolo.serie.toUpperCase()}</p>
          )}
          <h1 className="animate-[fadeIn_0.6s_ease_both] text-4xl font-display font-extrabold leading-[1.05] tracking-[-1px] text-text-0 lg:text-[56px] lg:tracking-[-1.5px]">
            {articolo.titolo}
          </h1>

          <div className="mt-6 flex items-center gap-4 font-label text-[13px] tracking-[1px] text-text-1">
            <time dateTime={articolo.data}>{formatDataArticolo(articolo.data).toUpperCase()}</time>
            <span className="h-1 w-1 rounded-full bg-text-1" aria-hidden />
            <span>{articolo.tempoLettura} MIN DI LETTURA</span>
          </div>

          {autore && (
            <p className="mt-4 text-[15px] text-text-1">
              di{" "}
              <Link href={`/autore/${autore.slug}`} rel="author" className="font-semibold text-text-0 underline-offset-4 hover:text-accent hover:underline">
                {autore.nome}
              </Link>
              , {autore.ruolo}
            </p>
          )}

          <div className="my-10 h-px bg-border" />

          <MDXRemote
            source={articolo.corpo}
            components={componentiMdx}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />

          {/* One call to action per article, chosen in the frontmatter (editorial line, AV24). */}
          {articolo.cta === "installa" && (
            <div className="mt-16 border border-accent-border bg-bg-1 p-8">
              <p className="text-xl font-bold text-text-0">Il tuo sito può rispondere anche stasera.</p>
              <CtaButton
                href={INSTALL_PATH}
                variant="gradient"
                evento="click_installa"
                props={{ pagina: "articolo", posizione: "chiusura" }}
                className="mt-6"
              >
                INSTALLA GRATIS &rarr;
              </CtaButton>
            </div>
          )}
          {articolo.cta === "checkup" && (
            <div className="mt-16 border border-accent-border bg-bg-1 p-8">
              <p className="text-xl font-bold text-text-0">Vuoi vedere come il tuo sito riceve le richieste?</p>
              <p className="mt-2 text-[15px] text-text-1">Il check-up è gratuito: risultato subito in pagina.</p>
              <CtaButton
                href="/check-up"
                variant="gradient"
                evento="click_checkup"
                props={{ pagina: "articolo", posizione: "chiusura" }}
                className="mt-6"
              >
                FAI IL CHECK-UP &rarr;
              </CtaButton>
            </div>
          )}

          {articolo.cta === "prenota" && (
            <div className="mt-16 border border-accent-border bg-bg-1 p-8">
              <p className="text-xl font-bold text-text-0">Ne parliamo in 30 minuti?</p>
              <p className="mt-2 text-[15px] text-text-1">Raccontaci come arrivano oggi le richieste: vediamo insieme se c&apos;è qualcosa da automatizzare.</p>
              <CtaButton
                href="/contatti"
                variant="gradient"
                evento="click_prenota"
                props={{ pagina: "articolo", posizione: "chiusura" }}
                className="mt-6"
              >
                PRENOTA 30 MINUTI &rarr;
              </CtaButton>
            </div>
          )}

          {prossimo && (
            <div className="mt-10 border-t border-border pt-8">
              <span className="font-label text-[13px] tracking-[1px] text-text-1">PROSSIMO ARTICOLO</span>
              <Link href={`/risorse/${prossimo.slug}`} className="mt-2 block text-lg font-bold text-text-0 hover:text-accent">
                {prossimo.titolo} &rarr;
              </Link>
            </div>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
