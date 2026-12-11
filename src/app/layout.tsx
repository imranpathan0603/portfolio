import type { Metadata } from "next";
import { JetBrains_Mono, Silkscreen, Space_Grotesk } from "next/font/google";
import "./globals.css";

const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-silkscreen",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Imran Pathan | Software Developer — Full Stack, Zoho & AI Systems",
    template: "%s | Imran Pathan — Software Developer",
  },
  description:
    "GitHub-driven portfolio of Imran Pathan, Software Developer specializing in Java/Spring Boot, Node.js, Zoho Ecosystem Engineering, and AI Automation.",
  openGraph: {
    title: "Imran Pathan | Software Developer — Full Stack, Zoho & AI Systems",
    description:
      "Real-world software engineering projects, problem solving, test cases, and technical articles powered directly by GitHub.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${silkscreen.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#f47a20] selection:text-[#13122b]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#f47a20] focus:text-[#13122b] focus:px-4 focus:py-2 focus:font-mono focus:font-bold focus:border-2 focus:border-[#13122b]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
