export default function ProjectHeader() {
  return (
    <header className="relative">
      <h1 className="brand">
        <span className="mark" aria-hidden="true" />
        {"Minecraft Build Planner"}
      </h1>
      <div className="headerRight">
        <span id="saved">Salvo neste navegador</span>
        <button id="exportStructure">Exportar</button>
        <button id="textures">Texturas</button>
        <button id="openExamples">Exemplos</button>
        <button id="new">＋ Nova construção</button>
      </div>
    </header>
  );
}
