/**
 * Chave do botão "Agendar consulta" no cabeçalho (`Navbar` e `NavDaHome`).
 *
 * 🔴 Desligado em 17/12/2026 a pedido do dono ("por enquanto"): o agendamento público existe e
 * `/agendamento` continua respondendo por link direto, mas o cabeçalho não o anuncia. Para
 * religar, troque para `true` — o botão volta só para quem não entrou, como antes (ADR-0033).
 *
 * Fica numa constante, e não apagado do JSX, para o botão voltar com uma linha e para os guardas
 * continuarem provando que, ligado, ele aparece só para quem não tem sessão.
 */
export const MOSTRAR_AGENDAR_NO_CABECALHO = false;
