import { useState, useEffect, useCallback, useRef } from 'react';
import {
    DragStartEvent,
    DragOverEvent,
    DragEndEvent,
    PointerSensor,
    KeyboardSensor,
    useSensor,
    useSensors
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import api from '../services/api';
import { socketService } from '../services/socket';
import { Board, List } from '../types';

export const useBoardData = (user: any) => {
    const [view, setView] = useState<'dashboard' | 'board'>('dashboard');
    const [boards, setBoards] = useState<Board[]>([]);
    const [selectedBoard, setSelectedBoard] = useState<Board | null>(null);
    const [loading, setLoading] = useState(true);
    const [boardLoading, setBoardLoading] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);

    // Board on screen. Late responses from another board are discarded with it.
    const currentBoardId = useRef<string | null>(null);
    // Lists as they were when the drag started, to undo it or know what changed
    const dragSnapshot = useRef<List[] | null>(null);
    // Moves still being saved
    const savingMoves = useRef(0);
    // A server update arrived during a drag or a save: apply it when it ends
    const pendingRefresh = useRef(false);
    // Only the most recent board request may write to the state
    const lastRequest = useRef(0);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const fetchBoards = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get('/boards');
            setBoards(response.data);
        } catch (error) {
            console.error('Error fetching boards:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const closeBoard = useCallback(() => {
        currentBoardId.current = null;
        setView('dashboard');
        setSelectedBoard(null);
    }, []);

    /** `silent` refreshes without showing the loading skeleton. */
    const fetchBoardDetail = useCallback(async (id: string, silent = false) => {
        if (!silent) {
            currentBoardId.current = id;
            setBoardLoading(true);
        }
        const request = ++lastRequest.current;
        try {
            const response = await api.get(`/boards/${id}`);
            if (currentBoardId.current !== id || request !== lastRequest.current) return;
            if (dragSnapshot.current || savingMoves.current > 0) {
                pendingRefresh.current = true;
                return;
            }
            setSelectedBoard(response.data);
        } catch (error: any) {
            console.error('Error fetching board detail:', error);
            if (currentBoardId.current !== id) return;
            const lostAccess = [403, 404].includes(error.response?.status);
            if (lostAccess) fetchBoards();
            if (lostAccess || !silent) closeBoard();
        } finally {
            if (!silent && currentBoardId.current === id) setBoardLoading(false);
        }
    }, [fetchBoards, closeBoard]);

    /** `preview` (the board from the grid) is shown while the detail loads. */
    const openBoard = useCallback((id: string, preview: Board | null = null) => {
        setSelectedBoard(preview);
        setView('board');
        fetchBoardDetail(id);
    }, [fetchBoardDetail]);

    const refreshBoard = useCallback(() => {
        if (currentBoardId.current) return fetchBoardDetail(currentBoardId.current, true);
    }, [fetchBoardDetail]);

    useEffect(() => {
        if (user) {
            fetchBoards();
        }
    }, [user?.id, fetchBoards]);

    useEffect(() => {
        if (!user || !selectedBoard) return;

        const boardId = selectedBoard.id;
        const socket = socketService.connect();
        const joinBoard = () => socket.emit('join-board', boardId);
        // After a reconnection the server no longer remembers the room, and
        // changes may have been missed in between
        const handleReconnect = () => {
            joinBoard();
            refreshBoard();
        };

        if (socket.connected) joinBoard();
        socket.on('connect', handleReconnect);
        socket.on('board-updated', refreshBoard);

        return () => {
            socket.off('connect', handleReconnect);
            socket.off('board-updated', refreshBoard);
            socket.emit('leave-board', boardId);
        };
    }, [user?.id, selectedBoard?.id, refreshBoard]);

    const handleSaveBoard = async (boardForm: any, editingBoard: Board | null) => {
        if (!boardForm.title.trim()) return;

        try {
            if (editingBoard) {
                const response = await api.put(`/boards/${editingBoard.id}`, boardForm);
                const updatedBoard = response.data;
                // The response has no lists, members or star: merge it
                setBoards(prev => prev.map(b => b.id === updatedBoard.id ? { ...b, ...updatedBoard, order: b.order } : b));
                setSelectedBoard(prev => prev?.id === updatedBoard.id ? { ...prev, ...updatedBoard } : prev);
            } else {
                await api.post('/boards', boardForm);
                await fetchBoards();
            }
            return true;
        } catch (error) {
            console.error('Error saving board:', error);
            return false;
        }
    };

    const handleDeleteBoard = async (boardId: string, isOwner: boolean) => {
        const action = isOwner ? 'eliminar' : 'salir de';
        if (!window.confirm(`¿Estás seguro de que deseas ${action} este tablero?`)) return;

        try {
            await api.delete(`/boards/${boardId}`);
            setBoards(prev => prev.filter(b => b.id !== boardId));
            if (selectedBoard?.id === boardId) {
                closeBoard();
            }
        } catch (error) {
            console.error('Error deleting board:', error);
        }
    };

    const handleToggleStar = async (boardId: string) => {
        try {
            const response = await api.patch(`/boards/${boardId}/star`);
            setBoards(prev => prev.map(b => b.id === boardId ? { ...b, isStarred: response.data.isStarred } : b));
        } catch (error) {
            console.error('Error toggling star:', error);
        }
    };

    const handleCreateList = async (title: string): Promise<boolean> => {
        if (!title.trim() || !selectedBoard) return false;

        try {
            const response = await api.post('/lists', {
                title,
                boardId: selectedBoard.id
            });
            // The realtime event may have added it already
            setSelectedBoard(prev => !prev || prev.lists?.some(l => l.id === response.data.id) ? prev : {
                ...prev,
                lists: [...(prev.lists || []), { ...response.data, cards: [] }]
            });
            return true;
        } catch (error) {
            console.error('Error creating list:', error);
            return false;
        }
    };

    const handleDeleteList = async (listId: string) => {
        if (!selectedBoard) return;

        if (!window.confirm('¿Eliminar esta lista y todas sus tarjetas?')) return;
        setSelectedBoard(prev => prev && { ...prev, lists: prev.lists?.filter(l => l.id !== listId) });

        try {
            await api.delete(`/lists/${listId}`);
        } catch (error) {
            console.error('Error deleting list:', error);
            refreshBoard();
        }
    };

    const handleCreateCard = async (title: string, listId: string): Promise<boolean> => {
        if (!title.trim() || !selectedBoard) return false;

        try {
            const response = await api.post('/cards', {
                title,
                listId
            });
            setSelectedBoard(prev => prev && {
                ...prev,
                lists: prev.lists?.map(l =>
                    l.id === listId && !l.cards.some(c => c.id === response.data.id)
                        ? { ...l, cards: [...l.cards, response.data] }
                        : l
                )
            });
            return true;
        } catch (error) {
            console.error('Error creating card:', error);
            return false;
        }
    };

    const handleDeleteCard = async (cardId: string, listId: string) => {
        if (!selectedBoard) return;

        if (!window.confirm('¿Eliminar esta tarjeta definitivamente?')) return;
        setSelectedBoard(prev => prev && {
            ...prev,
            lists: prev.lists?.map(l => l.id === listId ? { ...l, cards: l.cards.filter(c => c.id !== cardId) } : l)
        });

        try {
            await api.delete(`/cards/${cardId}`);
        } catch (error) {
            console.error('Error deleting card:', error);
            refreshBoard();
        }
    };

    // DND Logic
    const findContainer = (id: string) => {
        if (!selectedBoard?.lists) return null;
        if (selectedBoard.lists.find(l => l.id === id)) return id;
        return selectedBoard.lists.find(l => l.cards.some(c => c.id === id))?.id;
    };

    const applyPendingRefresh = () => {
        if (!pendingRefresh.current || dragSnapshot.current || savingMoves.current > 0) return;
        pendingRefresh.current = false;
        refreshBoard();
    };

    const finishDrag = () => {
        dragSnapshot.current = null;
        setActiveId(null);
        applyPendingRefresh();
    };

    const handleDragCancel = () => {
        const lists = dragSnapshot.current;
        if (lists) setSelectedBoard(prev => prev && { ...prev, lists });
        finishDrag();
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
        if (view === 'board') dragSnapshot.current = selectedBoard?.lists ?? null;
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        const overId = over?.id;

        if (!overId || active.id === overId || !selectedBoard?.lists) return;

        const activeContainer = findContainer(active.id as string);
        const overContainer = findContainer(overId as string);

        if (!activeContainer || !overContainer || activeContainer === overContainer) return;

        setSelectedBoard((prev) => {
            if (!prev || !prev.lists) return prev;

            const activeListIndex = prev.lists.findIndex(l => l.id === activeContainer);
            const overListIndex = prev.lists.findIndex(l => l.id === overContainer);

            return {
                ...prev,
                lists: prev.lists.map((list, index) => {
                    if (index === activeListIndex) {
                        return { ...list, cards: list.cards.filter(c => c.id !== active.id) };
                    }
                    if (index === overListIndex) {
                        const activeCard = prev.lists![activeListIndex].cards.find(c => c.id === active.id)!;
                        const items = list.cards;
                        const overIndex = items.findIndex((i) => i.id === overId);

                        let newIndex;
                        if (prev.lists!.some(l => l.id === overId)) {
                            newIndex = items.length + 1;
                        } else {
                            const isBelowOverItem =
                                over &&
                                active.rect.current.translated &&
                                active.rect.current.translated.top >
                                over.rect.top + over.rect.height;

                            const modifier = isBelowOverItem ? 1 : 0;
                            newIndex = overIndex >= 0 ? overIndex + modifier : items.length + 1;
                        }

                        return {
                            ...list,
                            cards: [
                                ...list.cards.slice(0, newIndex),
                                activeCard,
                                ...list.cards.slice(newIndex, list.cards.length)
                            ]
                        };
                    }
                    return list;
                })
            };
        });
    };

    const handleBoardDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) {
            setActiveId(null);
            return;
        }

        const oldIndex = boards.findIndex((b) => b.id === active.id);
        const newIndex = boards.findIndex((b) => b.id === over.id);

        const newBoards = arrayMove(boards, oldIndex, newIndex).map((b, index) => ({ ...b, order: index }));
        setBoards(newBoards);
        setActiveId(null);

        try {
            await api.put('/boards/reorder', {
                boardIds: newBoards.map(b => ({ id: b.id, order: b.order }))
            });
        } catch (error) {
            console.error('Error reordering boards:', error);
            fetchBoards();
        }
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        if (view === 'dashboard') {
            return handleBoardDragEnd(event);
        }
        const { active, over } = event;
        const cardId = active.id as string;
        const before = dragSnapshot.current;
        const lists = selectedBoard?.lists;

        if (!over || !before || !lists) {
            handleDragCancel();
            return;
        }

        // handleDragOver already moved the card to its new list; only its position is missing
        const target = lists.find(l => l.cards.some(c => c.id === cardId));
        const origin = before.find(l => l.cards.some(c => c.id === cardId));
        if (!target || !origin) {
            handleDragCancel();
            return;
        }

        const from = target.cards.findIndex(c => c.id === cardId);
        const overIndex = target.cards.findIndex(c => c.id === over.id);
        // Dropped on the list itself (not on a card): it stays where it was, or last
        const to = overIndex >= 0 ? overIndex : origin.id === target.id ? target.cards.length - 1 : from;
        const cards = arrayMove(target.cards, from, to).map((c, order) => ({ ...c, order, listId: target.id }));

        const unchanged = origin.id === target.id && cards.every((c, i) => c.id === origin.cards[i]?.id);
        if (unchanged) {
            finishDrag();
            return;
        }

        setSelectedBoard(prev => prev && {
            ...prev,
            lists: prev.lists?.map(l => l.id === target.id ? { ...l, cards } : l)
        });
        savingMoves.current++;
        finishDrag();

        try {
            await api.put('/cards/reorder', { listId: target.id, cardIds: cards.map(c => c.id) });
        } catch (error) {
            console.error('Error moving card:', error);
            pendingRefresh.current = true;
        } finally {
            savingMoves.current--;
            applyPendingRefresh();
        }
    };

    return {
        view,
        closeBoard,
        openBoard,
        refreshBoard,
        boards,
        selectedBoard,
        loading,
        boardLoading,
        activeId,
        sensors,
        handleSaveBoard,
        handleDeleteBoard,
        handleToggleStar,
        handleCreateList,
        handleDeleteList,
        handleCreateCard,
        handleDeleteCard,
        handleDragStart,
        handleDragOver,
        handleDragEnd,
        handleDragCancel
    };
};
