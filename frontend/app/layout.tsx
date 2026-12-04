import type { Metadata } from "next";

import { Shell } from "@/components/site/shell";

import "./globals.css";
import "./estilos.css";

export const metadata: Metadata = {
  title: "Harpia",
  description: "Harpia faz o sistema da clínica e o sistema da barbearia. A demonstração é uma chamada.",
  icons: { icon: "/marca/favicon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560&family=Outfit:wght@400;560&display=swap"
          rel="stylesheet"
        />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
