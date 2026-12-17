# ADR-0033 — Agendamento público: a pessoa escolhe antes de ter conta, e o banco só recebe depois

> **Status:** ✅ **implementada** — 17/12/2026, a pedido de **Dryelle**. Provada por guarda estrutural
> (24 casos, **11 sabotagens** vermelhas), `tsc` e `eslint` limpos nos arquivos tocados, e vista rodando no
> navegador **até a tela de entrar/criar conta e a tela de revisão** (§6). **Não foi vista a volta depois do
> login, nem o pagamento, nem nada em produção.**
>
> **Contexto em uma linha:** o agendamento só existia logado (`/paciente/agendamento`); o pedido foi abrir uma
> vitrine pública de médicos e horários, deixar a pessoa escolher, e só então pedir login ou cadastro — sem
> gerar usuário nem consulta duplicados ou órfãos se ela desistir antes de pagar.
>
> **Princípios:** A (segurança e LGPD são requisito), E (decisão com alternativa rejeitada). **Fase:** 2.
> **Fundamento:** o próprio código (`reservarConsulta`, `liberarReservasExpiradas`, `/registrar-se`,
> `lib/auth/destino-interno.ts`) e OWASP A01 (redirecionamento aberto). **Nenhuma norma externa foi citada.**

## §1 — O que já existia e foi reaproveitado

| peça                                                                        | papel no fluxo novo                                                             |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `listarMedicosDisponiveis`, `listarHorariosLivres`                          | já eram **públicas** (só leem) — alimentam a vitrine                            |
| `AgendamentoListaMedicos` e `AgendamentoPerfilHorarios`                     | o layout novo do agendamento, usado igual na vitrine                            |
| `/registrar-se` e `/entrar`                                                 | cadastro e login existentes; a conta nasce na **confirmação do e-mail** (Clerk) |
| `reservarConsulta` → `iniciarAguardoPagamento` → `AgendamentoPagamentoStep` | reserva com prazo de 30 min, pagamento e confirmação — **a mesma tela final**   |
| `liberarReservasExpiradas` (cron `/api/agendamento/expirar`)                | quem reserva e não paga tem o horário liberado sozinho                          |

## §2 — Decisões

**D-01 — A escolha vira uma _intenção_ na URL, não uma linha no banco.** `lib/agendamento/intencao.ts` (função
pura): `?medico=<id>&quando=<ISO>`, nada mais. Observações (texto livre, possivelmente clínico) **não** entram na
URL — são pedidas na revisão, depois do login. URL vai para histórico, log de proxy e `Referer`.

**D-02 — A vitrine (`/agendamento`) só lê.** Rota pública no `middleware.ts`; o componente importa das actions **só
`listar*`**, não toca o banco e não guarda nada no navegador. Quem já tem sessão pula a etapa de conta.

**D-03 — A conta nasce na confirmação do e-mail (Clerk).** _Retificada em 17/12/2026 — a primeira versão ficou
registrada abaixo._ O "Criar minha conta" **e o "Já tenho conta" não saem mais do fluxo** (o login foi movido para dentro em
17/12/2026, a pedido do dono: `AgendamentoEntrada` reaproveita o `FormularioDeEntrada` oficial, com o código por
e-mail quando o Clerk pedir e a regra do paciente liberado pela equipe; entrou, vai à revisão). A única saída é
"Outras formas de entrar" (Google, esqueci a senha), que só existem no widget do Clerk de `/entrar` e levam a volta
embutida. O "Criar minha conta": abre um cadastro básico na própria etapa de identificação (`AgendamentoCadastro`: nome, e-mail,
telefone, senha e aceite), que usa o mesmo Clerk (`signUp.create` → código de e-mail → `setActive`) e, confirmado o
código, segue para a revisão. O e-mail é único no Clerk, e a conta só passa a existir quando o código é confirmado —
quem desiste antes disso não gera `users` nem `pacientes`. "Corrigir meus dados" usa `signUp.update`, nunca um
segundo `create` (o Clerk responderia "e-mail já existe" a quem está no meio do próprio cadastro).

> _Versão anterior (D-03, 16/12/2026):_ o "Criar minha conta" levava a `/registrar-se?redirect_url=…` e o "Já tenho conta" a
> `/entrar?redirect_url=…`. Trocada a
> pedido do dono: sair do fluxo no meio quebrava o padrão visual e o indicador de etapas.

**D-08 — Uma casca e um indicador de etapas para o fluxo inteiro.** `AgendamentoEtapas` (um componente) serve a
vitrine e o wizard logado. O fluxo vindo do público mostra 5 etapas (Médico · Data/Hora · Identificação · Revisão ·
Pagamento); o logado, as 4 de sempre. A vitrine usa uma casca única: altura mínima de uma tela (menos o cabeçalho),
conteúdo centralizado na vertical e na horizontal, para que a lista de médicos caiba na primeira visualização e o
rodapé apareça logo depois, e para que altura e alinhamento não mudem ao trocar de etapa.

**D-04 — A reserva nasce de UM clique, numa tela de revisão.** `/paciente/agendamento` lê a intenção
(`lerIntencao`, que recusa data passada, parâmetro repetido, id vazio ou gigante) e abre `AgendamentoRevisao`:
médico, data, horário, valor, os dados do próprio paciente e as observações. Só "Reservar e ir para o pagamento"
chama `reservarConsulta` e já abre o pagamento. Nenhum `useEffect` reserva.

**D-05 — Sem duplicar.** (a) O botão trava enquanto reserva (duplo clique). (b) Uma **reserva ativa vence a
intenção**: quem reabre o link depois de reservar retoma a reserva. (c) `reservarConsulta` passou a ser
**idempotente para a mesma pessoa**: o índice único (`medico + horário`, status ≠ cancelada) dava 23505 → "outra
pessoa reservou"; agora, se o dono da reserva ativa e dentro do prazo é o próprio paciente, devolve a dela.
(d) Quem abandona a revisão não deixa nada no banco; quem abandona o pagamento tem o horário liberado pelo cron.

**D-06 — `redirect_url` do cadastro passa pelo `destinoInternoSeguro`.** O login já passava; o cadastro o entregava
cru ao `router.push` (`/registrar-se?redirect_url=//site-falso.com`). Como o fluxo novo passou a usar o
parâmetro, ele ficou restrito a caminho nosso. O cadastro pelo Google também volta ao destino pedido (o padrão
continua `/redirect`).

**D-07 — O botão "Agendar consulta" no cabeçalho só para quem não entrou** (`Navbar` — que é o cabeçalho da home
em produção — e `NavDaHome`, da prévia da nova home).

## §3 — Alternativas rejeitadas

- **Conta-sombra / pré-usuário criado ao escolher o horário.** Criaria `users` para e-mail que ninguém provou ser
  seu (quem digitasse o e-mail alheio "ocuparia" a conta), e deixaria órfão tudo que fosse abandonado.
- **Reservar o horário antes do cadastro (reserva anônima com prazo).** Resolve a perda do horário durante o
  cadastro, mas permite a um robô travar a agenda inteira sem ter conta, e `consultas.pacienteId` é `NOT NULL`.
- **Guardar a escolha em `sessionStorage`.** Some se o cadastro abrir em outra aba; a URL sobrevive e é a que o
  `redirect_url` já carrega.
- ~~**Cadastro novo e enxuto só para este fluxo.**~~ _Rejeitada em 16/12 e **revertida em 17/12/2026** a pedido do
  dono._ O risco apontado (um oitavo criador de ficha) é contido assim: o formulário **não grava nada** no nosso
  banco — quem cria a conta é o Clerk, e `users`/`pacientes` nascem pelo caminho de sempre (`/redirect` e o webhook
  do Clerk). Os textos de erro foram extraídos para `lib/auth/erro-do-clerk.ts`, sem tocar `/registrar-se`.

## §4 — Consequências e o que ficou de fora

- 🔴 **O horário não fica preso durante o cadastro.** Se outra pessoa o reservar enquanto a pessoa cria a conta, a
  revisão avisa ("esse horário acabou de ser ocupado") e volta à grade do mesmo médico.
- 🔴 **O cadastro básico da etapa NÃO pede endereço** (confirmado pelo dono em 17/12/2026, §5). `/registrar-se` pede **CEP e número**, por decisão do dono de
  **14/09/2026**; o formulário inline (nome, e-mail, telefone, senha, aceite) não pede. Quem se cadastra por aqui
  entra sem endereço e é cobrado pelo `AvisoDeEnderecoPendente` do painel. É regra de negócio e **pergunta ao
  dono** (§5) — não foi presumida.
- ⚠️ `reservarConsulta` ainda não impede a MESMA pessoa de reservar **horários diferentes** em paralelo (já era
  assim no fluxo logado). Cada uma expira sozinha em 30 min.
- ⚠️ No cadastro pelo Google a linha de `users`/`pacientes` vem do webhook; numa corrida rara a revisão mostra o
  erro "cadastro de paciente não encontrado" e basta recarregar.

## §5 — Perguntas ao dono

1. O endereço (CEP + número) pode ser pedido **depois** neste caminho (como está hoje, com o aviso do painel), ou
   volta a ser obrigatório no cadastro da etapa? E CPF e data de nascimento — que o site de referência pede e o
   cadastro atual **não** coleta — entram?
2. Aceita-se que o horário **não** fique preso durante o cadastro (D-04/§4)?

> **Resposta do dono à pergunta 1 (17/12/2026):** _sem endereço, sem CPF_ — o cadastro da etapa fica com nome,
> e-mail, telefone, senha e aceite; o endereço é pedido depois, pelo aviso do painel. CPF e data de nascimento
> **não** entram. A pergunta 2 segue em aberto.

## §6 — O que foi e o que não foi verificado

**Feito:** guarda `o-agendamento-publico-so-grava-depois-da-conta` (46 casos; 11 sabotagens vermelhas na primeira
rodada e mais 12 nos casos do cadastro inline, das etapas e da casca e 8 nos do login inline — todas vermelhas, e depois de restaurar, 46/46); `tsc` sem erro nos arquivos tocados; `eslint` sem erro; navegador: `/agendamento` deslogado
(lista → perfil e horários → "Falta pouco…" com os links de cadastro e login corretos), menu móvel do cabeçalho,
a etapa de identificação com o cadastro inline (validação, 2 colunas) em 1366×650 e 375×812 — sem rolagem horizontal, rodapé logo após a primeira tela nas etapas Médico, Data/Hora e Identificação —, e a revisão numa página temporária de teste (já apagada), com a intenção conferida contra o médico e a agenda do
banco local.

**Não feito:** o envio do cadastro inline ao Clerk e o código de e-mail (só a validação local foi vista), o indicador de 5 etapas dentro de `/paciente/agendamento` (exige sessão), login/cadastro de verdade (o Clerk de desenvolvimento é um IdP remoto), o clique de "Reservar e ir
para o pagamento", o pagamento e a confirmação final — esses trechos são **código existente reaproveitado**, não
reexecutado. Nenhum `pnpm build` (a fonte do Google não baixa neste ambiente). Neste Windows, 4 guardas antigos
(`a-confirmacao-paga-nao-e-action-publica`, `a-expiracao-respeita-o-pagamento-em-curso`,
`o-login-sem-codigo-e-individual-e-nao-vaza`, `o-redirect-usa-o-dominio-publico`) ficam vermelhos — **medido**: os
mesmos 4, nos mesmos casos, num `origin/main` limpo. Não vêm desta mudança; o CI (Linux) é quem os arbitra.
