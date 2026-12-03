import EditorToolbar from './EditorToolbar';
import EditorViewport from './EditorViewport';
import BlockPalette from './BlockPalette';
import LayerGuide from './LayerGuide';
import AIChat from './AIChat';

export default function EditorWorkspace() {
  return (
    <div id="workspaceShell" className="workspaceShell">
      <div className="layout">
        <div className="editor">
          <EditorToolbar />
          <EditorViewport />
          <BlockPalette />
        </div>
        <LayerGuide />
      </div>
      <AIChat />
    </div>
  );
}
