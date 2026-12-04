"use client";

import { useState } from "react";

export function Visor({
  classe,
  titulo,
  abas,
}: {
  classe: string;
  titulo: string;
  abas: { id: string; rotulo: string; itens: { rotulo: string; titulo: string; texto: string }[] }[];
}) {
  const [ativa, setAtiva] = useState(abas[0]?.id ?? "");

  return (
    <section className={`visor ${classe}`}>
      <div className="visor-topo">
        <h2>{titulo}</h2>
        <div className="visor-abas">
          {abas.map((aba) => (
            <button key={aba.id} type="button" className={ativa === aba.id ? "ativo" : ""} onClick={() => setAtiva(aba.id)}>
              {aba.rotulo}
            </button>
          ))}
        </div>
      </div>
      {abas.map((aba) => (
        <div key={aba.id} className={ativa === aba.id ? "visor-painel ativo" : "visor-painel"}>
          {aba.itens.map((item) => (
            <article key={item.rotulo}>
              <span>{item.rotulo}</span>
              <strong>{item.titulo}</strong>
              <p>{item.texto}</p>
            </article>
          ))}
        </div>
      ))}
    </section>
  );
}
