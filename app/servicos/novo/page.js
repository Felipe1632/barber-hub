'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import FormServico from '@/components/FormServico/FormServico';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api';

export default function NovoServicoPage() {
  const router = useRouter();
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    async function carregarCategorias() {
      try {
        const resposta = await fetch(`${API_URL}/categorias`);
        if (!resposta.ok) throw new Error('Erro ao carregar categorias.');
        const dados = await resposta.json();
        setCategorias(dados);
      } catch (err) {
        setErro(err.message || 'Não foi possível carregar as categorias.');
      } finally {
        setCarregando(false);
      }
    }

    carregarCategorias();
  }, [router]);

  async function handleCriar(dados) {
    setErro('');
    const token = localStorage.getItem('token');

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const resposta = await fetch(`${API_URL}/servicos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dados),
      });

      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.erro || resultado.message || 'Erro ao cadastrar serviço.');
      }

      alert(`Serviço "${dados.nome}" cadastrado com sucesso!`);
      router.push('/');
    } catch (err) {
      setErro(err.message);
    }
  }

  if (carregando) {
    return <p>Carregando categorias...</p>;
  }

  return (
    <div>
      <h1>Cadastrar Novo Serviço</h1>
      {erro && <p style={{ color: 'red', marginBottom: '1rem' }}>{erro}</p>}
      <FormServico categorias={categorias} onSalvar={handleCriar} />
    </div>
  );
}