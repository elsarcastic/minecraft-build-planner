export default function LayerGuide() {
  return (
    <aside id="guide" hidden>
      <section className="side">
        <div className="sideTitle">
          <h2>Camadas</h2>
        </div>
        <p>Escolha uma altura para consultar.</p>
        <div id="layers" />
        <label className="under">
          <input id="under" type="checkbox" checked />
          {" Mostrar camadas inferiores"}
        </label>
      </section>
      <section className="side">
        <div className="sideTitle">
          <h2>Materiais</h2>
          <span id="total" />
        </div>
        <div className="tabs materials">
          <button id="byLayer" aria-pressed="true">Nesta camada</button>
          <button id="byAll" aria-pressed="false">Construção</button>
        </div>
        <div id="counts" />
      </section>
    </aside>
  );
}
