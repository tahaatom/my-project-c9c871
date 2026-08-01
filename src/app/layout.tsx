import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ژورنال معاملاتی ICT | تحلیل هوشمند معاملات",
  description: "ژورنال معاملاتی حرفه‌ای بر اساس متدولوژی ICT با دستیار هوش مصنوعی محلی و آنلاین.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-screen bg-[#0b0f1a] font-[var(--font-vazirmatn)] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
