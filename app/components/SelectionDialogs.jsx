export default function SelectionDialogs() {
  return (
    <>
      <dialog id="selectionDestination">
        <div className="sideTitle">
          <h2 id="destinationTitle">Destino</h2>
          <button id="closeDestination" aria-label="Fechar">×</button>
        </div>
        <p>Informe o canto inferior da região no terreno.</p>
        <form id="destinationForm">
          <div className="destinationFields">
            <label>
              {"X "}
              <input id="destX" type="number" min="0" required />
            </label>
            <label>
              {"Y "}
              <input id="destY" type="number" min="0" required />
            </label>
            <label>
              {"Z "}
              <input id="destZ" type="number" min="0" required />
            </label>
          </div>
          <p id="destinationError" role="status" />
          <button type="submit">Confirmar destino</button>
        </form>
      </dialog>
      <dialog id="groupNameDialog">
        <div className="sideTitle">
          <h2>Salvar grupo</h2>
          <button id="closeGroupName" aria-label="Fechar">×</button>
        </div>
        <form id="groupNameForm">
          <label>
            {"Nome do grupo "}
            <input id="groupName" required maxLength="60" />
          </label>
          <p id="groupNameError" role="status" />
          <button type="submit">Salvar</button>
        </form>
      </dialog>
      <dialog id="groupsDialog">
        <div className="sideTitle">
          <h2>Grupos salvos</h2>
          <button id="closeGroups" aria-label="Fechar">×</button>
        </div>
        <div id="groupList" />
      </dialog>
    </>
  );
}
