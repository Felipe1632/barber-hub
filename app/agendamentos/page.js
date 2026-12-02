'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Mensagem from '@/components/Mensagem/Mensagem';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function formatarDataHora(iso) {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function AgendamentosConteudo() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const agendadoSucesso = searchParams.get('agendado');

  const [agendamentos, setAgendamentos] = useState([]);
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const dadosUsuario = localStorage.getItem('usuario');

    if (!token || !dadosUsuario) {
      router.push('/login');
      return;
    }

    setUsuario(JSON.parse(dadosUsuario));

    async function carregarAgendamentos() {
      try {
        setCarregando(true);
        const resposta = await fetch(`${API_URL}/agendamentos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (resposta.status === 401) {
          router.push('/login');
          return;
        }

        if (!resposta.ok) {
          throw new Error('Erro ao carregar agendamentos.');
        }

        const dados = await resposta.json();
        setAgendamentos(dados);
      } catch (e) {
        setErro(e.message || 'Erro ao conectar com o servidor.');
      } finally {
        setCarregando(false);
      }
    }

    carregarAgendamentos();
  }, [router]);

  async function alterarStatus(id, novoStatus) {
    const token = localStorage.getItem('token');
    try {
      const resposta = await fetch(`${API_URL}/agendamentos/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: novoStatus }),
      });

      const corpo = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        setErro(corpo.erro || 'Não foi possível atualizar o status.');
        return;
      }

      setAgendamentos((lista) =>
        lista.map((item) => (item.id === id ? corpo : item))
      );
    } catch {
      setErro('Erro ao conectar com o servidor.');
    }
  }

  const isBarbeiro = usuario?.perfil === 'BARBEIRO';

  const corStatus = {
    AGENDADO: { bg: '#fef3c7', color: '#b45309' },
    CONCLUIDO: { bg: '#dcfce7', color: '#15803d' },
    CANCELADO: { bg: '#fee2e2', color: '#b91c1c' },
  };

  if (carregando) {
    return (
      <main style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
        <p style={{ color: '#4b5563' }}>Carregando agendamentos...</p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', color: '#111827' }}>
          {isBarbeiro ? 'Agenda da Barbearia' : 'Meus Agendamentos'}
        </h1>
        <Link
          href="/"
          style={{
            padding: '10px 18px',
            backgroundColor: '#d97706',
            color: '#fff',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          + Novo Agendamento
        </Link>
      </div>

      {agendadoSucesso && !erro && (
        <Mensagem texto="Horário agendado com sucesso!" tipo="sucesso" />
      )}
      {erro && <Mensagem texto={erro} tipo="erro" />}

      {agendamentos.length === 0 ? (
        <div style={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '32px', textAlign: 'center', color: '#6b7280' }}>
          <p style={{ margin: '0 0 12px 0' }}>Nenhum agendamento encontrado.</p>
          <Link href="/" style={{ color: '#d97706', fontWeight: 600 }}>
            Escolher um serviço para agendar →
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {agendamentos.map((ag) => {
            const badge = corStatus[ag.status] || corStatus.AGENDADO;
            return (
              <div
                key={ag.id}
                style={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '20px 24px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      backgroundColor: badge.bg,
                      color: badge.color,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      marginBottom: '8px',
                    }}
                  >
                    {ag.status}
                  </span>

                  <h2 style={{ margin: '0 0 6px 0', fontSize: '1.2rem', color: '#111827' }}>
                    {ag.servico?.nome} — {formatarPreco(ag.servico?.preco || 0)}
                  </h2>

                  <p style={{ margin: '0 0 4px 0', color: '#374151', fontWeight: 600 }}>
                    Data e Hora: {formatarDataHora(ag.dataHora)} ({ag.servico?.duracaoMin} min)
                  </p>

                  {ag.barbeiro && (
                    <p style={{ margin: '4px 0', color: '#4b5563', fontSize: '0.9rem' }}>
                        <strong>Barbeiro:</strong> {ag.barbeiro.nome}
                    </p>
                    )}

                  {isBarbeiro && ag.usuario && (
                    <p style={{ margin: '4px 0', color: '#4b5563', fontSize: '0.9rem' }}>
                      <strong>Cliente:</strong> {ag.usuario.nome} ({ag.usuario.email})
                    </p>
                  )}

                  {ag.observacao && (
                    <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                      <strong>Obs.:</strong> {ag.observacao}
                    </p>
                  )}
                </div>

                {ag.status === 'AGENDADO' && (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {isBarbeiro && (
                      <button
                        type="button"
                        onClick={() => alterarStatus(ag.id, 'CONCLUIDO')}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#16a34a',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Concluir
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => alterarStatus(ag.id, 'CANCELADO')}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#fef2f2',
                        color: '#dc2626',
                        border: '1px solid #fecaca',
                        borderRadius: '8px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default function AgendamentosPage() {
  return (
    <Suspense fallback={<p style={{ textAlign: 'center', marginTop: '2rem' }}>Carregando...</p>}>
      <AgendamentosConteudo />
    </Suspense>
  );
}