"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mensagemApi } from "@/lib/clinica";

const CHAVE = "harpia-mp-admin";

export function ConectarMercadoPago() {
  const params = useSearchParams();
  const [token, setToken] = useState("");
  const [texto, setTexto] = useState("Conecte a conta Mercado Pago que recebe a mensalidade.");
  const [pendente, setPendente] = useState(false);
  const [teste, setTeste] = useState(false);

  useEffect(() => {
    const guardado = sessionStorage.getItem(CHAVE) || "";
    setToken(guardado);
    void fetch("/api/assinaturas/plano/")
      .then((resposta) => resposta.json())
      .then((dados: { teste?: boolean; conectado?: boolean }) => {
        setTeste(Boolean(dados.teste));
        if (dados.conectado) setTexto("A conta Mercado Pago já está conectada.");
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const code = params.get("code");
    const state = params.get("state");
    if (!code || !state) return;
    const admin = sessionStorage.getItem(CHAVE) || "";
    setPendente(true);
    void fetch("/api/mercadopago/retorno/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(admin ? { "X-Admin-Token": admin } : {}),
      },
      body: JSON.stringify({ code, state, token: admin }),
    })
      .then(async (resposta) => {
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) throw new Error(mensagemApi(dados));
        setTexto("Conta Mercado Pago conectada.");
      })
      .catch((erro: unknown) => {
        setTexto(erro instanceof Error ? erro.message : "Não foi possível conectar.");
      })
      .finally(() => setPendente(false));
  }, [params]);

  async function conectar() {
    sessionStorage.setItem(CHAVE, token);
    setPendente(true);
    try {
      const resposta = await fetch("/api/mercadopago/conectar/", {
        headers: { Accept: "application/json", ...(token ? { "X-Admin-Token": token } : {}) },
      });
      const dados = (await resposta.json().catch(() => ({}))) as { url?: string };
      if (!resposta.ok || !dados.url) throw new Error(mensagemApi(dados));
      window.location.assign(dados.url);
    } catch (erro) {
      setTexto(erro instanceof Error ? erro.message : "Não foi possível conectar.");
      setPendente(false);
    }
  }

  async function usarTeste() {
    sessionStorage.setItem(CHAVE, token);
    setPendente(true);
    try {
      const resposta = await fetch("/api/mercadopago/teste/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { "X-Admin-Token": token } : {}),
        },
        body: JSON.stringify({ token }),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) throw new Error(mensagemApi(dados));
      setTexto("Conta de teste conectada.");
    } catch (erro) {
      setTexto(erro instanceof Error ? erro.message : "Não foi possível conectar.");
    } finally {
      setPendente(false);
    }
  }

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        void conectar();
      }}
    >
      <fieldset>
        <legend>Mercado Pago</legend>
        <p>{texto}</p>
        <div className="campos">
          <label className="largo">
            Chave de administração
            <Input value={token} autoComplete="off" onChange={(evento) => setToken(evento.target.value)} />
          </label>
        </div>
      </fieldset>
      <Button className="botao" type="submit" disabled={pendente}>
        Conectar Mercado Pago
      </Button>
      {teste ? (
        <Button className="botao fantasma" type="button" disabled={pendente} onClick={() => void usarTeste()}>
          Usar conta de teste
        </Button>
      ) : null}
    </form>
  );
}
