# Frentes para o Claude e o Codex

Liga agentes do [Frentes](https://frentes-tarefas-7d5a.web.app) ao Claude Code ou ao Codex. O Frentes é um aplicativo
de tarefas e projetos. Com este plugin, um agente criado por você no Frentes lê as tarefas atribuídas a ele, comenta,
cria subtarefas e devolve o trabalho para você revisar. Ele marca como concluídas as subtarefas da tarefa que você
passou a ele, à medida que termina cada uma, mas não conclui a tarefa principal e não exclui nada.

O mesmo plugin, com o mesmo conector e a mesma habilidade, serve aos dois programas. Um agente é uma identidade só,
com as mesmas regras, em qualquer um deles.

## Como usar

1. Entre no Frentes com uma conta do Google (é gratuito), abra o menu da conta, entre em **Agentes** e crie um
   agente. A tela mostra a chave do agente e os comandos para conectá-lo, com abas para o Claude e o Codex.
2. Instale o plugin no programa que você usa (uma vez por computador; veja abaixo).
3. Conecte o agente: rode no terminal o comando "Conecte este agente" que o Frentes mostra. Ele precisa do Node.js e
   grava a chave do agente no arquivo `~/.frentes/agent.json` deste computador, sem mexer nos outros agentes já
   conectados. É o mesmo comando para o Claude e o Codex: se você já conectou o agente por um, não precisa repetir
   no outro. A forma dele é:

   ```
   node -e "try{const f=require('fs'), … console.log('Agente conectado neste computador.')}catch(x){…}"
   ```

4. No Frentes, coloque o agente num projeto e atribua uma tarefa a ele.
5. Numa conversa nova, peça: "veja minhas tarefas do Frentes".

### Instalar no Claude Code

```
claude plugin install frentes --marketplace GiovanniBot/frentes-claude-plugin
```

Depois, reinicie o Claude Code.

### Instalar no Codex

```
codex plugin marketplace add GiovanniBot/frentes-claude-plugin
codex plugin add frentes@frentes
```

O Codex não tem opções de plugin para colar a chave; ela vem só do arquivo `~/.frentes/agent.json`, gravado pelo
comando "Conecte este agente" do passo 3.

### Vários agentes

Você pode criar quantos agentes quiser, com modelos da Anthropic ou da OpenAI, e todos ficam conectados ao mesmo
tempo: cada um tem a sua chave na lista `keys` de `~/.frentes/agent.json`, e conectar um não desconecta os outros
(conectar de novo o mesmo agente só troca a chave dele). Numa conversa, cada tarefa é tratada como o agente
responsável por ela, com as instruções e a autonomia dele, sem você precisar escolher. Um agente revogado é
ignorado, com um aviso, e os outros continuam funcionando.

Quem conectou agentes antes da versão 0.5.0 pelas opções "Chave do agente 1" e "Chave do agente 2" do plugin no
Claude não precisa refazer nada: essas opções continuam valendo. Agentes novos usam o comando do Frentes.

A chave é o acesso do agente ao Frentes. Não é uma chave de IA: quem roda o modelo é o seu Claude ou o seu Codex,
com a sua assinatura. Você pode revogar o agente no Frentes a qualquer momento, e a chave para de funcionar na hora.

## Como o agente trabalha numa tarefa de código

O agente trabalha em duas etapas. Primeiro ele **entende**: lê a tarefa e os comentários, estuda o projeto (as regras
dele, onde o pedido mora no código, como coisas parecidas foram feitas) e descobre sozinho o que der. Só pergunta o
que o projeto não responde e que muda o resultado, numa pergunta só, com opções. Depois comenta na tarefa o que
entendeu e o que vai fazer, e monta um plano fechado. Na segunda etapa, um **implementador** (um subagente que vem
neste plugin) recebe o plano e escreve o código; o agente revisa o que voltou antes de devolver a tarefa para você.
Assim um pedido curto, como "arruma o filtro", vira um trabalho bem entendido sem encher a tarefa de perguntas.
O implementador usa o mesmo modelo da conversa e não fala com você: quem conversa é o agente. No Codex, o agente faz
as duas etapas sozinho, na mesma ordem.

## Modo automático

Sem o modo automático, um agente só trabalha quando você abre uma conversa e pede "veja minhas tarefas do Frentes".
Com ele, um programa pequeno do Frentes fica de plantão no seu computador, sem janela, e **só abre uma janela de
terminal, com o Claude Code ou o Codex, na hora em que um agente tem trabalho**:

- quando você atribui uma tarefa ao agente;
- quando você responde a uma pergunta dele;
- quando você menciona o agente com @ num comentário de uma tarefa em que ele participa (ele lê e responde; só volta a
  trabalhar se você pedir). Comentário sem @ não chama o agente, a não ser que seja a resposta a uma pergunta dele.

Nada que outra pessoa faça abre janela. Cada agente tem a opção "Trabalha sozinho" no Frentes (tela Agentes →
Editar); agentes novos já vêm com ela ligada. Uma janela por projeto do Frentes por vez, na ordem de chegada;
projetos diferentes andam ao mesmo tempo. A janela fica aberta quando o agente termina: quem fecha é você.

**Permissões:** valem as que você já configurou no Claude Code e no Codex. O plantão não passa nenhuma opção de
permissão, sandbox ou aprovação aos programas. Quando o programa vai pedir uma permissão, o agente
pergunta na própria tarefa ("Aguardando você"), em linguagem simples, e você responde no comentário de qualquer
lugar: "sim" libera aquele pedido, "sim para tudo" libera os próximos até o agente devolver a tarefa, "não" recusa (o
texto que vier junto vai para o agente como orientação); o que não for claramente um sim conta como não. Só vale a
sua resposta, como dono do agente. Se a pergunta não puder ser feita pela tarefa, a janela espera você e o agente
avisa na tarefa que a confirmação só dá para responder lá. Nada é gravado nas configurações de permissão do Claude
Code nem do Codex. O Codex usa o mesmo caminho, com duas diferenças: enquanto o agente espera a sua resposta na
tarefa, a janela do Codex não mostra o pedido; ela só mostra se a pergunta pela tarefa não der certo, e então o
agente avisa na tarefa que agora é preciso responder lá. E o Codex só roda os ganchos do plugin depois que você os
revisa e confia neles (em `/hooks`), de novo a cada versão nova do plugin; até lá, o pedido aparece só na janela.

**Ferramentas extras da pasta:** se a pasta do projeto tem servidores MCP no `.mcp.json` que você ainda não aprovou
nem recusou no Claude Code, o agente pergunta na tarefa, antes de abrir a janela, se pode usá-los; "sim" (ou "sim
para tudo") permite, "não" recusa, e a escolha fica guardada para a pasta em `~/.frentes/ferramentas-projeto.json`
e vai junto em toda janela do Claude Code aberta ali, que assim não para esperando um Enter.

**Ligar:** o Frentes mostra o comando em Agentes → "Como ligar". Antes, abra ao menos uma vez uma conversa do
Claude Code ou do Codex com o plugin 0.6.0 ou mais novo: é quando a cópia do programa do plantão é criada em
`~/.frentes/bin/frentes.cjs`. O comando chama essa cópia com `plantao ligar`:

- no Windows, cria o atalho "Frentes" na pasta Inicializar (aparece em Gerenciador de Tarefas → Aplicativos de
  inicialização, onde você pode desativar) e mostra o ícone do Frentes na área de notificação, com "Abrir o
  Frentes", "Ver o diário" e "Sair" ("Sair" encerra até o próximo início do Windows);
- no macOS, cria um LaunchAgent do usuário; no Linux, uma entrada de início automático. Nesses sistemas não há
  ícone por enquanto; o plantão funciona igual.

**Desligar:** `plantao desligar` (o Frentes mostra o comando) tira o início automático e encerra o plantão.
`plantao estado` diz se ele está ligado, quais agentes atende e o que há na fila.

**Diário:** `~/.frentes/plantao.log` diz o que o plantão viu, que janela abriu e por que não abriu outra.

O plantão não chama nenhum modelo de IA nem envia nada além do que o conector já envia: ele usa as mesmas chaves de
`~/.frentes/agent.json` e grava no agente só um sinal de presença ("de plantão em <computador>"), que o Frentes
mostra na tela Agentes. Quem conectou um agente pelas opções antigas "Chave do agente 1/2" do plugin no Claude: na
primeira conversa com a versão 0.6.0, a chave é guardada também em `~/.frentes/agent.json`, para o plantão enxergar.

## O que o plugin traz

- **Conector `frentes`:** um programa que roda no seu computador enquanto o Claude Code ou o Codex está aberto.
- **Habilidade `tarefas`:** ensina o programa de IA a trabalhar como agente do Frentes.
- **Ganchos do modo automático:** só nas janelas abertas pelo plantão, perguntam na tarefa quando o programa precisa
  da sua permissão (no Claude Code) ou avisam que ele espera a sua aprovação. Em conversas normais eles saem na hora,
  sem fazer nada.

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
- **Chaves:** uma por agente, na lista `keys` do arquivo `~/.frentes/agent.json`, gravada pelo comando de
  conectar do Frentes, com permissão só para o seu usuário onde o sistema permite. O conector também aceita as
  opções antigas do plugin no Claude (guardadas pelo Claude no cofre de credenciais do sistema e entregues como
  `CLAUDE_PLUGIN_OPTION_AGENT_KEY_1` e `_2`), a variável `FRENTES_AGENT_KEY` e o campo antigo `key` do arquivo. O
  plugin não lê nenhuma outra credencial do seu computador.
- **Login:** para cada chave, o conector entra no Frentes com a conta própria do agente e confere, a cada uso, se o
  agente continua ativo.
- **Agente revogado:** quando o conector confirma no servidor do Frentes que um agente foi revogado pelo dono, ele
  apaga a conta de acesso (login) desse agente, para que a chave deixe de funcionar de vez. Só a conta de login é
  apagada: o registro do agente, os comentários e o histórico das tarefas continuam no Frentes. Se não der para
  apagar, ele avisa e tenta de novo na próxima vez que o programa de IA abrir. Depois de apagar a conta, ele tira a
  chave desse agente de `~/.frentes/agent.json`; se ela estava numa opção antiga do plugin no Claude, só avisa que
  pode ser removida.
- **Arquivos:** fora do modo automático, o conector lê e grava um único arquivo, `~/.frentes/agent.json`, com as chaves dos agentes e qual
  pasta do seu computador corresponde a cada projeto do Frentes. Ele só grava ali quando você informa a pasta, quando
  conecta um agente pelo subcomando `conectar` ou quando tira a chave de um agente revogado. Ele não lê nem altera
  seus arquivos de trabalho; quem faz isso é o programa de IA, com as permissões que você deu a ele.
- **Dados que o agente vê:** os projetos em que você o colocou e as tarefas atribuídas a ele. Com vários agentes, cada
  um continua vendo só o que é dele. Comentários de outras
  pessoas ficam ocultos, a menos que você ligue essa opção no agente.
- **Arquivos do modo automático** (só se você ligar o plantão): a cópia do programa e o ícone em
  `~/.frentes/bin/`, o estado da fila em `~/.frentes/plantao-estado.json`, a instância em execução em
  `~/.frentes/plantao.json`, o diário em `~/.frentes/plantao.log` e os roteiros das janelas em
  `~/.frentes/sessoes/`. No Windows, o atalho "Frentes" na pasta Inicializar.
- **Em segundo plano** só roda o plantão, e só se você o ligar. Os ganchos rodam dentro do Claude Code e do Codex e
  nunca pedem, mudam ou contornam permissão.

## Código

`server/index.cjs` é o conector com as dependências juntas num arquivo só, sem compactação, para poder ser lido. As
dependências são o SDK do Model Context Protocol, o SDK do Firebase e o zod.

## Suporte

Abra uma issue neste repositório.
