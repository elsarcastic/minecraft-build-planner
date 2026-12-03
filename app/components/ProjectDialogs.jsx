export default function ProjectDialogs() {
  return (
    <>
      <dialog id="exportDialog">
        <div className="sideTitle">
          <h2>Exportar para Minecraft Java</h2>
          <button id="closeExport" aria-label="Fechar">×</button>
        </div>
        <p>
          {"O arquivo "}
          <code id="exportName" />
          {" usa o formato de estrutura do Java 1.21.5."}
        </p>
        <label className="under">
          <input id="includeGrass" type="checkbox" />
          {" Incluir o piso de grama automático"}
        </label>
        <p>
          {"No seu mundo, salve uma estrutura de teste com o nome "}
          <code>planner:teste</code>
          {" usando o Bloco de Estrutura. Coloque o arquivo baixado ao lado de "}
          <code>teste.nbt</code>
          {" e carregue pelo nome "}
          <code>planner:nome_do_arquivo</code>
          {", sem a extensão."}
        </p>
        <button id="downloadStructure">Baixar .nbt</button>
        <p id="exportStatus" role="status" />
      </dialog>
      <dialog id="dimensions">
        <div className="sideTitle">
          <h2>Tamanho do terreno</h2>
          <button id="closeDimensions" aria-label="Fechar">×</button>
        </div>
        <p>Cada chunk adiciona 16 × 16 espaços à base.</p>
        <form id="dimensionForm">
          <div className="dimensionFields">
            <label>
              {"Chunks no eixo X"}
              <input id="chunksX" type="number" required min="1" max="8" />
            </label>
            <label>
              {"Chunks no eixo Z"}
              <input id="chunksZ" type="number" required min="1" max="8" />
            </label>
          </div>
          <p id="dimensionError" role="status" />
          <button type="submit">Aplicar tamanho</button>
        </form>
      </dialog>
      <dialog id="examplesDialog" aria-labelledby="examplesTitle">
        <div className="sideTitle">
          <h2 id="examplesTitle">Exemplos de construção</h2>
          <button id="closeExamples" aria-label="Fechar exemplos">×</button>
        </div>
        <div id="exampleList" />
      </dialog>
      <dialog id="confirm">
        <h2>Começar uma nova construção?</h2>
        <p>Isso substitui a construção que está aberta.</p>
        <div className="tools">
          <button id="cancelNew">Cancelar</button>
          <button id="startNew">Começar do zero</button>
        </div>
      </dialog>
    </>
  );
}
