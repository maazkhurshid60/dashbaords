import type { Metadata } from "next";
import type React from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { ToastProvider } from "@/components/ui";
import { ChatWidget } from "@/components/ant/ChatWidget";
import { currentMember } from "@/lib/auth";
import { loadNavEntries } from "@/lib/nav-live";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "VCG Intranet", template: "%s · VCG Intranet" },
  description: "VCG operations and productivity dashboards, backed by the VCG Intranet Airtable base.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Sidebar menu from Airtable (Site Map & Architecture); null → AppShell keeps its built-in menu.
  const nav = await loadNavEntries();
  // The signed-in person (name, role) when the site uses personal sign-in; null otherwise.
  const me = await currentMember();
  return (
    <html lang="en" className={`${jakarta.variable} antialiased`}>
      <body className="min-h-screen">
        <ToastProvider>
          <AppShell nav={nav ?? undefined} me={me ? { name: me.name, email: me.email, role: me.role } : undefined}>
            {children}
          </AppShell>
          <ChatWidget />
        </ToastProvider>
      </body>
    </html>
  );
}
