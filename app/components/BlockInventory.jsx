export default function BlockInventory() {
  return (
    <dialog id="catalog" aria-labelledby="catalogTitle">
      <div className="sideTitle">
        <h2 id="catalogTitle">Inventário de blocos</h2>
        <button id="close" aria-label="Fechar">×</button>
      </div>
      <input id="search" placeholder="Buscar blocos…" aria-label="Pesquisar blocos" />
      <div id="blockCategories" className="tabs" aria-label="Categorias de blocos" />
      <div id="results" />
      <p id="inventoryInfo" aria-live="polite">Escolha um bloco para a barra.</p>
    </dialog>
  );
}
