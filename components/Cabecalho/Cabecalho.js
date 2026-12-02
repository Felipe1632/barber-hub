'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './Cabecalho.module.css';

export default function Cabecalho() {
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    function verificarLogin() {
      const dados = localStorage.getItem('usuario');
      setUsuario(dados ? JSON.parse(dados) : null);
    }

    verificarLogin();
    window.addEventListener('auth-change', verificarLogin);
    window.addEventListener('storage', verificarLogin);

    return () => {
      window.removeEventListener('auth-change', verificarLogin);
      window.removeEventListener('storage', verificarLogin);
    };
  }, []);

  function handleSair() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
    window.dispatchEvent(new Event('auth-change'));
    router.push('/');
  }

  const isBarbeiro = usuario?.perfil === 'BARBEIRO';

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          BarberHub
        </Link>

        <nav className={styles.nav}>
          <Link href="/" className={styles.link}>
            Serviços
          </Link>

          {usuario && (
            <Link href="/agendamentos" className={styles.link}>
              {isBarbeiro ? 'Agenda' : 'Meus Agendamentos'}
            </Link>
          )}

          {isBarbeiro && (
            <>
              <Link href="/categorias" className={styles.link}>
                Categorias
              </Link>
              <Link href="/servicos/novo" className={styles.link}>
                Novo Serviço
              </Link>
            </>
          )}

          {usuario ? (
            <span className={styles.link}>
              Olá, {usuario.nome}
              {isBarbeiro ? ' (Barbeiro)' : ''} ·{' '}
              <button
                type="button"
                onClick={handleSair}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  font: 'inherit',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Sair
              </button>
            </span>
          ) : (
            <Link href="/login" className={styles.link}>
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}