import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "DropDesk — Browser Tools for PDFs, Images & Code",
  description:
    "Merge, split, or sign PDFs, compress and resize images, strip photo EXIF metadata, generate QR codes, and format JSON locally in your browser.",
  icons: {
    icon: "/pfp.jpg",
    apple: "/pfp.jpg",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('dropDeskTheme')||'device';var d=t==='dark'||(t==='device'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
