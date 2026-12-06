import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dropdesk.pages.dev"),
  title: "DropDesk: Browser tools for PDFs, images, and text",
  description:
    "21 tools that run in your tab. Merge, compress, or sign PDFs, crop or blur images, strip photo metadata, count words, and inspect JSON with no sign-up.",
  icons: {
    icon: "/pfp.jpg",
    apple: "/pfp.jpg",
  },
  openGraph: {
    title: "DropDesk: 21 browser tools with no sign-up",
    description:
      "Edit PDFs, compress or blur images, count essay words, compare drafts, and inspect CSV or JSON locally in your browser.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "DropDesk" }],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@NINJA____1",
    title: "DropDesk: 21 browser tools with no sign-up",
    description:
      "PDFs, images, text, and developer tools that run locally in your tab.",
    images: ["/og.png"],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('dropDeskTheme')||'device';var d=t==='dark'||(t==='device'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
