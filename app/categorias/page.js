'use client';

import { useState, useEffect } from 'react';
import Mensagem from '@/components/Mensagem/Mensagem';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [nome, setNome] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [nomeEditado, setNomeEditado] = useState('');
  const [aviso, setAviso] = useState(null);
  const [logado, setLogado] = useState(false);

  useEffect(() => {
    function verificarLogin() {
      setLogado(Boolean(localStorage.getItem('token')));
    }
    verificarLogin();
    window.addEventListener('auth-change', verificarLogin);
    return () => window.removeEventListener('auth-change', verificarLogin);
  }, []);

  useEffect(() => {
    async function carregarCategorias() {
      try {
        setCarregando(true);
        const resposta = await fetch(`${API_URL}/categorias`);
        if (!resposta.ok) throw new Error('Não foi possível carregar as categorias.');
        const dados = await resposta.json();
        setCategorias(dados);
      } catch (e) {
        setAviso({ texto: e.message, tipo: 'erro' });
      } finally {
        setCarregando(false);
      }
    }

    carregarCategorias();
  }, []);

  async function handleAdicionar(e) {
    e.preventDefault();
    setAviso(null);

    if (!nome.trim()) {
      setAviso({ texto: 'Informe o nome da categoria.', tipo: 'erro' });
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setAviso({ texto: 'Faça login para cadastrar uma nova categoria.', tipo: 'erro' });
      return;
    }

    try {
      const resposta = await fetch(`${API_URL}/categorias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nome: nome.trim() }),
      });

      const corpo = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setAviso({ texto: corpo.erro || 'Erro ao cadastrar categoria.', tipo: 'erro' });
        return;
      }

      setCategorias([...categorias, corpo]);
      setNome('');
      setAviso({ texto: 'Categoria adicionada com sucesso!', tipo: 'sucesso' });
    } catch {
      setAviso({ texto: 'Erro de conexão com o servidor.', tipo: 'erro' });
    }
  }

  function iniciarEdicao(cat) {
    setAviso(null);
    setEditandoId(cat.id);
    setNomeEditado(cat.nome);
  }

  async function handleSalvarEdicao(id) {
    setAviso(null);

    if (!nomeEditado.trim()) {
      setAviso({ texto: 'O nome da categoria não pode ficar vazio.', tipo: 'erro' });
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const resposta = await fetch(`${API_URL}/categorias/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nome: nomeEditado.trim() }),
      });

      const corpo = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setAviso({ texto: corpo.erro || 'Erro ao atualizar categoria.', tipo: 'erro' });
        return;
      }

      setCategorias(categorias.map((c) => (c.id === id ? corpo : c)));
      setEditandoId(null);
      setAviso({ texto: 'Categoria atualizada com sucesso!', tipo: 'sucesso' });
    } catch {
      setAviso({ texto: 'Erro de conexão com o servidor.', tipo: 'erro' });
    }
  }

  async function handleExcluir(cat) {
    if (!window.confirm(`Deseja excluir a categoria "${cat.nome}"?`)) return;
    setAviso(null);

    const token = localStorage.getItem('token');
    try {
      const resposta = await fetch(`${API_URL}/categorias/${cat.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!resposta.ok) {
        const corpo = await resposta.json().catch(() => ({}));
        setAviso({ texto: corpo.erro || 'Erro ao excluir categoria.', tipo: 'erro' });
        return;
      }

      setCategorias(categorias.filter((c) => c.id !== cat.id));
      setAviso({ texto: 'Categoria excluída com sucesso!', tipo: 'sucesso' });
    } catch {
      setAviso({ texto: 'Erro de conexão com o servidor.', tipo: 'erro' });
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1>Categorias de Serviços</h1>

      {aviso && <Mensagem texto={aviso.texto} tipo={aviso.tipo} />}

      {logado && (
        <form onSubmit={handleAdicionar} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nova categoria (ex: Hidratação)"
            style={{ flex: 1, padding: '0.6rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
          />
          <button
            type="submit"
            style={{ padding: '0.6rem 1rem', backgroundColor: '#d97706', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
          >
            Adicionar
          </button>
        </form>
      )}

      {carregando ? (
        <p style={{ color: '#4b5563' }}>Carregando categorias...</p>
      ) : categorias.length === 0 ? (
        <p style={{ color: '#4b5563' }}>Nenhuma categoria cadastrada.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {categorias.map((cat) => (
            <li
              key={cat.id}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', backgroundColor: '#fff', borderRadius: '6px', border: '1px solid #e5e7eb' }}
            >
              {editandoId === cat.id ? (
                <>
                  <input
                    type="text"
                    value={nomeEditado}
                    onChange={(e) => setNomeEditado(e.target.value)}
                    style={{ flex: 1, padding: '0.4rem', borderRadius: '4px', border: '1px solid #d1d5db' }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSalvarEdicao(cat.id)}
                    style={{ padding: '0.4rem 0.75rem', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Salvar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditandoId(null)}
                    style={{ padding: '0.4rem 0.75rem', backgroundColor: '#6b7280', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <span>{cat.nome}</span>
                  {logado && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => iniciarEdicao(cat)}
                        style={{ padding: '0.35rem 0.7rem', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExcluir(cat)}
                        style={{ padding: '0.35rem 0.7rem', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Excluir
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}