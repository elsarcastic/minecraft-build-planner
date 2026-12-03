export default function EditorToolbar() {
  return (
    <>
      <div className='bar'>
        <div className='tabs'>
          <button id='view3' aria-pressed='true'>
            ⬡ Área de construção
          </button>
          <button id='view2' aria-pressed='false'>
            ▦ Visualização por camadas
          </button>
        </div>
        <div id='guideView' className='tabs' hidden>
          <button id='guideTop' aria-pressed='true'>
            Grid
          </button>
          <button id='guideIso' aria-pressed='false'>
            3D
          </button>
        </div>
        <div className='tools'>
          <button id='place' aria-pressed='true'>
            Colocar
          </button>
          <button id='erase' aria-pressed='false'>
            Apagar
          </button>
          <button id='undo' title='Desfazer (Ctrl+Z)' aria-label='Desfazer'>
            ↶
          </button>
          <button
            id='rotate'
            title='Ativar rotação livre (ou pressione e arraste a roda do mouse)'
            aria-pressed='false'
          >
            ⟳ Girar
          </button>
          <button id='selectTool' aria-pressed='false'>
            Selecionar
          </button>
          <button id='aiChat' aria-controls='aiPanel' aria-expanded='false'>
            IA
          </button>
        </div>
      </div>
      <div id='selectionBar' className='selectionBar' hidden>
        <span id='selectionStatus' role='status' />
        <button id='openGroups'>Grupos</button>
      </div>
    </>
  )
}
