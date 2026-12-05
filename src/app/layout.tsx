import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import JsonLd from "@/components/seo/JsonLd";
import AssistenteAI from "@/components/ui/AssistenteAI";
import Iubenda from "@/components/consenso/Iubenda";
import Statistiche from "@/components/consenso/Statistiche";
import { posthogAttivo } from "@/lib/posthog";
import { AGENCY_NAME, CITY, CONTACT_EMAIL, FOUNDER_URL, SITE_URL } from "@/lib/brand";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Umami (cookieless statistics, loaded after consent: src/components/consenso/Statistiche.tsx): production deployments only, so dev and preview visits are not counted.
// UMAMI_ANCHE_PREVIEW=1, passed only as a build env of a one-off test deploy, turns it on in a preview.
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const umamiAttivo =
  Boolean(UMAMI_WEBSITE_ID) &&
  (process.env.VERCEL_ENV === "production" ||
    (process.env.VERCEL_ENV === "preview" && process.env.UMAMI_ANCHE_PREVIEW === "1"));

// PostHog (cookieless, EU; src/lib/posthog.ts), same rule as Umami: production only, or a preview built with
// POSTHOG_ANCHE_PREVIEW=1. Read at build time: a new value needs a new deploy.
const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const posthogChiave = posthogAttivo({
  chiave: POSTHOG_KEY,
  vercelEnv: process.env.VERCEL_ENV,
  anchePreview: process.env.POSTHOG_ANCHE_PREVIEW,
})
  ? POSTHOG_KEY
  : undefined;

// Defaults for pages without their own metadata (home og:title, 404): same message as the home page.
const titoloPredefinito = `${AGENCY_NAME}: agenti AI per piccole aziende`;
const descrizione =
  "Costruiamo agenti AI che preparano i preventivi, rispondono su WhatsApp e smistano le email. Li gestiamo noi in UE, oppure girano sul vostro server con le vostre chiavi.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: titoloPredefinito,
    template: `%s | ${AGENCY_NAME}`,
  },
  description: descrizione,
  authors: [{ name: "Luigi Scorzelli", url: FOUNDER_URL }],
  openGraph: {
    title: titoloPredefinito,
    description: descrizione,
    url: SITE_URL,
    siteName: AGENCY_NAME,
    locale: "it_IT",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <head>
        <Iubenda />
      </head>
      <body
        className={`${bricolage.variable} ${inter.variable} antialiased bg-bg-0 text-text-0`}
      >
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: AGENCY_NAME,
            url: SITE_URL,
            email: CONTACT_EMAIL,
            logo: `${SITE_URL}/logos/logo-icon.svg`,
            address: { "@type": "PostalAddress", addressLocality: CITY, addressCountry: "IT" },
            founder: { "@type": "Person", name: "Luigi Scorzelli", url: FOUNDER_URL },
          }}
        />
        {children}
        <AssistenteAI />
        <Statistiche umamiWebsiteId={umamiAttivo ? UMAMI_WEBSITE_ID : undefined} posthogChiave={posthogChiave} />
      </body>
    </html>
  );
}
