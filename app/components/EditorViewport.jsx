import SelectionTools from './SelectionTools';

export default function EditorViewport() {
  return (
    <>
      <div className="stage">
        <SelectionTools />
        <canvas id="scene" aria-label="Prévia isométrica do chunk" className="block touch-none" />
        <div id="plan" hidden />
        <span id="badge" hidden />
        <div className="camera">
          <button id="zoomOut" title="Reduzir zoom" aria-label="Reduzir zoom">−</button>
          <button id="fit" title="Enquadrar construção" aria-label="Enquadrar construção">100%</button>
          <button id="zoomIn" title="Aumentar zoom" aria-label="Aumentar zoom">＋</button>
          <button id="blockOutlines" title="Mostrar contornos dos blocos" aria-label="Mostrar contornos dos blocos" aria-pressed="false">▧</button>
          <button id="pan" title="Mover a câmera" aria-label="Mover a câmera" aria-pressed="false">✥</button>
        </div>
        <span id="angle">ÂNGULO 0°</span>
        <span id="axis">X / Z · 16 × 16</span>
      </div>
      <div className="status">
        <span id="hint" />
        <span id="coords" />
      </div>
    </>
  );
}
