import './globals.css';
import Cabecalho from '@/components/Cabecalho/Cabecalho';

export const metadata = {
  title: 'BarberHub - Catálogo de Serviços',
  description: 'Agendamento e catálogo de serviços de barbearia',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <Cabecalho />
        <main>{children}</main>
      </body>
    </html>
  );
}