# Minecraft Build Planner

Planeje construções para Minecraft em um terreno 3D, confira a montagem camada por camada e exporte o resultado como uma estrutura para **Minecraft Java Edition**.

## O que dá para fazer

- Começar em um chunk de 16 × 16 blocos ou ampliar o terreno até 8 × 8 chunks.
- Construir em 3D e consultar a obra completa ou o guia por camadas, com visão de topo e 3D.
- Buscar blocos no inventário e adicioná-los à barra rápida. O catálogo inclui escadas, lajes, cercas, painéis de vidro e vegetação.
- Selecionar regiões para mover, girar em passos de 90°, copiar, colar, apagar, preencher ou salvar como grupo.
- Pedir uma construção ao chat com IA, anexar uma referência visual e revisar a proposta antes de aplicá-la.
- Baixar um arquivo NBT, com a opção de incluir o piso de grama.

## Como usar

1. Escolha um bloco na barra rápida e clique no terreno para colocá-lo. Clique com o botão direito para apagar.
2. Arraste com o botão esquerdo para mover a câmera. Pressione a roda e arraste para girar a vista.
3. Em **Selecionar**, clique em dois cantos. A barra flutuante permite editar a região. Use **Ctrl+C** e **Ctrl+V** para copiar e colar.
4. Abra **Guia por camadas** para acompanhar a construção por altura. Use **Exportar** para baixar o NBT quando terminar.

## Executar localmente

O aplicativo usa Next.js com o App Router. A interface é dividida em componentes JSX e usa Tailwind CSS junto aos estilos existentes. O editor roda no navegador com JavaScript e Three.js, e o Next.js serve a página e a rota de IA em desenvolvimento.

Com Node.js 20.9 ou superior, execute na raiz do projeto:

```bash
npm ci
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Para rodar em produção num servidor Node.js, use `npm run build` e `npm start`.

Para a hospedagem no Sites, `npm run build:sites` exporta a página do Next.js e empacota os arquivos e a rota de IA no Cloudflare Worker em `dist/server/index.js`.

## Chat com IA

Abra **IA**, selecione o provedor e informe sua chave de API e o ID exato do modelo. Para enviar imagem, escolha um modelo com suporte a visão. A chave fica em memória até você recarregar a página ou removê-la. O provedor recebe a conversa, os dados da construção usados como contexto e a imagem anexada, quando presente. O uso pode consumir a cota da sua conta.

## Dados e texturas

As construções e os grupos ficam no navegador. A instalação local e o site hospedado têm armazenamentos separados. O editor abre com texturas de fallback, busca os arquivos oficiais usados no pacote público Bedrock Samples da Mojang e também aceita um pacote de texturas importado pela interface.

Consulte [a documentação técnica](docs/ARQUITETURA.md) para entender os módulos, o fluxo de IA e as melhorias propostas.
