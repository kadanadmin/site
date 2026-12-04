"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { emailValido, mensagemApi } from "@/lib/clinica";

const schema = z.object({
  nome: z.string().trim().min(1, "Informe o nome."),
  email: z.string().trim().refine(emailValido, "Informe um e-mail válido."),
});

type Plano = { valor: string; configurado: boolean };

function reais(valor: string) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return valor;
  return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function AssinaturaForm() {
  const [plano, setPlano] = useState<Plano | null>(null);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { nome: "", email: "" },
  });

  useEffect(() => {
    void fetch("/api/assinaturas/plano/")
      .then((resposta) => resposta.json())
      .then((dados: Plano) => setPlano(dados))
      .catch(() => setPlano({ valor: "", configurado: false }));
  }, []);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(async (valores) => {
          form.clearErrors("root");
          try {
            const resposta = await fetch("/api/assinaturas/", {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify(valores),
            });
            const dados = (await resposta.json().catch(() => ({}))) as { init_point?: string };
            if (!resposta.ok || !dados.init_point) {
              throw new Error(mensagemApi(dados));
            }
            window.location.assign(dados.init_point);
          } catch (erro) {
            form.setError("root", { message: erro instanceof Error ? erro.message : "Não foi possível concluir agora." });
          }
        })}
      >
        <fieldset>
          <legend>A mensalidade</legend>
          <p>
            {!plano
              ? "Carregando a mensalidade."
              : !plano.valor
                ? "A mensalidade ainda não tem valor."
                : !plano.configurado
                  ? "A conta Mercado Pago da Harpia ainda não está conectada."
                  : `O valor é ${reais(plano.valor)} por mês, cobrado na conta Mercado Pago da Harpia.`}
          </p>
          <div className="campos">
            <FormField
              control={form.control}
              name="nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input maxLength={120} autoComplete="name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input type="email" maxLength={150} autoComplete="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </fieldset>
        {form.formState.errors.root ? <p className="cadastro-erro">{form.formState.errors.root.message}</p> : null}
        <Button className="botao" type="submit" disabled={form.formState.isSubmitting || !plano?.configurado}>
          Assinar
        </Button>
      </form>
    </Form>
  );
}
