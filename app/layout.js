import './globals.css';

export const metadata = {
  title: 'Digital Nomad Hero',
  description: 'Video hero con scrub por scroll/swap y texto gigante',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
