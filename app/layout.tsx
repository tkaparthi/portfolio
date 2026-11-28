import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SystemProvider } from "@/components/SystemProvider";
import { SiteShell } from "@/components/SiteShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TUSHAR KAPARTHI // VISUAL DESIGNER",
    template: "%s — TUSHAR KAPARTHI",
  },
  description:
    "Design index and visual archive of Tushar Kaparthi — graphic design, animations, photography, and video editing.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F2F2" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

// Synchronously restores saved polarity before first paint to prevent flash.
const polarityInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('tk_polarity_v2');
    var p = (saved === 'light' || saved === 'dark') ? saved : 'light';
    document.documentElement.setAttribute('data-polarity', p);
  } catch (e) {
    document.documentElement.setAttribute('data-polarity', 'light');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-polarity="light"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: polarityInitScript }} />
      </head>
      <body>
        <SystemProvider>
          <SiteShell>{children}</SiteShell>
        </SystemProvider>
      </body>
    </html>
  );
}
