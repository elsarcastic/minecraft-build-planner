export default function AISettings() {
  return (
    <dialog id="aiSettings" aria-labelledby="aiSettingsTitle">
      <div className="sideTitle">
        <h2 id="aiSettingsTitle">Configurar IA</h2>
        <button id="closeAISettings" aria-label="Fechar configuração">×</button>
      </div>
      <form id="aiConfig" autoComplete="off">
        <label>
          {"Provedor "}
          <select id="aiProvider">
            <option value="openai">OpenAI</option>
            <option value="gemini">Google Gemini</option>
            <option value="groq">Groq</option>
            <option value="openrouter">OpenRouter</option>
            <option value="kafox">Kafox</option>
          </select>
        </label>
        <label>
          {"Chave de API "}
          <input id="aiKey" type="password" aria-describedby="aiConfigStatus" maxLength="512" autoComplete="off" placeholder="Cole a chave deste provedor" />
        </label>
        <label>
          {"Modelo "}
          <input id="aiModel" defaultValue="gpt-4.1-mini" maxLength="100" required />
        </label>
        <div className="tools">
          <button type="submit">Salvar e abrir chat</button>
          <button id="forgetAI" type="button">Remover chave</button>
        </div>
      </form>
      <p>A chave fica em memória até atualizar a página. Ao enviar, o planner encaminha sua mensagem, a imagem anexada e o contexto da construção ao provedor selecionado. Para anexar uma imagem, use um modelo com visão. A API pode cobrar pelo uso.</p>
      <p id="aiConfigStatus" role="status" />
    </dialog>
  );
}
