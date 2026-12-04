"use client";

import Link from "next/link";
import { useState } from "react";

const WHATSAPP =
  "https://wa.me/5515920081148?text=Ol%C3%A1%2C%20quero%20ver%20uma%20demonstra%C3%A7%C3%A3o%20da%20Harpia.";

export function Shell({ children }: { children: React.ReactNode }) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <header className="topo">
        <Link className="marca" href="/">
          <img src="/marca/figura.png" alt="" /> Harpia
        </Link>
        <button
          className="menu-botao"
          type="button"
          aria-expanded={aberto}
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((atual) => !atual)}
        >
          Menu
        </button>
        <nav className={aberto ? "menu aberto" : "menu"}>
          <Link href="/clinica" onClick={() => setAberto(false)}>
            Clínica
          </Link>
          <Link href="/barbearia" onClick={() => setAberto(false)}>
            Barbearia
          </Link>
        </nav>
      </header>
      {children}
      <a className="whatsapp" href={WHATSAPP} target="_blank" rel="noopener" aria-label="Chamar no WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.15h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 14.15c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.13.11-1.82-.11-.42-.14-.96-.32-1.65-.62-2.9-1.25-4.79-4.17-4.94-4.36-.14-.2-1.15-1.53-1.15-2.92s.73-2.07.99-2.35c.26-.28.57-.35.76-.35h.55c.18 0 .41-.03.64.48.24.55.8 1.9.87 2.04.07.14.12.3.02.48-.09.18-.14.3-.27.46-.13.16-.28.35-.4.47-.13.13-.26.27-.11.53.15.26.67 1.1 1.44 1.79.99.88 1.82 1.15 2.08 1.28.26.13.41.11.56-.07.15-.17.65-.76.82-1.02.17-.26.35-.21.58-.13.24.09 1.52.72 1.78.85.26.13.43.19.5.3.06.11.06.63-.18 1.31z" />
        </svg>
      </a>
    </>
  );
}
