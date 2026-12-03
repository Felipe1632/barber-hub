import './globals.css';
import Cabecalho from '@/components/Cabecalho/Cabecalho';

export const metadata = {
  title: 'BarberHub - Catálogo de Serviços',
  description: 'Agendamento e catálogo de serviços de barbearia',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css"
          rel="stylesheet"
          integrity="sha384-EVSTQN3/azprG1Anm3QDgpJLIm9Nao0Yz1ztcQTwFspd3yD65VohhpuuCOmLASjC"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Cabecalho />
        {children}
      </body>
    </html>
  );
}