import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArbiScout | Arbitrum Wallet Intelligence Agent",
  description:
    "ArbiScout is an agentic Arbitrum wallet intelligence MVP that summarizes balances and activity, flags risk, classifies wallet behavior, and recommends next actions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
