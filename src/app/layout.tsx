import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local RAG Knowledge Base",
  description: "Secure, offline AI chat interface for analyzing massive amounts of private PDF data.",
  openGraph: {
    title: "Local RAG Knowledge Base",
    description: "Secure, offline AI chat interface for analyzing massive amounts of private PDF data.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
