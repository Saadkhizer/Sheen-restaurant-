import "./globals.css";
import localFont from "next/font/local";
import { getMenu } from "@/lib/menu";
import {
  IS_DEMO,
  restaurant,
  siteUrl,
} from "@/lib/restaurantData";
import { restaurantSchema } from "@/lib/seo";
import JsonLd from "@/components/site/JsonLd";
import Providers from "@/components/site/Providers";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import CartDrawer from "@/components/site/CartDrawer";
const heading = localFont({
  src: "../../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2",
  variable: "--font-heading",
  weight: "800",
  display: "swap",
});
const body = localFont({
  src: "../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 1000",
  display: "swap",
});
/* rev25: titles and descriptions say what people search for: shawarma, the
   place and the city. Pages can override each of these. */
const title = "Sheen | Shawarma in Bahria Enclave, Islamabad";
const description =
  "Sheen serves chicken and beef shawarma, loaded fries, hummus and sharing deals in Bahria Enclave, Islamabad. See the menu and prices, and order on WhatsApp.";
export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Sheen Shawarma Islamabad" },
  description,
  applicationName: restaurant.fullName,
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: restaurant.fullName,
    title,
    description,
    url: "/",
    images: [
      {
        url: "/images/sheen-social.jpg",
        width: 1200,
        height: 630,
        alt: "Sheen Shawarma",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/sheen-social.jpg"],
  },
  ...(restaurant.googleSiteVerification
    ? { verification: { google: restaurant.googleSiteVerification } }
    : {}),
  robots: IS_DEMO
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        googleBot: { "max-image-preview": "large", "max-snippet": -1 },
      },
};
/* /rev25 */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#073f3b",
  viewportFit: "cover",
};
export default async function RootLayout({ children }) {
  const { categories, mode } = await getMenu();
  const catalogue = categories.flatMap((category) => category.menu_items);
  return (
    <html lang="en" className={heading.variable + " " + body.variable}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-background focus:p-4"
        >
          Skip to content
        </a>
        <Providers catalogue={catalogue} mode={mode}>
          <SiteHeader />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
          <CartDrawer />
        </Providers>
        {!IS_DEMO && <JsonLd data={restaurantSchema()} />}
      </body>
    </html>
  );
}
