'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Mensagem from '@/components/Mensagem/Mensagem';
import styles from './page.module.css';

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
    return (
      <main className={styles.container}>
        <p className={styles.carregando}>Carregando detalhes...</p>
      </main>
    );
  }

  if (erro || !servico) {
    return (
      <main className={styles.container}>
        <Mensagem texto={erro || 'Serviço não encontrado.'} tipo="erro" />
        <div style={{ marginTop: '16px' }}>
          <Link href="/" className={styles.btnVoltar}>
            ← Voltar para a lista
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <article className={styles.card}>
        {servico.imagemUrl && (
          <div className={styles.imagemWrapper}>
            <img
              src={servico.imagemUrl}
              alt={servico.nome}
              className={styles.imagem}
            />
          </div>
        )}

        <div className={styles.conteudo}>
          <span className={styles.categoria}>
            {servico.categoria?.nome || 'Serviço'}
          </span>

          <h1 className={styles.titulo}>{servico.nome}</h1>

          {servico.descricao && (
            <p className={styles.descricao}>{servico.descricao}</p>
          )}

          <div className={styles.infoBox}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Duração</span>
              <span className={styles.infoValor}>
                {formatarDuracao(servico.duracaoMin)}
              </span>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Preço</span>
              <span className={`${styles.infoValor} ${styles.preco}`}>
                {formatarPreco(servico.preco)}
              </span>
            </div>
          </div>

          <div className={styles.acoes}>
            <Link href="/" className={styles.btnVoltar}>
              ← Voltar
            </Link>

            {logado && (
              <div className={styles.acoesAdmin}>
                <Link
                  href={`/servicos/${servico.id}/editar`}
                  className={styles.btnEditar}
                >
                  Editar
                </Link>
                <button
                  type="button"
                  onClick={handleExcluir}
                  className={styles.btnExcluir}
                >
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}

export default function DetalheServicoPage() {
  return (
    <Suspense
      fallback={
        <main className={styles.container}>
          <p className={styles.carregando}>Carregando detalhes...</p>
        </main>
      }
    >
      <DetalheServicoConteudo />
    </Suspense>
  );
}