'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import FormServico from '@/components/FormServico/FormServico';
import Mensagem from '@/components/Mensagem/Mensagem';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function EditarServicoConteudo() {
  const { id } = useParams();
  const router = useRouter();

  const [categorias, setCategorias] = useState([]);
  const [servico, setServico] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }

    async function carregarDados() {
      try {
        setCarregando(true);
        const [resCat, resServ] = await Promise.all([
          fetch(`${API_URL}/categorias`),
          fetch(`${API_URL}/servicos/${id}`),
        ]);

        if (resServ.status === 404) {
          setErro('Serviço não encontrado.');
          return;
        }

        if (!resCat.ok || !resServ.ok) {
          throw new Error('Erro ao carregar dados do serviço.');
        }

        const [dadosCat, dadosServ] = await Promise.all([
          resCat.json(),
          resServ.json(),
        ]);

        setCategorias(dadosCat);
        setServico(dadosServ);
      } catch (e) {
        setErro(e.message || 'Erro ao conectar com o servidor.');
      } finally {
        setCarregando(false);
      }
    }

    if (id) carregarDados();
  }, [id, router]);

  async function handleEditar(dados) {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }

    try {
      setErro('');
      const resposta = await fetch(`${API_URL}/servicos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dados),
      });

      const corpo = await resposta.json().catch(() => ({}));

      if (resposta.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        router.replace('/login');
        return;
      }

      if (!resposta.ok) {
        setErro(corpo.erro || 'Não foi possível atualizar o serviço.');
        return;
      }

      router.push(`/servicos/${id}`);
    } catch {
      setErro('Erro ao conectar com o servidor.');
    }
  }

  if (carregando) {
    return <p style={{ color: '#4b5563' }}>Carregando serviço...</p>;
  }

  if (!servico) {
    return (
      <div>
        <Mensagem texto={erro || 'Serviço não encontrado.'} tipo="erro" />
        <Link href="/">← Voltar para a lista</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        Editar Serviço
      </h1>
      {erro && <Mensagem texto={erro} tipo="erro" />}
      <FormServico
        categorias={categorias}
        valoresIniciais={servico}
        onSalvar={handleEditar}
      />
    </div>
  );
}

export default function EditarServicoPage() {
  return (
    <Suspense fallback={<p style={{ color: '#4b5563' }}>Carregando serviço...</p>}>
      <EditarServicoConteudo />
    </Suspense>
  );
}