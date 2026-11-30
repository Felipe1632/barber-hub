'use client';

import { useState, useEffect } from 'react';
import Mensagem from '@/components/Mensagem/Mensagem';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [nome, setNome] = useState('');
  const [aviso, setAviso] = useState(null);
  const [logado, setLogado] = useState(false);

  useEffect(() => {
    setLogado(Boolean(localStorage.getItem('token')));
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
        setAviso({
          texto: corpo.erro || 'Erro ao cadastrar categoria.',
          tipo: 'erro',
        });
        return;
      }

      setCategorias([...categorias, corpo]);
      setNome('');
      setAviso({ texto: 'Categoria adicionada com sucesso!', tipo: 'sucesso' });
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
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', backgroundColor: '#fff', borderRadius: '6px', border: '1px solid #e5e7eb' }}
            >
              <span>{cat.nome}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}