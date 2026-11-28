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
 *   recusa). Escreve no stdout só a decisão (como `--negado` e `--antes`); qualquer erro
 *   sai sem nada, e o pedido aparece na janela (no Codex, o agente avisa na tarefa
 *   que agora é preciso responder lá).
 * - `--negado` (gancho PermissionDenied do Claude Code, síncrono): o modo auto
 *   barrou uma ação sem pedido; ela fica anotada e o modelo pode tentar de novo.
 * - `--antes` (gancho PreToolUse do Claude Code, síncrono): a nova tentativa da
 *   ação anotada vira pedido de permissão (que o `--permissao` pergunta na tarefa).
 *   Sem ação anotada, sai na hora, sem carregar o conector.
 * - `--aguardar` (gancho Stop do Claude Code, com asyncRewake): o agente terminou
 *   a vez; o vigia espera um chamado do plantão para a mesma tarefa e, quando
 *   chega, sai com código 2 e o pedido no stderr, o que acorda a mesma conversa.
 *
 * Os outros modos só avisam e esperam: não pedem, mudam nem contornam permissão
 * nenhuma, e nunca escrevem no stdout.
 */
/** Há ação barrada anotada e ainda não usada para a tarefa desta janela? Leitura rápida do estado; erro = não. */
function blockedPending() {
  try {
    const fs = require('fs')
    const path = require('path')
    const clean = (s) => String(s || '').replace(/[^A-Za-z0-9_-]/g, '')
    const key = `${clean(process.env.FRENTES_AGENT_ID)}/${clean(process.env.FRENTES_TASK_ID)}`
    const file = path.join(require('os').homedir(), '.frentes', 'plantao-estado.json')
    const list = ((JSON.parse(fs.readFileSync(file, 'utf8')).permissions || {})[key] || {}).blocked
    return Array.isArray(list) && list.some((b) => b && b.usedAt === undefined && Date.now() - b.deniedAt < 10 * 60_000)
  } catch {
    return false
  }
}

if (process.env.FRENTES_AUTO === '1') {
  const path = require('path')
  const args = process.argv.slice(1)
  const server = path.join(__dirname, '..', 'server', 'index.cjs')
  const ids = process.env.FRENTES_TASK_ID && process.env.FRENTES_AGENT_ID
  if (args.includes('--negado')) {
    // PermissionDenied (Claude Code, modo auto): anota a ação barrada e pede nova tentativa, que vira pergunta ao dono.
    if (ids) {
      process.argv = [process.argv[0], server, 'permissao-negada']
      require(server)
    }
  } else if (args.includes('--antes')) {
    // PreToolUse: roda a cada ferramenta, então só carrega o conector se há ação barrada anotada nesta tarefa.
    if (ids && blockedPending()) {
      process.argv = [process.argv[0], server, 'antes-da-ferramenta']
      require(server)
    }
  } else if (args.includes('--permissao') || args.includes('permissao')) {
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
