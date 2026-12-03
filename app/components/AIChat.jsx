export default function AIChat() {
  return (
    <aside id="aiPanel" aria-labelledby="aiTitle" hidden>
      <div className="aiPanelHeader">
        <h2 id="aiTitle">Chat de construção</h2>
        <div className="tools">
          <button id="editAISettings">Configurar</button>
          <button id="closeAI" aria-label="Fechar chat">×</button>
        </div>
      </div>
      <div id="aiMessages" role="log" aria-label="Conversa" />
      <p id="aiStatus" role="status">Configure sua chave de API para começar.</p>
      <section id="aiReview" hidden>
        <p id="aiSummary" />
        <div className="tools">
          <button id="applyAI">Aplicar proposta</button>
          <button id="discardAI">Descartar</button>
        </div>
      </section>
      <form id="aiRequest">
        <label htmlFor="aiPrompt">O que você quer construir?</label>
        <textarea id="aiPrompt" maxLength="3000" rows="3" placeholder="Ex.: Crie uma casa de madeira com janelas e um jardim." />
        <div id="aiAttachment" hidden>
          <img id="aiAttachmentImage" alt="Prévia da imagem anexada" />
          <span id="aiAttachmentName" />
          <button id="removeAIImage" type="button">Remover</button>
        </div>
        <div className="aiComposerActions">
          <input id="aiImageFile" type="file" accept="image/png,image/jpeg,image/webp" hidden />
          <button id="attachAIImage" type="button">Anexar imagem</button>
          <button id="aiCancel" type="button" hidden>Cancelar</button>
          <button id="aiSend" type="submit">Enviar</button>
        </div>
      </form>
    </aside>
  );
}
