"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cnpjValido, emailValido, enderecoDaClinica, mascaraCnpj, mensagemApi, slugDoNome, slugReservado } from "@/lib/clinica";

const criarSchema = z
  .object({
    nome: z.string().trim().min(1, "Informe o nome da clínica."),
    cnpj: z.string().refine(cnpjValido, "Informe um CNPJ válido."),
    first_name: z.string().trim().min(1, "Informe o nome."),
    last_name: z.string().trim().min(1, "Informe o sobrenome."),
    email: z.string().trim().refine(emailValido, "Informe um e-mail válido."),
    password: z.string().min(1, "Informe a senha."),
    password_confirm: z.string(),
  })
  .refine((valor) => valor.password === valor.password_confirm, {
    path: ["password_confirm"],
    message: "A confirmação não confere.",
  })
  .refine((valor) => !slugReservado(slugDoNome(valor.nome)), {
    path: ["nome"],
    message: "Esse nome não pode virar o endereço da clínica.",
  });

const encontrarSchema = z.object({
  email: z.string().trim().refine(emailValido, "Informe um e-mail válido."),
});

async function enviar(caminho: string, corpo: unknown) {
  const resposta = await fetch(caminho, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(corpo),
  });
  const dados = (await resposta.json().catch(() => ({}))) as { slug?: string };
  if (!resposta.ok || !dados.slug) {
    throw new Error(mensagemApi(dados));
  }
  return dados.slug;
}

export function Cadastro() {
  const criar = useForm<z.infer<typeof criarSchema>>({
    resolver: zodResolver(criarSchema),
    defaultValues: {
      nome: "",
      cnpj: "",
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      password_confirm: "",
    },
  });
  const encontrar = useForm<z.infer<typeof encontrarSchema>>({
    resolver: zodResolver(encontrarSchema),
    defaultValues: { email: "" },
  });
  const nome = criar.watch("nome");
  const slug = slugDoNome(nome.trim());
  const reservado = nome.trim() ? slugReservado(slug) : false;

  return (
    <>
      <Form {...criar}>
        <form
          onSubmit={criar.handleSubmit(async (valores) => {
            try {
              const slugCriado = await enviar("/api/auth/cadastro/", valores);
              window.location.assign(enderecoDaClinica(slugCriado));
            } catch (erro) {
              criar.setError("root", { message: erro instanceof Error ? erro.message : "Não foi possível concluir agora." });
            }
          })}
        >
          <fieldset>
            <legend>A clínica</legend>
            <div className="campos">
              <FormField
                control={criar.control}
                name="nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome da clínica</FormLabel>
                    <FormControl>
                      <Input maxLength={120} autoComplete="organization" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={criar.control}
                name="cnpj"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CNPJ</FormLabel>
                    <FormControl>
                      <Input
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={18}
                        {...field}
                        onChange={(evento) => field.onChange(mascaraCnpj(evento.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <p className={reservado ? "invalido" : ""}>
              {nome.trim()
                ? reservado
                  ? "Esse nome não pode virar o endereço da clínica."
                  : `Endereço: ${enderecoDaClinica(slug).replace(/\/login$/, "")}`
                : "O endereço aparece aqui conforme o nome."}
            </p>
          </fieldset>
          <fieldset>
            <legend>Quem administra</legend>
            <div className="campos">
              <FormField
                control={criar.control}
                name="first_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input maxLength={150} autoComplete="given-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={criar.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sobrenome</FormLabel>
                    <FormControl>
                      <Input maxLength={150} autoComplete="family-name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={criar.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="largo">
                    <FormLabel>E-mail</FormLabel>
                    <FormControl>
                      <Input type="email" maxLength={150} autoComplete="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={criar.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={criar.control}
                name="password_confirm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmar senha</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="new-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </fieldset>
          {criar.formState.errors.root ? <p className="cadastro-erro">{criar.formState.errors.root.message}</p> : null}
          <Button className="botao" type="submit" disabled={criar.formState.isSubmitting}>
            Criar clínica
          </Button>
        </form>
      </Form>
      <section className="ja-tem">
        <div>
          <h2>Já tem uma clínica</h2>
          <p>Informe o e-mail para abrir o login dela.</p>
        </div>
        <Form {...encontrar}>
          <form
            onSubmit={encontrar.handleSubmit(async (valores) => {
              try {
                const slugEncontrado = await enviar("/api/auth/encontrar/", valores);
                window.location.assign(enderecoDaClinica(slugEncontrado));
              } catch (erro) {
                encontrar.setError("root", {
                  message: erro instanceof Error ? erro.message : "Não foi possível concluir agora.",
                });
              }
            })}
          >
            <FormField
              control={encontrar.control}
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
            <Button className="botao" type="submit" disabled={encontrar.formState.isSubmitting}>
              Continuar
            </Button>
            {encontrar.formState.errors.root ? <p className="cadastro-erro">{encontrar.formState.errors.root.message}</p> : null}
          </form>
        </Form>
      </section>
    </>
  );
}
