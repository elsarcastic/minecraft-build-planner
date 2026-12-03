# Como funciona o Minecraft Build Planner

## Estrutura do projeto

| Arquivo | Responsabilidade |
| --- | --- |
| [app/page.jsx](../app/page.jsx) e [app/layout.jsx](../app/layout.jsx) | Página e layout do Next.js. A página carrega o módulo do editor no navegador após a hidratação. |
| [app/components/](../app/components/) e [public/editor/style.css](../public/editor/style.css) | Componentes de interface do editor, inventário, guia, seleção e chat. O Tailwind é compilado no build sem o reset global, preservando os estilos existentes. |
| [public/editor/app.js](../public/editor/app.js) | Estado do projeto, entradas do usuário, catálogo, persistência e integração dos módulos. |
| [public/editor/block-shapes.js](../public/editor/block-shapes.js) e [public/editor/selection.js](../public/editor/selection.js) | Geometrias parciais, orientação das escadas, coleta de regiões, giro e validação de destino. |
| [public/editor/software-renderer.js](../public/editor/software-renderer.js) | Renderização de fallback quando o WebGL está indisponível. |
| [public/editor/texture-pack.js](../public/editor/texture-pack.js) e [public/editor/bedrock-textures.js](../public/editor/bedrock-textures.js) | Leitura e persistência de pacotes importados e mapeamento para arquivos oficiais Bedrock. |
| [public/editor/examples.js](../public/editor/examples.js) e [public/editor/sculptures.js](../public/editor/sculptures.js) | Construções de exemplo. |
| [public/editor/java-structure.js](../public/editor/java-structure.js) | Exportação NBT compactada, com paleta, coordenadas relativas e propriedades dos blocos suportados. |
| [public/editor/ai-batches.js](../public/editor/ai-batches.js) e [public/editor/ai-proposal.js](../public/editor/ai-proposal.js) | Geração em etapas, validação das operações e cálculo das edições resultantes. |
| [public/editor/openrouter.js](../public/editor/openrouter.js) e [worker/build-ai.mjs](../worker/build-ai.mjs) | Chamadas aos provedores e tratamento das respostas e erros. O mesmo handler atende a rota Next.js e o Worker publicado. |
| [scripts/build-worker.mjs](../scripts/build-worker.mjs) | Empacotamento dos arquivos do frontend com o Worker. |

## Terreno, edição e persistência

- A unidade de edição é uma célula `[x, y, z]`. X e Z cobrem o terreno horizontal, Y representa a altura de 0 a 319. Um chunk mede 16 × 16 no plano, com configuração de 1 a 8 chunks por eixo horizontal.
- O projeto combina um piso implícito de `grass_block` em Y=0 com um mapa esparso de edições. Cada chave tem o formato `"x,y,z"`. Um ID coloca ou substitui um bloco. `null` representa uma remoção explícita, como um buraco no piso padrão.
- A seleção reúne células em uma região retangular. Mover ou girar calcula um destino em prévia e bloqueia posições fora do mundo ou ocupadas por blocos externos à seleção. Escadas giradas recebem um sufixo interno de orientação. A exportação converte esse sufixo em uma propriedade NBT.
- O modo de construção exibe a obra inteira. O guia restringe a visualização à camada escolhida e pode mostrar as inferiores. O Three.js renderiza blocos com malhas instanciadas por material. Há um renderizador por software para ambientes sem WebGL.
- Construções, configurações e grupos usam `localStorage`. O histórico de desfazer e a área de transferência da seleção ficam em memória. Pacotes importados usam IndexedDB. As texturas oficiais são carregadas por arquivo, com deduplicação em memória por aba. Entre sessões, o cache HTTP depende do navegador e da resposta da origem.
- O exportador Java escreve uma estrutura `.nbt` com os blocos da área ocupada. O piso implícito pode ser incluído. O arquivo exporta a construção como estrutura, com os blocos representados pela paleta Java.

## Como a IA funciona hoje

1. O usuário configura a chave e o modelo. A chave fica em memória. O navegador prepara, quando presente, uma imagem JPEG reduzida para enviar junto da mensagem.
2. `aiContext()` reúne largura, profundidade, Y máximo, presença do piso padrão e todas as edições explícitas. A instrução de sistema inclui o catálogo inteiro com IDs e nomes em português, regras de coordenadas e o formato esperado. A chamada leva até 12 mensagens anteriores e as operações JSON das propostas anteriores na conversa. O limite local para o estado é de 25 mil células editadas.
3. OpenRouter é chamado diretamente pelo navegador. OpenAI, Gemini, Groq e Kafox passam pelo `POST /api/build-ai`. O Worker valida origem, formato da chave, modelo, mensagens e tamanho do payload. Ele encaminha a requisição ao provedor configurado.
4. O modelo retorna uma mensagem e operações de preenchimento inclusivo. Cada operação tem `from`, `to` e `block`; `air` representa remoção. Operações posteriores sobrescrevem as anteriores na mesma célula. O validador rejeita IDs desconhecidos, coordenadas inválidas e propostas cujo volume acumulado ultrapasse 24 mil células, contando sobreposições.
5. Quando o provedor sinaliza saída truncada, o planner descarta a saída incompleta e pede novos lotes. O limite é de 12 chamadas no total, contando a inicial. Cada lote recebe o estado original, histórico, imagem quando anexada e as operações acumuladas até ali. Respostas que estouram outros limites ou retornam JSON inválido seguem o fluxo de erro.
6. O usuário vê o resumo de colocações e remoções e decide se aplica. A proposta não altera o mapa até ser confirmada. O planner confere que o mundo continua igual ao snapshot inicial, grava o patch e permite desfazer a aplicação inteira.

Exemplo de retorno válido para um terreno de pelo menos 16 × 16:

```json
{
  "message": "Base de pedra de 5 × 5.",
  "operations": [
    { "from": [4, 1, 4], "to": [8, 1, 8], "block": "stone_bricks" }
  ]
}
```

## Melhorias identificadas

| Prioridade | Achado no código | Mudança proposta e como verificar |
| --- | --- | --- |
| P0 · Contexto espacial | A IA recebe o terreno, porém não sabe o que está selecionado, qual camada está aberta ou quais grupos o usuário salvou. | Enviar os limites da seleção, a camada ativa quando o guia estiver aberto, grupos referenciados e um recorte dos blocos ao redor. Verificar que “coloque um telhado sobre esta seleção” resolve a região certa e preserva a construção ao lado. |
| P0 · Estado da conversa | O histórico guarda o JSON da proposta antes de saber se foi aplicado. O modelo pode interpretar uma proposta descartada como parte da obra. | Registrar cada proposta com estado `pending`, `applied` ou `discarded` e guardar um resumo curto no histórico. Usar o mundo atual como fonte de verdade e incluir a revisão associada à aplicação. Testar “aumente a janela anterior” após aplicar, descartar e desfazer. |
| P0 · Proteção e revisão | A instrução pede preservar a obra. A validação permite substituir ou apagar qualquer bloco dentro do terreno. A revisão exibe contagens, sem mostrar a região alterada. | Definir um escopo de edição e distinguir adições, substituições e remoções. Mostrar a região do patch na cena, destacar conflitos com a obra e pedir confirmação específica para alterações destrutivas. Testar um pedido de anexo que tenta apagar a casa existente. |
| P1 · Contexto por orçamento | O catálogo inteiro e todas as edições viajam em cada requisição. O teto de 25 mil registros não considera o orçamento do modelo nem a relevância espacial. | Enviar resumo global, recorte exato da área e IDs de materiais usados ou solicitados. Preservar blocos dos grupos referenciados e oferecer busca de catálogo sob demanda. Comparar tamanho do payload e taxa de propostas válidas com a mesma construção antes e depois. |
| P1 · Lotes e cotas | A geração em etapas começa só após truncamento explícito. O contexto é repetido a cada chamada e cresce com as operações já produzidas. | Começar pedidos grandes por um plano curto com etapas identificadas. Manter o plano e o patch acumulado no cliente, enviar apenas o contexto necessário à etapa atual e validar cada lote. Exibir quantas chamadas foram feitas e oferecer cancelamento em todos os provedores. Testar truncamento, 429 e cancelamento sem aplicar patches parciais. |
| P1 · Semântica dos blocos | A instrução conhece IDs e nomes, mas não descreve como posicionar escadas, lajes, cercas ou materiais que exigem suporte. | Definir atributos públicos como `facing` e, quando o editor suportar, `half`. Traduzir internamente para a representação do editor e validar atributos por tipo de bloco. Testar uma escada com orientação definida da resposta até o NBT. |
| P2 · Respostas por provedor | A configuração aceita um modelo, sem declarar suas capacidades de visão, saída estruturada ou limites. O parser exige JSON mesmo para respostas textuais. | Manter uma camada de capacidades por provedor/modelo e separar resposta informativa de proposta de edição. Aplicar esquema de saída quando suportado e tratar incompatibilidade antes de anexar imagem. Testar com respostas simuladas, sem gastar cota real. |
| P2 · Manutenção e escala | Editor, catálogo, persistência e chat estão reunidos em `app.js`. Edições serializam o projeto e podem reconstruir a cena inteira. | Extrair estado e contexto da IA em módulos puros, versionar o formato salvo e medir o custo de salvar e renderizar por tamanho de terreno. Considerar reconstrução de malhas por chunk depois de medir. Usar o mesmo catálogo para inventário, IA e exportação. |

### Primeiro recorte para implementar

Criar um módulo de contexto com versão explícita, como `plannerContext.version = 1`, reunindo:

- **Terreno** com dimensões, eixo vertical, regra do piso padrão e revisão do mundo.
- **Foco** com seleção, modo atual e camada ativa quando pertinente.
- **Entorno** com limites consultados e edições explícitas nessa área, incluindo remoções. Informar o que a IA pode assumir sobre células ausentes dentro do recorte. Fora dele, a ocupação é desconhecida.
- **Materiais** com IDs canônicos, nomes pesquisáveis e atributos suportados dos blocos relevantes.
- **Histórico** com resumos das propostas recentes e seus estados de revisão, em vez de repetir todos os JSONs anteriores.

Passar a seleção como alvo sugerido quando houver ambiguidade e pedir confirmação quando o pedido apontar para outro local. Validar o patch com o mesmo contrato usado pelo editor e mostrar a prévia antes de aplicar. A primeira versão pode usar os dados da própria página, sem criar outra API ou exigir que o modelo consiga chamar ferramentas.

Se o recorte inicial ficar pequeno demais para pedidos complexos, adicionar consultas controladas, como ler uma região, listar o resumo dos grupos e buscar blocos no catálogo. Essas consultas podem usar o estado local, retornar resultados limitados e manter a aplicação de alterações vinculada à revisão do usuário.

### Cenários para validar a evolução

| Pedido ou condição | Resultado esperado |
| --- | --- |
| “Coloque um telhado sobre esta seleção”, com outra casa ao lado | A proposta usa os limites selecionados e preserva a casa adjacente. |
| “Continue a torre” depois de descartar a primeira proposta | A IA identifica que a torre ainda não existe no terreno. |
| Pedido baseado em imagem com modelo sem visão | O editor identifica a incompatibilidade antes de enviar a imagem. |
| Geração longa com truncamento, 429 ou cancelamento | O editor informa a etapa e as chamadas realizadas. O mundo continua igual. |
| Escada, laje e cerca em um pedido com exportação | O patch usa IDs válidos e a orientação proposta é preservada onde o formato do bloco suporta. |
| Mundo alterado enquanto a IA responde | A proposta antiga é invalidada e o usuário pode gerar outra com o contexto atualizado. |

A análise acima descreve o código atual e propõe mudanças. Os cenários são critérios de aceitação para futuras implementações.
