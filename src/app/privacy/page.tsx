import type { Metadata } from "next";
import NavBar from "@/components/layout/NavBar";
import Footer from "@/components/layout/Footer";
import Section from "@/components/ui/Section";
import PageHero from "@/components/ui/PageHero";
import { AGENCY_NAME, CONTACT_EMAIL, PLUGIN_NAME } from "@/lib/brand";
import { COOKIE_POLICY_URL, POLICY_ATTIVA, PRIVACY_POLICY_URL } from "@/lib/iubenda";
import { metaSocial } from "@/lib/seo";

const descrizione = `Come ${AGENCY_NAME} e il plugin ${PLUGIN_NAME} trattano i dati: spiegato in italiano semplice, poi l'informativa completa.`;

export const metadata: Metadata = {
  title: "Privacy",
  description: descrizione,
  alternates: { canonical: "/privacy" },
  ...metaSocial({ percorso: "/privacy", titolo: `Privacy | ${AGENCY_NAME}`, descrizione }),
};

// Services listed in the iubenda policy too (19/11/2026). Do not write that a banner is "not needed": par. 7.2 of
// the Garante cookie guidelines is still open for cookieless tools (D42).
const sulSito = [
  "Il sito è ospitato da Vercel, che per farlo funzionare tratta l'indirizzo IP e i dati tecnici delle richieste.",
  "Contiamo le visite e i clic sui pulsanti principali con PostHog, con i dati nella regione UE, e con Vercel Analytics, solo se lo accetti nelle preferenze cookie (Misurazione). Per qualche settimana, mentre controlliamo i dati di PostHog, usiamo anche Umami Cloud (Umami Software Inc.). Questi strumenti non usano cookie e non identificano chi visita: PostHog non crea profili dei visitatori e non registra le sessioni. I dati di Umami sono conservati nella regione UE, ma alcuni sub-responsabili di Umami sono negli Stati Uniti.",
  "Le email che ci lasci vanno in Brevo con doppia conferma.",
  "I moduli passano da Resend.",
  "La candidatura all'offerta per i primi clienti ci arriva per email tramite Resend, con i dati che scrivi nel modulo, e ti mandiamo una email di conferma. Ne teniamo una copia in Upstash per 6 mesi, poi si cancella da sola: la usiamo solo per risponderti. In Brevo entri solo se spunti la casella degli aggiornamenti, e solo dopo la doppia conferma.",
  "Per limitare gli abusi sui moduli usiamo Upstash, con un'impronta del tuo IP, non l'IP in chiaro.",
  // Shown only when the widget is active (NEXT_PUBLIC_TURNSTILE_SITE_KEY set at build time).
  ...(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
    ? [
        "Per distinguere le persone dai programmi automatici, quando invii un modulo usiamo Turnstile di Cloudflare: il tuo browser contatta Cloudflare, che riceve il tuo indirizzo IP e i dati tecnici del browser e ci dice solo se la verifica è riuscita.",
      ]
    : []),
  "Le prenotazioni passano da Calendly. Il calendario incorporato in /contatti usa cookie di Calendly e si mostra solo se lo accetti nelle preferenze cookie (Esperienza).",
  "Puoi cambiare le tue scelte quando vuoi dal link \"Preferenze cookie\" in fondo a ogni pagina.",
  // TODO: add Freemius (purchases and licences) when the checkout goes public (sprint 3, Luigi's go-ahead).
];

// Facts from the code of POST /api/checkup (src/lib/checkup, 11/11/2026).
const nelCheckup = [
  "Il check-up scarica la home e la pagina contatti del sito che indichi, una volta, dichiarandosi come aiframe-checkup. Legge solo l'HTML pubblico, non esegue script e non salva le pagine.",
  "Per un'ora teniamo il risultato (indirizzo del sito e punteggi), così se rifai il controllo non scarichiamo di nuovo il sito. Poi si cancella da solo.",
  "Se lasci l'email e dai il consenso, ti mandiamo il report tramite Resend e ti iscriviamo in Brevo con doppia conferma, insieme al nome del sito controllato. Senza conferma non entri in lista.",
  "Nei registri tecnici scriviamo solo l'esito del controllo, mai l'indirizzo del sito né la tua email. Per limitare gli abusi usiamo un'impronta del tuo IP, non l'IP in chiaro.",
];

// Facts checked on 9/11/2026 against the n8n setup on the VPS. Do not promise retention times for the
// conversation and lead tables: automatic deletion does not exist yet (only n8n executions, 7 days).
const nellAssistente = [
  "L'assistente in basso a destra è un sistema di intelligenza artificiale: risponde con le informazioni di questo sito e te lo dice appena lo apri.",
  "Quello che scrivi all'assistente viene inviato a OpenAI per preparare la risposta. OpenAI elabora i dati negli Stati Uniti.",
  "Conversazioni e richieste sono salvate su un nostro server presso Hostinger, gestito da noi.",
  "Se lasci nome e recapito per essere ricontattato, la richiesta arriva a noi via email (tramite Resend) e nel nostro CRM, HubSpot.",
  "I registri tecnici di ogni risposta si cancellano da soli dopo 7 giorni. Conversazioni e richieste le conserviamo finché servono a risponderti: puoi chiederci di cancellarle quando vuoi.",
  "L'assistente non usa cookie: nel tuo browser la conversazione resta solo nella scheda aperta e sparisce quando la chiudi.",
];

const nelPlugin = [
  "Le conversazioni restano 24 ore sul server del tuo sito e poi vengono cancellate.",
  "L'indirizzo IP è salvato come impronta, non in chiaro.",
  "Le richieste consegnate si conservano per il tempo che scegli: da 7 a 365 giorni.",
  "Chi chiede solo informazioni non lascia dati.",
  "Chi lascia un recapito lascia solo quello che serve alla richiesta.",
  "Le domande dei visitatori vanno dal tuo sito direttamente al fornitore AI che scegli tu, OpenAI o Anthropic, con la tua chiave API: non passano dai nostri server. Si applicano il tuo contratto con il fornitore e la sua regione di elaborazione (di norma Stati Uniti): citalo nella privacy del tuo sito.",
];

export default function PrivacyPage() {
  return (
    <>
      <NavBar />
      <main>
        <PageHero tag="PRIVACY" parola="PRIVACY" title="Come trattiamo i dati, spiegato come lo spiegheremmo a un cliente" />

        <Section numero={1} tag="SUL SITO" title={`Sul sito ${AGENCY_NAME}.it`}>
          <ul className="max-w-3xl space-y-3 border border-border bg-bg-1 p-8 text-[15px] leading-relaxed text-text-1">
            {sulSito.map((x) => <li key={x} className="flex gap-3"><span className="font-label text-accent" aria-hidden>&gt;</span>{x}</li>)}
          </ul>
        </Section>

        <Section numero={2} tono="alterno" tag="CHECK-UP" title="Il check-up del tuo sito">
          <ul className="max-w-3xl space-y-3 border border-border bg-bg-1 p-8 text-[15px] leading-relaxed text-text-1">
            {nelCheckup.map((x) => <li key={x} className="flex gap-3"><span className="font-label text-accent" aria-hidden>&gt;</span>{x}</li>)}
          </ul>
        </Section>

        <Section numero={3} tag="ASSISTENTE AI" title={`L'assistente di ${AGENCY_NAME}.it`}>
          <ul className="max-w-3xl space-y-3 border border-border bg-bg-1 p-8 text-[15px] leading-relaxed text-text-1">
            {nellAssistente.map((x) => <li key={x} className="flex gap-3"><span className="font-label text-accent" aria-hidden>&gt;</span>{x}</li>)}
          </ul>
          <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-text-1">
            Per vedere o cancellare i tuoi dati scrivici a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline underline-offset-2 hover:brightness-110">{CONTACT_EMAIL}</a>.
          </p>
        </Section>

        <Section numero={4} tono="alterno" tag="NEL PLUGIN" title={`Nel plugin ${PLUGIN_NAME} installato sul tuo sito`}>
          <ul className="max-w-3xl space-y-3 border border-border bg-bg-1 p-8 text-[15px] leading-relaxed text-text-1">
            {nelPlugin.map((x) => <li key={x} className="flex gap-3"><span className="font-label text-accent" aria-hidden>&gt;</span>{x}</li>)}
          </ul>
          <h3 className="mt-10 text-xl font-bold text-text-0">Come cancelli i dati di un cliente</h3>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-text-1">
            In WordPress vai su Strumenti → Cancella dati personali, cerca per email: due clic.
          </p>
        </Section>

        <Section numero={5} tag="INFORMATIVA COMPLETA" title="Titolare, basi giuridiche, responsabili, tempi, diritti">
          {POLICY_ATTIVA ? (
            <p className="max-w-3xl text-[15px] leading-relaxed text-text-1">
              L&apos;informativa completa è gestita con iubenda:{" "}
              <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:brightness-110">
                privacy policy
              </a>{" "}
              e{" "}
              <a href={COOKIE_POLICY_URL} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:brightness-110">
                cookie policy
              </a>
              . Per qualsiasi richiesta sui tuoi dati, compreso l&apos;accesso e la cancellazione, scrivici a{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline underline-offset-2 hover:brightness-110">{CONTACT_EMAIL}</a>.
            </p>
          ) : (
            <p className="max-w-3xl text-[15px] leading-relaxed text-text-1">
              L&apos;informativa completa è in revisione legale e verrà pubblicata qui. Per qualsiasi richiesta sui tuoi
              dati, compreso l&apos;accesso e la cancellazione, scrivici a{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline underline-offset-2 hover:brightness-110">{CONTACT_EMAIL}</a>.
            </p>
          )}
        </Section>
      </main>
      <Footer />
    </>
  );
}
