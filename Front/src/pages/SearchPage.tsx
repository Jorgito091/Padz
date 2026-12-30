import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import searchService from '../services/search';
import api from '../services/api';

const SearchPage: React.FC = () => {
  const [q, setQ] = useState('');
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([]);
  const [assignedTo, setAssignedTo] = useState('');
  const [boardId, setBoardId] = useState('');
  const [isDone, setIsDone] = useState('');

  const [boards, setBoards] = useState<any[]>([]);
  const [labels, setLabels] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);

  const [results, setResults] = useState<any[]>([]);
  const [meta, setMeta] = useState<{ total: number; page: number; limit: number } | null>(null);
  const [loading, setLoading] = useState(false);
  // Ignores responses from searches that are no longer the latest one
  const lastSearch = useRef(0);

  useEffect(() => {
    const loadBoards = async () => {
      try {
        const resp = await api.get('/boards');
        setBoards(resp.data || []);
      } catch (err) {
        console.error('Failed to load boards', err);
      }
    };
    loadBoards();
  }, []);

  useEffect(() => {
    // Labels and members belong to one board: the previous selection no longer applies
    setSelectedLabelIds([]);
    setAssignedTo('');
    let cancelled = false;
    const loadBoardRelated = async () => {
      if (!boardId) {
        setLabels([]);
        setMembers([]);
        return;
      }
      try {
        const [lResp, mResp] = await Promise.all([
          api.get(`/labels/board/${boardId}`),
          api.get(`/members/${boardId}`)
        ]);
        if (cancelled) return;
        setLabels(lResp.data || []);
        // The API returns members without the owner
        const board = boards.find(b => b.id === boardId);
        const owner = board ? [{ userId: board.ownerId, user: board.owner }] : [];
        setMembers([...owner, ...(mResp.data || [])]);
      } catch (err) {
        if (cancelled) return;
        console.error('Failed to load labels/members', err);
        setLabels([]);
        setMembers([]);
      }
    };
    loadBoardRelated();
    return () => { cancelled = true; };
  }, [boardId]);

  const search = async (page: number) => {
    const id = ++lastSearch.current;
    setLoading(true);
    try {
      const params: any = { q, page, limit: 20 };
      if (selectedLabelIds.length) params.labelIds = selectedLabelIds.join(',');
      if (assignedTo) params.assignedTo = assignedTo;
      if (boardId) params.boardId = boardId;
      if (isDone) params.isDone = isDone;
      const resp = await searchService.searchCards(params);
      if (id !== lastSearch.current) return;
      setResults(resp.data.data || []);
      setMeta(resp.data.meta || null);
    } catch (err) {
      if (id !== lastSearch.current) return;
      console.error(err);
      setResults([]);
      setMeta(null);
    } finally {
      if (id === lastSearch.current) setLoading(false);
    }
  };

  useEffect(() => {
    search(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleLabel = (id: string) => {
    setSelectedLabelIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen bg-[#f5f2ec] text-[#111111] px-6 py-8">
      <div className="mx-auto max-w-6xl">
      <Link to="/" className="inline-flex items-center gap-2 mb-6 text-sm font-medium text-[#6b6b6f] hover:text-[#111111]"><ArrowLeft size={16} /> Volver a tableros</Link>
      <h1 className="text-3xl font-semibold mb-2">Búsqueda avanzada</h1>
      <p className="text-[#6b6b6f] mb-6">Filtra tarjetas con una interfaz limpia y directa.</p>

      <form onSubmit={(e) => { e.preventDefault(); search(1); }} className="flex flex-col gap-3 max-w-4xl">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Texto libre (título/descripcion)" className="p-3 rounded-xl bg-white border border-black/10 text-[#111111] placeholder:text-[#8b8b8f]" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select value={boardId} onChange={e => setBoardId(e.target.value)} className="p-3 rounded-xl bg-white border border-black/10 text-[#111111]">
            <option value="">Seleccionar tablero (opcional)</option>
            {boards.map(b => (
              <option key={b.id} value={b.id}>{b.title}</option>
            ))}
          </select>

          <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)} className="p-3 rounded-xl bg-white border border-black/10 text-[#111111]">
            <option value="">Asignado a (opcional)</option>
            {members.map(m => (
              <option key={m.userId} value={m.userId}>{m.user.name}</option>
            ))}
          </select>

          <select value={isDone} onChange={e => setIsDone(e.target.value)} className="p-3 rounded-xl bg-white border border-black/10 text-[#111111]">
            <option value="">Cualquiera</option>
            <option value="true">Hecho</option>
            <option value="false">Pendiente</option>
          </select>
        </div>

        <div>
          <div className="text-sm text-[#6b6b6f] mb-2">Etiquetas (haz clic para seleccionar):</div>
          <div className="flex flex-wrap gap-2">
            {labels.map((l: any) => {
              const selected = selectedLabelIds.includes(l.id);
              return (
                <button key={l.id} type="button" onClick={() => toggleLabel(l.id)} className={`px-3 py-1 rounded-full text-xs font-medium border ${selected ? 'border-black text-black bg-white' : 'border-black/10 text-[#6b6b6f] bg-white'}`} style={{ background: '#ffffff' }}>
                  {l.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2">
          <button className="px-4 py-2 bg-[#111111] text-white rounded-xl font-medium">Buscar</button>
          <button type="button" className="px-4 py-2 bg-white border border-black/10 rounded-xl text-[#111111]" onClick={() => { setQ(''); setSelectedLabelIds([]); setAssignedTo(''); setBoardId(''); setIsDone(''); lastSearch.current++; setLoading(false); setResults([]); setMeta(null); }}>Limpiar</button>
        </div>
      </form>

      <div className="mt-6">
        {loading ? (
          <div>Cargando...</div>
        ) : (
          <>
            <div className="text-sm text-[#6b6b6f] mb-3">{meta ? `Resultados: ${meta.total} · Página ${meta.page}` : ''}</div>
            <div className="grid gap-3">
              {results.map((card) => (
                <Link key={card.id} to={`/?board=${card.list?.boardId}&card=${card.id}`} className="block p-4 bg-white rounded-2xl border border-black/10 hover:border-black/20 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-lg text-[#111111]">{card.title}</div>
                      <div className="text-sm text-[#6b6b6f]">{card.description}</div>
                      <div className="text-xs text-[#8b8b8f] mt-2">{card.list?.board?.title} · Lista: {card.list?.title}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[#8b8b8f]">Actualizado: {new Date(card.updatedAt).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {card.labels?.map((l: any) => (
                      <span key={l.label.id} className="px-2 py-1 text-xs rounded-full border border-black/10 bg-[#f5f2ec] text-[#111111]">{l.label.name}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>

            {meta && meta.total > meta.limit && (
              <div className="flex items-center justify-center gap-3 mt-6">
                <button disabled={meta.page <= 1} className="px-3 py-1 bg-white border border-black/10 rounded-lg text-[#111111] disabled:opacity-40" onClick={() => search(meta.page - 1)}>Anterior</button>
                <div className="text-sm text-[#6b6b6f]">{meta.page} / {Math.ceil(meta.total / meta.limit)}</div>
                <button disabled={meta.page * meta.limit >= meta.total} className="px-3 py-1 bg-white border border-black/10 rounded-lg text-[#111111] disabled:opacity-40" onClick={() => search(meta.page + 1)}>Siguiente</button>
              </div>
            )}
          </>
        )}
      </div>
      </div>
    </div>
  );
};

export default SearchPage;
