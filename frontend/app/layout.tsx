import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Xeno CRM — AI-Native Campaign Orchestrator",
  description:
    "Segment shoppers using AI and run personalized campaigns across WhatsApp, SMS, Email, and RCS with real-time performance tracking.",
  keywords: ["CRM", "AI", "campaign", "segmentation", "WhatsApp", "marketing"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="gradient-bg font-sans antialiased">{children}</body>
    </html>
  );
}
