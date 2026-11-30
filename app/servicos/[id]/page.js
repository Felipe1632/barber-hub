'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Mensagem from '@/components/Mensagem/Mensagem';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function formatarDuracao(minutos) {
  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;
  if (horas === 0) return `${mins}min`;
  if (mins === 0) return `${horas}h`;
  return `${horas}h${mins < 10 ? '0' : ''}${mins}`;
}

function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function DetalheServicoConteudo() {
  const { id } = useParams();
  const router = useRouter();

  const [servico, setServico] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [logado, setLogado] = useState(false);

  useEffect(() => {
    setLogado(Boolean(localStorage.getItem('token')));
  }, []);

  useEffect(() => {
    async function buscarServico() {
      try {
        setCarregando(true);
        setErro('');

        const resposta = await fetch(`${API_URL}/servicos/${id}`);

        if (resposta.status === 404) {
          setErro('Serviço não encontrado.');
          return;
        }

        if (!resposta.ok) {
          throw new Error('Erro ao carregar os detalhes do serviço.');
        }

        const dados = await resposta.json();
        setServico(dados);
      } catch (e) {
        setErro(e.message || 'Erro ao conectar com o servidor.');
      } finally {
        setCarregando(false);
      }
    }

    if (id) buscarServico();
  }, [id]);

  async function handleExcluir() {
    if (!window.confirm(`Deseja excluir "${servico.nome}"?`)) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setErro('Você precisa estar logado para excluir um serviço.');
      return;
    }

    try {
      const resposta = await fetch(`${API_URL}/servicos/${servico.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (resposta.status === 401) {
        setErro('Sessão expirada. Faça login novamente.');
        return;
      }

      if (!resposta.ok) {
        const corpo = await resposta.json().catch(() => ({}));
        setErro(corpo.erro || 'Não foi possível excluir o serviço.');
        return;
      }

      router.push('/');
    } catch {
      setErro('Erro ao conectar com o servidor para excluir.');
    }
  }

  if (carregando) {
    return <p style={{ color: '#4b5563' }}>Carregando detalhes...</p>;
  }

  if (erro || !servico) {
    return (
      <div>
        <Mensagem texto={erro || 'Serviço não encontrado.'} tipo="erro" />
        <Link href="/">← Voltar para a lista</Link>
      </div>
    );
  }

  return (
    <article>
      {servico.imagemUrl && (
        <img
          src={servico.imagemUrl}
          alt={servico.nome}
          style={{ width: '100%', maxWidth: '500px', height: 'auto' }}
        />
      )}

      <p>{servico.categoria?.nome}</p>
      <h1>{servico.nome}</h1>
      <p>{servico.descricao}</p>

      <p>
        <strong>Duração:</strong> {formatarDuracao(servico.duracaoMin)} |{' '}
        <strong>Preço:</strong> {formatarPreco(servico.preco)}
      </p>

      <div>
        <Link href="/">← Voltar</Link>
        {logado && (
          <>
            {' '}
            <Link href={`/servicos/${servico.id}/editar`}>Editar</Link>{' '}
            <button type="button" onClick={handleExcluir}>
              Excluir
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export default function DetalheServicoPage() {
  return (
    <Suspense fallback={<p style={{ color: '#4b5563' }}>Carregando detalhes...</p>}>
      <DetalheServicoConteudo />
    </Suspense>
  );
}