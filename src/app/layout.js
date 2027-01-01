import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./portal.css";
import "@/components/home/site-header.css";
import SiteHeader from "@/components/home/SiteHeader";
import QueryProvider from "@/components/providers/QueryProvider";
import ToastProvider from "@/components/providers/ToastProvider";
import MaintenanceGate from "@/components/shared/MaintenanceGate";
import MotionProvider from "@/components/providers/MotionProvider";
import OrganizationJsonLd from "@/components/seo/OrganizationJsonLd";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  ROOT_OPEN_GRAPH,
  ROOT_ROBOTS,
  ROOT_TWITTER,
  SITE_KEYWORDS,
  SITE_NAME_BN,
  TITLE_TEMPLATE,
} from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://social-work-sakhipur-govt-college-w.vercel.app"),
  title: {
    default: DEFAULT_TITLE,
    template: TITLE_TEMPLATE,
  },
  applicationName: SITE_NAME_BN,
  description: DEFAULT_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: ROOT_OPEN_GRAPH,
  twitter: ROOT_TWITTER,
  robots: ROOT_ROBOTS,
  verification: {
    google: "vzuRLOSzOiRgylq2sAl1hRVrlyWq5hoZ8V9a0MmKhSI",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="bn"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <OrganizationJsonLd />
        <QueryProvider>
          <MotionProvider>
            <SiteHeader />
            <MaintenanceGate>{children}</MaintenanceGate>
            <ToastProvider />
          </MotionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
