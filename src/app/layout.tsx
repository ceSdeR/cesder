import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import MatrixBackground from "@/components/MatrixBackground";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "RedSecAlliance - Cibersegurança Elite & Testes de Penetração",
  description: "Consultoria profissional em cibersegurança especializada em testes de penetração, auditorias de segurança e avaliação avançada de ameaças. Junte-se à nossa equipe elite.",
  keywords: "cibersegurança, teste de penetração, auditoria de segurança, red team, hacking ético, avaliação de vulnerabilidades",
  authors: [{ name: "RedSecAlliance" }],
  robots: "index, follow",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="theme-color" content="#000000" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={`${jetbrainsMono.variable} antialiased min-h-screen bg-black text-red-400`}>
        <MatrixBackground />
        <div className="relative z-10 min-h-screen flex flex-col">
          <Navigation />
          <main className="flex-1">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
