'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Mensagem from '@/components/Mensagem/Mensagem';
import styles from './page.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const HORARIOS_DISPONIVEIS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00',
];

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
  const [barbeiros, setBarbeiros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [usuario, setUsuario] = useState(null);

  // Estados do formulário de agendamento
  const [barbeiroId, setBarbeiroId] = useState('');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('09:00');
  const [observacao, setObservacao] = useState('');
  const [agendando, setAgendando] = useState(false);
  const [erroAgendamento, setErroAgendamento] = useState('');

  useEffect(() => {
    const dados = localStorage.getItem('usuario');
    setUsuario(dados ? JSON.parse(dados) : null);
  }, []);

  useEffect(() => {
    async function carregarDados() {
      try {
        setCarregando(true);
        setErro('');

        const [resServico, resBarbeiros] = await Promise.all([
          fetch(`${API_URL}/servicos/${id}`),
          fetch(`${API_URL}/usuarios/barbeiros`),
        ]);

        if (resServico.status === 404) {
          setErro('Serviço não encontrado.');
          return;
        }

        if (!resServico.ok) {
          throw new Error('Erro ao carregar os detalhes do serviço.');
        }

        const dadosServico = await resServico.json();
        setServico(dadosServico);

        if (resBarbeiros.ok) {
          const listaBarbeiros = await resBarbeiros.json();
          setBarbeiros(listaBarbeiros);
          if (listaBarbeiros.length > 0) {
            setBarbeiroId(String(listaBarbeiros[0].id));
          }
        }
      } catch (e) {
        setErro(e.message || 'Erro ao conectar com o servidor.');
      } finally {
        setCarregando(false);
      }
    }

    if (id) carregarDados();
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
        headers: { Authorization: `Bearer ${token}` },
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

  async function handleAgendar(e) {
    e.preventDefault();
    setErroAgendamento('');

    if (!barbeiroId) {
      setErroAgendamento('Selecione um barbeiro.');
      return;
    }

    if (!data || !hora) {
      setErroAgendamento('Selecione a data e o horário desejados.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      setAgendando(true);
      const dataHoraISO = new Date(`${data}T${hora}:00`).toISOString();

      const resposta = await fetch(`${API_URL}/agendamentos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          servicoId: servico.id,
          barbeiroId: Number(barbeiroId),
          dataHora: dataHoraISO,
          observacao,
        }),
      });

      const corpo = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setErroAgendamento(corpo.erro || 'Não foi possível concluir o agendamento.');
        return;
      }

      router.push('/agendamentos?agendado=1');
    } catch {
      setErroAgendamento('Erro ao conectar com o servidor.');
    } finally {
      setAgendando(false);
    }
  }

  const hoje = new Date().toISOString().split('T')[0];
  const isBarbeiro = usuario?.perfil === 'BARBEIRO';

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

          <div className={styles.agendamentoBox}>
            <h2 className={styles.agendamentoTitulo}>Agendar este serviço</h2>

            {!usuario ? (
              <p className={styles.agendamentoAviso}>
                Para reservar seu horário,{' '}
                <Link href="/login" className={styles.linkLogin}>
                  faça login
                </Link>{' '}
                ou{' '}
                <Link href="/cadastro" className={styles.linkLogin}>
                  crie sua conta
                </Link>
                .
              </p>
            ) : barbeiros.length === 0 ? (
              <p className={styles.agendamentoAviso}>
                Nenhum barbeiro disponível no momento.
              </p>
            ) : (
              <form onSubmit={handleAgendar} className={styles.formAgendamento}>
                {erroAgendamento && (
                  <Mensagem texto={erroAgendamento} tipo="erro" />
                )}

                <div className={styles.campoGrupo}>
                  <label htmlFor="barbeiro">Profissional (Barbeiro) *</label>
                  <select
                    id="barbeiro"
                    value={barbeiroId}
                    onChange={(e) => setBarbeiroId(e.target.value)}
                    className={styles.input}
                    required
                  >
                    {barbeiros.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.camposLinha}>
                  <div className={styles.campoGrupo}>
                    <label htmlFor="data">Data *</label>
                    <input
                      id="data"
                      type="date"
                      min={hoje}
                      value={data}
                      onChange={(e) => setData(e.target.value)}
                      className={styles.input}
                      required
                    />
                  </div>

                  <div className={styles.campoGrupo}>
                    <label htmlFor="hora">Horário *</label>
                    <select
                      id="hora"
                      value={hora}
                      onChange={(e) => setHora(e.target.value)}
                      className={styles.input}
                    >
                      {HORARIOS_DISPONIVEIS.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={styles.campoGrupo}>
                  <label htmlFor="observacao">Observação (opcional)</label>
                  <input
                    id="observacao"
                    type="text"
                    placeholder="Ex: Degradê na zero, aparar barba..."
                    value={observacao}
                    onChange={(e) => setObservacao(e.target.value)}
                    className={styles.input}
                  />
                </div>

                <button
                  type="submit"
                  disabled={agendando}
                  className={styles.btnAgendar}
                >
                  {agendando ? 'Agendando...' : 'Confirmar Agendamento'}
                </button>
              </form>
            )}
          </div>

          <div className={styles.acoes}>
            <Link href="/" className={styles.btnVoltar}>
              ← Voltar
            </Link>

            {isBarbeiro && (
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