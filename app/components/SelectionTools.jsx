export default function SelectionTools() {
  return (
    <div id="selectionTools" className="selectionTools" role="group" aria-label="Ferramentas da seleção" hidden>
      <button data-selection-action="" id="moveSelection" type="button" title="Mover seleção" aria-label="Mover seleção">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3" />
        </svg>
      </button>
      <button data-selection-action="" id="copySelection" type="button" title="Copiar · Ctrl+C" aria-label="Copiar · Ctrl+C">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 8h12v12H8zM4 16V4h12" />
        </svg>
      </button>
      <button data-selection-action="" id="pasteSelection" type="button" title="Colar · Ctrl+V" aria-label="Colar · Ctrl+V">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 4H5v17h14V4h-4M9 3h6v4H9z" />
        </svg>
      </button>
      <button data-selection-action="" id="saveGroup" type="button" title="Salvar grupo" aria-label="Salvar grupo">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7h7l2 2h9v11H3zM14 13v4m-2-2h4" />
        </svg>
      </button>
      <button data-selection-action="" id="fillSelection" type="button" title="Preencher região" aria-label="Preencher região" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 11 7-7 7 7-7 7zM9 15h7m4 1c4 4-4 6 0 0" />
        </svg>
      </button>
      <button data-selection-action="" id="deleteSelection" type="button" title="Apagar seleção · Delete" aria-label="Apagar seleção · Delete">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />
        </svg>
      </button>
      <button data-selection-action="" id="clearSelection" type="button" title="Limpar seleção" aria-label="Limpar seleção">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <button data-selection-action="" id="rotateSelection" type="button" title="Girar seleção 90°" aria-label="Girar seleção 90°">⟳</button>
      <div id="transformActions" hidden>
        <button type="button" data-shift="1,0,0" title="+X" aria-label="+X">
          <span>➜</span>
        </button>
        <button type="button" data-shift="-1,0,0" title="−X" aria-label="−X">
          <span>➜</span>
        </button>
        <button type="button" data-shift="0,0,1" title="+Z" aria-label="+Z">
          <span>➜</span>
        </button>
        <button type="button" data-shift="0,0,-1" title="−Z" aria-label="−Z">
          <span>➜</span>
        </button>
        <button type="button" data-shift="0,1,0" title="Subir" aria-label="Subir">
          <span>➜</span>
        </button>
        <button type="button" data-shift="0,-1,0" title="Descer" aria-label="Descer">
          <span>➜</span>
        </button>
        <button type="button" id="turnSelection" title="Girar 90°" aria-label="Girar 90°">⟳</button>
        <button type="button" id="applyTransform" title="Aplicar" aria-label="Aplicar">✓</button>
        <button type="button" id="cancelTransform" title="Cancelar" aria-label="Cancelar">×</button>
      </div>
    </div>
  );
}
