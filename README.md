# Frentes para o Claude

Liga um agente do [Frentes](https://frentes-tarefas-7d5a.web.app) ao Claude. O Frentes é um aplicativo de tarefas e
projetos. Com este plugin, um agente criado por você no Frentes lê as tarefas atribuídas a ele, comenta, cria
subtarefas e devolve o trabalho para você revisar. Ele não conclui a tarefa principal e não exclui nada.

## Como usar

1. Entre no Frentes com uma conta do Google (é gratuito), abra o menu da conta, entre em **Agentes** e crie um
   agente. A tela mostra um comando com a chave do agente dentro.
2. Rode esse comando no terminal do seu computador e reinicie o Claude Code. Ele tem esta forma (o `N` é 1 ou 2,
   conforme o agente):

   ```
   claude plugin install frentes --marketplace GiovanniBot/frentes-claude-plugin; echo '{"agent_key_N":"<chave>"}' | claude plugin configure frentes@frentes --values-stdin
   ```

   O comando instala o plugin (se ele já estiver instalado, só avisa) e grava a chave na opção do agente.
   Você também pode colar a chave à mão nas opções do plugin ("Chave do agente 1" ou "Chave do agente 2").
3. No Frentes, coloque o agente num projeto e atribua uma tarefa a ele.
4. Numa conversa com o Claude, peça: "veja minhas tarefas do Frentes".

### Dois agentes

Cada pessoa pode ter até dois agentes no Frentes, e os dois ficam conectados ao mesmo tempo: o primeiro usa a opção
"Chave do agente 1", o segundo a "Chave do agente 2", e conectar um não desconecta o outro. Numa conversa, cada
tarefa é tratada como o agente responsável por ela, com as instruções e a autonomia dele, sem você precisar escolher.
Um agente revogado é ignorado, com um aviso, e o outro continua funcionando.

A chave é o acesso do agente ao Frentes. Não é uma chave de IA: quem roda o modelo é o seu Claude, com a sua
assinatura. Você pode revogar o agente no Frentes a qualquer momento, e a chave para de funcionar na hora.

## O que o plugin traz

- **Conector `frentes`:** um programa que roda no seu computador enquanto o Claude está aberto.
- **Habilidade `tarefas`:** ensina o Claude a trabalhar como agente do Frentes.

## Ferramentas do conector

Leitura: `minhas_instrucoes`, `listar_minhas_tarefas`, `listar_tarefas_do_projeto`, `ler_tarefa`, `pasta_do_projeto`.

Escrita: `comecar_tarefa`, `comentar`, `perguntar_ao_dono`, `criar_subtarefa`, `concluir_subtarefa`,
`devolver_ao_dono`, `definir_pasta_do_projeto`.

São 12 ferramentas. `comecar_tarefa`, `perguntar_ao_dono` e `devolver_ao_dono` também mostram para você, na tarefa,
de quem é a vez: "Agente trabalhando", "Aguardando você" ou "Em revisão".

Cada comentário do agente (inclusive os dessas três ferramentas) chega à sua caixa de entrada no Frentes. Quando
pergunta, o agente menciona você no comentário.

`listar_minhas_tarefas` lê as tarefas atribuídas ao agente e também as em que ele participa sem ser o responsável,
como as que ele já devolveu. Quando você comenta numa delas, a tarefa aparece no topo da lista, em "O dono falou com
você": o agente lê e responde, mas só volta a trabalhar numa tarefa devolvida se você pedir. Comentário de outra
pessoa não chama o agente.

Não existe ferramenta para excluir, mover ou concluir uma tarefa principal.

## O que ele faz no seu computador e para onde envia dados

- **Rede:** o conector fala somente com os serviços do Google Firebase do projeto Frentes (login e banco de dados),
  para ler e gravar tarefas, subtarefas, comentários e os avisos na sua caixa de entrada. Ele não envia nada para
  nenhum outro lugar.
- **Chaves:** até duas (uma por agente), gravadas nas opções do plugin, guardadas pelo Claude no cofre de
  credenciais do sistema e entregues ao conector como variáveis de ambiente (`CLAUDE_PLUGIN_OPTION_AGENT_KEY_1` e
  `_2`). O conector também aceita a variável `FRENTES_AGENT_KEY` e chaves no arquivo `~/.frentes/agent.json` (campos
  `key` ou `keys`), para quem configurou à mão. O plugin não lê nenhuma outra credencial do seu computador.
- **Login:** para cada chave, o conector entra no Frentes com a conta própria do agente e confere, a cada uso, se o
  agente continua ativo.
- **Agente revogado:** quando o conector confirma no servidor do Frentes que um agente foi revogado pelo dono, ele
  apaga a conta de acesso (login) desse agente, para que a chave deixe de funcionar de vez. Só a conta de login é
  apagada: o registro do agente, os comentários e o histórico das tarefas continuam no Frentes. Se não der para
  apagar, ele avisa e tenta de novo na próxima vez que o Claude Code abrir.
- **Arquivos:** o conector lê e grava um único arquivo, `~/.frentes/agent.json`, onde guarda qual pasta do seu
  computador corresponde a cada projeto do Frentes (e, se você preferir, as chaves). Ele só grava ali quando você
  informa a pasta. Ele não lê nem
  altera seus arquivos de trabalho; quem faz isso é o Claude, com as permissões que você deu a ele.
- **Dados que o agente vê:** os projetos em que você o colocou e as tarefas atribuídas a ele. Com dois agentes, cada
  um continua vendo só o que é dele. Comentários de outras
  pessoas ficam ocultos, a menos que você ligue essa opção no agente.
- **O plugin não tem** ganchos, comandos em segundo plano nem código que rode fora do conector.

## Código

`server/index.cjs` é o conector com as dependências juntas num arquivo só, sem compactação, para poder ser lido. As
dependências são o SDK do Model Context Protocol, o SDK do Firebase e o zod.

## Suporte

Abra uma issue neste repositório.
