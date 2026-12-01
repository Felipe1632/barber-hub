'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Mensagem from '@/components/Mensagem/Mensagem';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function LoginConteudo() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cadastrado = searchParams.get('cadastrado');

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !senha.trim()) {
      setErro('Preencha e-mail e senha.');
      return;
    }

    try {
      setEnviando(true);
      setErro('');

      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          senha,
        }),
      });

      const corpo = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setErro(corpo.erro || 'E-mail ou senha inválidos.');
        return;
      }

      localStorage.setItem('token', corpo.token);
      localStorage.setItem('usuario', JSON.stringify(corpo.usuario));
      window.dispatchEvent(new Event('auth-change'));

      router.push('/');
    } catch {
      setErro('Erro ao conectar com o servidor.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h1>Entrar</h1>

      {cadastrado && !erro && (
        <Mensagem texto="Conta criada com sucesso! Faça login para continuar." tipo="sucesso" />
      )}
      {erro && <Mensagem texto={erro} tipo="erro" />}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} noValidate>
        <div>
          <label htmlFor="email">E-mail *</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: '100%', padding: '0.6rem', marginTop: '0.25rem' }}
          />
        </div>

        <div>
          <label htmlFor="senha">Senha *</label>
          <input
            id="senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            style={{ width: '100%', padding: '0.6rem', marginTop: '0.25rem' }}
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          style={{ padding: '0.75rem', backgroundColor: '#d97706', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p style={{ marginTop: '1rem' }}>
        Ainda não tem conta? <Link href="/cadastro">Cadastre-se</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p style={{ textAlign: 'center', marginTop: '2rem' }}>Carregando...</p>}>
      <LoginConteudo />
    </Suspense>
  );
}