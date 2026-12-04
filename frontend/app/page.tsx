import Link from "next/link";

export default function HomePage() {
  return (
    <>
    <main>
      <section className="hero">
        <img className="hero-logo" src="/marca/harpia.png" alt="Harpia" />
        <div>
          <h1>O horário do seu negócio, no lugar certo.</h1>
          <p>
            Dois sistemas prontos para quem atende gente: a clínica e a barbearia. A demonstração é uma chamada de
            15 minutos, com dados de exemplo.
          </p>
        </div>
      </section>
      <section className="produtos">
        <Link className="painel clinica" href="/clinica">
          <span>Clínica</span>
          <strong>A recepção organiza. O paciente acompanha.</strong>
          <em>Conhecer a clínica</em>
        </Link>
        <Link className="painel barbearia" href="/barbearia">
          <span>Barbearia</span>
          <strong>O cliente marca. A cadeira aparece no caixa.</strong>
          <em>Conhecer a barbearia</em>
        </Link>
      </section>
    </main>
    <footer className="rodape">
      <span>Harpia</span>
      <Link href="/assinatura">Mensalidade</Link>
    </footer>
    </>
  );
}
