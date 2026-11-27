'use strict'
/**
 * Gancho do modo automático do Frentes (DP-036). Quando o Claude Code ou o Codex
 * vai pedir aprovação ao dono numa janela aberta pelo plantão, o agente avisa na
 * tarefa ("Aguardando você"); depois que uma ferramenta roda, o estado volta a
 * "Agente trabalhando". Só avisa: não pede, muda nem contorna permissão nenhuma
 * e não escreve nada na saída.
 *
 * Em conversas normais (sem FRENTES_AUTO=1) sai na hora, sem carregar o conector.
 */
if (process.env.FRENTES_AUTO === '1') {
  const path = require('path')
  const resumed = process.argv.slice(1).some((a) => a === '--retomou' || a === 'retomou')
  const server = path.join(__dirname, '..', 'server', 'index.cjs')
  process.argv = [process.argv[0], server, 'avisar-espera', ...(resumed ? ['--retomou'] : [])]
  require(server)
}
