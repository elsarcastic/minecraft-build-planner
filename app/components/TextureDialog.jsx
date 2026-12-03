export default function TextureDialog() {
  return (
    <dialog id="textureDialog">
      <div className="sideTitle">
        <h2>Texturas</h2>
        <button id="closeTextures" aria-label="Fechar">×</button>
      </div>
      <p>
        {"O site carrega as texturas dos exemplos oficiais do Minecraft Bedrock. Você também pode selecionar um "}
        <code>.jar</code>
        {" do Minecraft Java ou um pacote de recursos "}
        <code>.zip</code>
        {"."}
      </p>
      <label htmlFor="packFile">Arquivo de texturas</label>
      <input id="packFile" type="file" accept=".jar,.zip" />
      <p id="packStatus" role="status">Aguardando as texturas Bedrock.</p>
      <button id="resetTextures" disabled>Voltar às texturas Bedrock</button>
      <p>Projeto independente, sem vínculo com Mojang ou Microsoft.</p>
    </dialog>
  );
}
