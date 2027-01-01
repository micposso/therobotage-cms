/* eslint-disable @next/next/next-script-for-ga */
import Link from "next/link";
import bannerStyles from "./ChallengeBanner.module.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { DM_Serif_Display, Outfit } from "next/font/google";
import { WaitlistProvider } from "@/context/WaitlistContext";
import HomepagePopup from "@/components/HomepagePopup/HomepagePopup";
import CookieBanner from "@/components/CookieBanner/CookieBanner";
import WebMCPActivity from "@/components/WebMCPActivity/WebMCPActivity";
import { siteOverview } from "@/lib/site";
import "leaflet/dist/leaflet.css";
import "bootstrap/dist/css/bootstrap-grid.min.css";
import "@/app/globals.css";
import { LanguageProvider } from '@/components/LanguageSwitcher/LanguageProvider';
import { getAvailableTranslations } from '@/lib/i18n/content';
import type { Locale } from '@/lib/i18n/routing';

const fairview = localFont({
  src: "../../public/fonts/Fairview_Regular.otf",
  variable: "--font-display-source",
  display: "swap",
});

const fairviewSmallCaps = localFont({
  src: "../../public/fonts/Fairview_SmallCaps.otf",
  variable: "--font-display-smallcaps-source",
  display: "swap",
});

const ibmPlexSans = localFont({
  src: "../../public/fonts/IBMPlexSans-Variable.ttf",
  weight: "100 700",
  variable: "--font-body",
  fallback: ["sans-serif"],
  display: "swap",
});

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-res-display",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-res-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://therobotage.com'),
  title: {
    default: "The Robot Age",
    template: "%s — The Robot Age",
  },
  description: siteOverview.summary,
  openGraph: {
    title: "The Robot Age",
    description: siteOverview.summary,
    images: [{ url: '/images/home.png', alt: 'The Robot Age' }],
    siteName: "The Robot Age",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/home.png'],
  },
  alternates: {
    canonical: 'https://therobotage.com',
  },
};

export default function SiteDocument({
  children, locale = 'en',
}: Readonly<{ children: React.ReactNode; locale?: Locale }>) {
  return (
    <html lang={locale} className={`${fairview.variable} ${fairviewSmallCaps.variable} ${ibmPlexSans.variable} ${dmSerifDisplay.variable} ${outfit.variable}`}>
      <head>
        {/* Keep email-link credentials out of analytics page URLs. The POST form
            reads this transient value after hydration and clears it on submit. */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function () {
            var path = location.pathname.replace(/\\/$/, '');
            if (path !== '/challenges/12-days-of-rxd/confirm' && path !== '/challenges/12-days-of-rxd/unsubscribe') return;
            var token = new URLSearchParams(location.hash.slice(1)).get('token');
            if (!token) return;
            history.replaceState(history.state, '', location.pathname + location.search);
            window.__challengeEmailLink = { path: path, token: token };
          })();
        ` }} />
        {process.env.NODE_ENV === 'production' && <>
          {/* GTM Consent Mode defaults — must run before GTM loads */}
          <script dangerouslySetInnerHTML={{ __html: `
            window.dataLayer=window.dataLayer||[];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:2000});
            try{var c=JSON.parse(localStorage.getItem('tra-cookie-consent')||'null');if(c&&c.version===1){gtag('consent','update',{analytics_storage:c.analytics?'granted':'denied',ad_storage:c.marketing?'granted':'denied'});}}catch(e){}
          `}} />
          {/* Google Tag Manager */}
          <script dangerouslySetInnerHTML={{ __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PNSS5LF8');` }} />
          {/* End Google Tag Manager */}
        </>}
      </head>
      <body className={bannerStyles.site}>
        {process.env.NODE_ENV === 'production' && (
          <noscript>
            <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PNSS5LF8" height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
          </noscript>
        )}
        <Link className={bannerStyles.banner} href={locale === 'es' ? '/es/learn/rxdp#founding-cohort-list' : '/learn/rxdp#founding-cohort-list'}>
          {locale === 'es' ? 'RXDP comienza el 9 de febrero · Ver precios e inscripción' : 'RXDP starts February 9 · View tuition and enrollment'} <span aria-hidden="true">→</span>
        </Link>
        <LanguageProvider locale={locale} available={getAvailableTranslations()}>
          <WaitlistProvider>{children}</WaitlistProvider>
          <CookieBanner />
          <HomepagePopup />
        </LanguageProvider>
        <WebMCPActivity />
      </body>
    </html>
  );
}
