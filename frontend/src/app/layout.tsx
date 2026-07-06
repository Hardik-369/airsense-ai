import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AirSense AI — Air Quality Decision Intelligence",
  description: "Live air quality decision intelligence for Indian cities. Powered by CPCB monitoring data via WAQI and Google Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
