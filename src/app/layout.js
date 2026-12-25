import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./portal.css";
import "@/components/home/site-header.css";
import SiteHeader from "@/components/home/SiteHeader";
import QueryProvider from "@/components/providers/QueryProvider";
import ToastProvider from "@/components/providers/ToastProvider";
import MaintenanceGate from "@/components/shared/MaintenanceGate";
import MotionProvider from "@/components/providers/MotionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "সখিপুর সরকারি কলেজ — সমাজকর্ম বিভাগ",
  description:
    "সখিপুর সরকারি কলেজের সমাজকর্ম বিভাগের অফিসিয়াল শিক্ষার্থী পোর্টাল",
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
