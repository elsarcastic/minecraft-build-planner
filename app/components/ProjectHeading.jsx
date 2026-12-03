export default function ProjectHeading() {
  return (
    <section className="heading">
      <div className="projectHeading">
        <button id="backToProject" hidden>Voltar ao meu projeto</button>
        <input id="name" className="projectName" aria-label="Nome da construção" maxLength="64" />
      </div>
      <button id="resizeWorld" className="size" title="Alterar quantidade de chunks" />
    </section>
  );
}
