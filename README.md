# Frentes para o Claude

Liga um agente do [Frentes](https://frentes-tarefas-7d5a.web.app) ao Claude. O Frentes é um aplicativo de tarefas e
projetos. Com este plugin, um agente criado por você no Frentes lê as tarefas atribuídas a ele, comenta, cria
subtarefas e devolve o trabalho para você revisar. Ele não conclui a tarefa principal e não exclui nada.

## Como usar

1. Entre no Frentes com uma conta do Google (é gratuito), abra o menu da conta, entre em **Agentes** e crie um
   agente. Copie a chave que aparece.
2. Instale este plugin e cole a chave quando ele pedir:

   ```
   /plugin install frentes --marketplace GiovanniBot/frentes-claude-plugin
   ```
3. No Frentes, coloque o agente num projeto e atribua uma tarefa a ele.
4. Numa conversa com o Claude, peça: "veja minhas tarefas do Frentes".

A chave é o acesso do agente ao Frentes. Não é uma chave de IA: quem roda o modelo é o seu Claude, com a sua
assinatura. Você pode revogar o agente no Frentes a qualquer momento, e a chave para de funcionar na hora.

## O que o plugin traz

- **Conector `frentes`:** um programa que roda no seu computador enquanto o Claude está aberto.
- **Habilidade `tarefas`:** ensina o Claude a trabalhar como agente do Frentes.

## Ferramentas do conector

Leitura: `minhas_instrucoes`, `listar_minhas_tarefas`, `listar_tarefas_do_projeto`, `ler_tarefa`, `pasta_do_projeto`.

Escrita: `comentar`, `criar_subtarefa`, `concluir_subtarefa`, `devolver_ao_dono`, `definir_pasta_do_projeto`.

Não existe ferramenta para excluir, mover ou concluir uma tarefa principal.

## O que ele faz no seu computador e para onde envia dados

- **Rede:** o conector fala somente com os serviços do Google Firebase do projeto Frentes (login e banco de dados),
  para ler e gravar tarefas, subtarefas e comentários. Ele não envia nada para nenhum outro lugar.
- **Chave:** é pedida na instalação, guardada pelo Claude no cofre de credenciais do sistema e entregue ao conector
  como variável de ambiente. O plugin não lê nenhuma outra credencial do seu computador.
- **Arquivos:** o conector lê e grava um único arquivo, `~/.frentes/agent.json`, onde guarda qual pasta do seu
  computador corresponde a cada projeto do Frentes. Ele só grava ali quando você informa a pasta. Ele não lê nem
  altera seus arquivos de trabalho; quem faz isso é o Claude, com as permissões que você deu a ele.
- **Dados que o agente vê:** os projetos em que você o colocou e as tarefas atribuídas a ele. Comentários de outras
  pessoas ficam ocultos, a menos que você ligue essa opção no agente.
- **O plugin não tem** ganchos, comandos em segundo plano nem código que rode fora do conector.

## Código

`server/index.cjs` é o conector com as dependências juntas num arquivo só, sem compactação, para poder ser lido. As
dependências são o SDK do Model Context Protocol, o SDK do Firebase e o zod.

## Suporte

Abra uma issue neste repositório.
