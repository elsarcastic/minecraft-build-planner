import "./globals.css";

export const metadata = {
  title: 'Minecraft Build Planner',
  description: 'Planeje construções de Minecraft em um chunk, bloco por bloco.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
