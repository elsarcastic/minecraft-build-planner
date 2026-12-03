import Script from 'next/script';
import ProjectHeader from './components/ProjectHeader';
import ProjectHeading from './components/ProjectHeading';
import EditorWorkspace from './components/EditorWorkspace';
import ProjectDialogs from './components/ProjectDialogs';
import SelectionDialogs from './components/SelectionDialogs';
import AISettings from './components/AISettings';
import BlockInventory from './components/BlockInventory';
import TextureDialog from './components/TextureDialog';

export default function PlannerPage() {
  return (
    <>
      <link rel="stylesheet" href="/editor/style.css" />
      <ProjectHeader />
      <main className="min-w-0">
        <ProjectHeading />
        <EditorWorkspace />
      </main>
      <AISettings />
      <ProjectDialogs />
      <SelectionDialogs />
      <BlockInventory />
      <TextureDialog />
      <Script type="module" src="/editor/app.js" strategy="afterInteractive" />
    </>
  );
}
