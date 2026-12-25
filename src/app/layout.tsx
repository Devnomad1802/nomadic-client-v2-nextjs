import type { Metadata, Viewport } from "next";
import { Inter, Playfair, Playfair_Display, Newsreader } from "next/font/google";
import localFont from "next/font/local";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import Script from "next/script";
import ClientProviders from "./providers";
import SeoFooterLinks from "@/Component/SeoFooterLinks";
import { getFestiveTheme, getSiteTheme } from "@/utils/serverFetch";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
});

const zingScript = localFont({
  src: "./Fonts/FontsFree-Net-ZingScriptRustSBDemo-Base.otf",
  variable: "--font-zingscript",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#E9622F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Curated Travel Experiences, Community Trips & Retreats | Nomadic Townies",
  description:
    "Discover host-led community trips, backpacking adventures, wellness retreats, workshops and cultural immersions on Nomadic Townies — a curated travel marketplace.",
  keywords:
    "curated travel experiences, community trips, backpacking adventures, wellness retreats, cultural immersions, travel workshops, host-led experiences, meaningful travel, Nomadic Townies",
  authors: [{ name: "Nomadic Townies" }],
  robots: "index, follow",
  icons: {
    icon: "/nt.png",
  },
  alternates: {
    canonical: "https://www.nomadictownies.com/",
  },
  openGraph: {
    type: "website",
    url: "https://www.nomadictownies.com/",
    siteName: "Nomadic Townies",
    title: "Nomadic Townies | Curated Travel Experiences & Community Trips",
    description:
      "Explore meaningful travel experiences hosted by passionate communities — from backpacking adventures and retreats to workshops and cultural immersions.",
    images: [
      {
        url: "https://nomadic-townies-assets.sgp1.cdn.digitaloceanspaces.com/about-images/aboutbg1.jpg",
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nomadic Townies | Curated Travel Experiences",
    description:
      "Discover host-led community trips, retreats, workshops, and cultural immersions through Nomadic Townies.",
    images: [
      "https://nomadic-townies-assets.sgp1.cdn.digitaloceanspaces.com/about-images/aboutbg1.jpg",
    ],
  },
  other: {
    "geo.region": "IN",
    "geo.country": "India",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialFestiveTheme, initialSiteTheme] = await Promise.all([
    getFestiveTheme(),
    getSiteTheme(),
  ]);
  return (
    <html
      lang="en"
      data-theme={initialSiteTheme}
      className={`${inter.variable} ${playfair.variable} ${playfairDisplay.variable} ${newsreader.variable} ${zingScript.variable}`}
    >
      <head>
        {/* Tabler Icons Webfont */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.7.0/dist/tabler-icons.min.css"
        />
        {/* Structured Data: Organization + WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "name": "Nomadic Townies",
                  "url": "https://www.nomadictownies.com/",
                  "logo": "https://www.nomadictownies.com/nt.png",
                  "description": "A curated marketplace for host-led travel experiences — community trips, retreats, workshops and cultural immersions.",
                  "sameAs": [
                    "https://www.instagram.com/nomadictownies",
                    "https://www.facebook.com/nomadictownies"
                  ]
                },
                {
                  "@type": "WebSite",
                  "name": "Nomadic Townies",
                  "url": "https://www.nomadictownies.com/",
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": "https://www.nomadictownies.com/experiences?search={search_term_string}",
                    "query-input": "required name=search_term_string"
                  }
                }
              ]
            })
          }}
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-MS6QGCX6"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        {/* Razorpay Script — loads right after hydration (not on idle) so the
            checkout constructor is ready well before a user can reach a pay
            button. `ensureRazorpay()` (src/utils/razorpay.js) still guards every
            call site for slow networks / blockers. */}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />

        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function (w, d, s, l, i) {
            w[l] = w[l] || [];
            w[l].push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
            var f = d.getElementsByTagName(s)[0],
              j = d.createElement(s),
              dl = l != "dataLayer" ? "&l=" + l : "";
            j.async = true;
            j.src = "https://www.googletagmanager.com/gtm.js?id=" + i + dl;
            f.parentNode.insertBefore(j, f);
          })(window, document, "script", "dataLayer", "GTM-MS6QGCX6");`}
        </Script>

        <AppRouterCacheProvider>
          <ClientProviders initialFestiveTheme={initialFestiveTheme}>
            {children}
          </ClientProviders>
        </AppRouterCacheProvider>
        {/* Server-rendered internal-link index (crawlable in raw HTML). The
            listing grids render client-side, so trips/hosts/blogs otherwise had
            no server-rendered links anywhere. */}
        <SeoFooterLinks />
      </body>
    </html>
  );
}
