'use client';

import { useState, useEffect } from 'react';
import Filtro from '@/components/Filtro/Filtro';
import ListaServicos from '@/components/ListaServicos/ListaServicos';
import Mensagem from '@/components/Mensagem/Mensagem';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function HomePage() {
  const [categorias, setCategorias] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [categoriaSelecionada, setCategoriaSelecionada] = useState('todas');
  const [ordenacao, setOrdenacao] = useState('padrao');

  useEffect(() => {
    async function carregarDados() {
      try {
        setCarregando(true);
        setErro('');

        const [resCat, resServ] = await Promise.all([
          fetch(`${API_URL}/categorias`),
          fetch(`${API_URL}/servicos`),
        ]);

        if (!resCat.ok || !resServ.ok) {
          throw new Error('Não foi possível carregar os dados do catálogo.');
        }

        const [dadosCat, dadosServ] = await Promise.all([
          resCat.json(),
          resServ.json(),
        ]);

        setCategorias(dadosCat);
        setServicos(dadosServ);
      } catch (e) {
        setErro(e.message || 'Erro ao conectar com o servidor.');
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  // 1. Filtra pela categoria escolhida
  const servicosFiltrados =
    categoriaSelecionada === 'todas'
      ? servicos
      : servicos.filter(
          (s) => s.categoriaId === Number(categoriaSelecionada)
        );

  // 2. Ordena por preço ou duração (RF09)
  const servicosOrdenados = [...servicosFiltrados].sort((a, b) => {
    if (ordenacao === 'preco-asc') return a.preco - b.preco;
    if (ordenacao === 'preco-desc') return b.preco - a.preco;
    if (ordenacao === 'duracao-asc') return a.duracaoMin - b.duracaoMin;
    if (ordenacao === 'duracao-desc') return b.duracaoMin - a.duracaoMin;
    return 0;
  });

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', color: '#111827', marginBottom: '0.25rem' }}>
        Nossos Serviços
      </h1>
      <p style={{ color: '#4b5563', marginTop: 0, marginBottom: '1.5rem' }}>
        Escolha uma categoria ou ordene por preço e duração.
      </p>

      {erro && <Mensagem tipo="erro" texto={erro} />}

      {carregando ? (
        <p style={{ color: '#4b5563' }}>Carregando catálogo...</p>
      ) : (
        <>
          <Filtro
            categorias={categorias}
            categoriaSelecionada={categoriaSelecionada}
            onSelecionarCategoria={setCategoriaSelecionada}
            ordenacao={ordenacao}
            onMudarOrdenacao={setOrdenacao}
          />

          <ListaServicos servicos={servicosOrdenados} />
        </>
      )}
    </div>
  );
}