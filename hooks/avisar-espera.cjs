'use strict'
/**
 * Ganchos do modo automático do Frentes (DP-036), só em janelas abertas pelo
 * plantão. Em conversas normais (sem FRENTES_AUTO=1) sai na hora, sem carregar
 * o conector nem escrever nada.
 *
 * - Sem opção (gancho Notification do Claude Code): a janela vai pedir aprovação
 *   ao dono; o agente avisa na tarefa ("Aguardando você").
 * - `--retomou`: depois que uma ferramenta roda, o estado volta a "Agente trabalhando".
 * - `--falhou` (gancho StopFailure do Claude Code): a vez terminou por um erro
 *   do Claude Code (ex.: conexão perdida); o agente avisa o dono na tarefa.
 * - `--permissao` (gancho PermissionRequest do Claude Code, síncrono, DP-042) ou
 *   `permissao codex` (o mesmo gancho no Codex, sem traços porque o `node -e` do
 *   codex.json recusa opções com traço): o agente pergunta ao dono na tarefa e
 *   responde ao programa com o que o dono escreveu ("sim", "sim para tudo" ou
 *   recusa). É o único modo que escreve no stdout, e só a decisão; qualquer erro
 *   sai sem nada, e o pedido aparece na janela (no Codex, o agente avisa na tarefa
 *   que agora é preciso responder lá).
 * - `--aguardar` (gancho Stop do Claude Code, com asyncRewake): o agente terminou
 *   a vez; o vigia espera um chamado do plantão para a mesma tarefa e, quando
 *   chega, sai com código 2 e o pedido no stderr, o que acorda a mesma conversa.
 *
 * Os outros modos só avisam e esperam: não pedem, mudam nem contornam permissão
 * nenhuma, e nunca escrevem no stdout.
 */
if (process.env.FRENTES_AUTO === '1') {
  const path = require('path')
  const args = process.argv.slice(1)
  const server = path.join(__dirname, '..', 'server', 'index.cjs')
  if (args.includes('--permissao') || args.includes('permissao')) {
    if (process.env.FRENTES_TASK_ID && process.env.FRENTES_AGENT_ID) {
      process.argv = [process.argv[0], server, 'pedir-permissao', ...(args.includes('codex') ? ['--codex'] : [])]
      require(server)
    }
  } else if (args.includes('--aguardar')) {
    if (process.env.FRENTES_TASK_ID && process.env.FRENTES_AGENT_ID) {
      process.argv = [process.argv[0], server, 'aguardar-chamado']
      require(server)
    }
  } else {
    const resumed = args.some((a) => a === '--retomou' || a === 'retomou')
    const failed = args.includes('--falhou')
    process.argv = [process.argv[0], server, 'avisar-espera', ...(failed ? ['--falhou'] : resumed ? ['--retomou'] : [])]
    require(server)
  }
}
