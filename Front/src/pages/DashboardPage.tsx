import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, UserCog, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

// Modular Components
import { BoardGrid } from '../components/board/BoardGrid';
import { BoardHeader } from '../components/board/BoardHeader';
import { CardDetailModal } from '../components/modals/CardDetailModal';
import { MembersModal } from '../components/modals/MembersModal';
import { ProfileModal } from '../components/modals/ProfileModal';
import { CreateBoardModal } from '../components/modals/CreateBoardModal';
import { BoardView } from '../components/board/BoardView';

import { NotificationPanel } from '../components/NotificationPanel';

// Hooks
import { useBoardData } from '../hooks/useBoardData';

// Types
import { Board } from '../types';

const isHexColor = (value?: string) => Boolean(value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value));

const getBoardBackgroundStyle = (bgColor?: string): React.CSSProperties | undefined => {
    if (!bgColor || !isHexColor(bgColor)) {
        return undefined;
    }

    return {
        backgroundColor: bgColor,
    };
};

const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const {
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
    } = useBoardData(user);

    // Local UI State
    const [searchTerm, setSearchTerm] = useState('');
    const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
    const [editingBoard, setEditingBoard] = useState<Board | null>(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [editingCardId, setEditingCardId] = useState<string | null>(null);
    const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);

    // Taken from the board, not copied: the modal always shows the current card
    // and closes on its own if someone deletes it.
    const editingCard = selectedBoard?.lists?.flatMap(l => l.cards).find(c => c.id === editingCardId) ?? null;

    // /?board=ID&card=ID opens a card directly (used by the search page)
    const [searchParams, setSearchParams] = useSearchParams();
    useEffect(() => {
        const boardId = searchParams.get('board');
        if (!boardId) return;
        openBoard(boardId);
        setEditingCardId(searchParams.get('card'));
        setSearchParams({}, { replace: true });
    }, [searchParams, setSearchParams, openBoard]);

    const openCreateBoardModal = () => {
        setEditingBoard(null);
        setIsBoardModalOpen(true);
    };

    const openEditBoardModal = (board: Board) => {
        setEditingBoard(board);
        setIsBoardModalOpen(true);
    };

    const handleSaveBoardSubmit = async (boardForm: { title: string; description: string; bgColor: string }) => {
        const success = await handleSaveBoard(boardForm, editingBoard);
        if (success) setIsBoardModalOpen(false);
        return Boolean(success);
    };

    const handleBoardClick = (board: Board) => {
        setEditingCardId(null);
        openBoard(board.id, board);
    };

    // Wrappers for BoardGrid which passes MouseEvents
    const onDeleteBoardWrapper = (e: React.MouseEvent, id: string, isOwner: boolean) => {
        e.stopPropagation();
        handleDeleteBoard(id, isOwner);
    };

    const onToggleStarWrapper = (e: React.MouseEvent, board: Board) => {
        e.stopPropagation();
        handleToggleStar(board.id);
    };

    const boardBackgroundStyle = view === 'board' ? getBoardBackgroundStyle(selectedBoard?.bgColor) : undefined;

    return (
        <div
            className="min-h-screen flex flex-col bg-[#f5f2ec] text-[#111111] transition-colors duration-300"
            style={boardBackgroundStyle}
        >
            {view === 'board' && selectedBoard?.bgColor && (
                <div className="pointer-events-none fixed inset-0 overflow-hidden">
                    <div
                        className="absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-30"
                        style={{ backgroundColor: selectedBoard.bgColor }}
                    />
                    <div className="absolute top-40 right-[-80px] h-80 w-80 rounded-full bg-white/20 blur-3xl opacity-60" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.28),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.12),transparent_28%)]" />
                </div>
            )}

            {/* Navbar */}
            <nav className={`${view === 'board' ? 'board-fixed-theme ' : ''}sticky top-0 z-50 backdrop-blur-md border-b border-black/10 flex justify-between items-center px-4 sm:px-8 py-4 mb-8 transition-colors ${view === 'board' ? 'bg-white/50' : 'bg-white/75'}`}>
                <div className="flex items-center gap-8">
                    <div
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={closeBoard}
                    >
                        <Logo size={32} />
                        <span className="text-2xl font-semibold text-[#111111] group-hover:text-black transition-colors">
                            Padz
                        </span>
                    </div>
                    {view === 'dashboard' && (
                        <div className="flex gap-4">
                            <button
                                onClick={openCreateBoardModal}
                                aria-label="Crear tablero"
                                className="px-3 md:px-4 py-2 bg-[#111111] text-white rounded-lg font-medium hover:bg-black transition-colors flex items-center gap-2"
                            >
                                <Plus size={18} /> <span className="hidden md:inline">Crear Tablero</span>
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <Link
                        to="/search"
                        title="Búsqueda avanzada"
                        aria-label="Búsqueda avanzada"
                        className="p-2 hover:bg-[#efe9df] rounded-xl text-[#6b6b6f] hover:text-[#111111] transition-all"
                    >
                        <Search size={20} />
                    </Link>
                    <NotificationPanel />
                    <div className="flex flex-col items-end hidden sm:flex">
                        <span className="text-sm font-semibold text-[#111111]">{user?.name}</span>
                    </div>
                    <button
                        onClick={() => setIsProfileModalOpen(true)}
                        className="group relative"
                        title="Configuración de usuario"
                    >
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-black/10 group-hover:border-black/30 transition-colors bg-white">
                            {user?.avatar ? (
                                <img
                                    src={user.avatar}
                                    alt={user.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-white flex items-center justify-center text-[#6b6b6f] group-hover:text-[#111111]">
                                    <UserCog size={20} />
                                </div>
                            )}
                        </div>
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto w-full flex-1 min-h-0 px-6 pb-12 relative z-10">
                {/* Only the board keeps its colors in dark mode; the dashboard follows the theme */}
                <div className={`h-full ${view === 'board' ? 'board-fixed-theme' : ''}`}>
                    <AnimatePresence mode="wait">
                        {view === 'dashboard' ? (
                            <motion.div
                                key="dashboard"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="h-full"
                            >
                                <BoardGrid
                                    boards={boards}
                                    loading={loading}
                                    searchTerm={searchTerm}
                                    onSearchChange={setSearchTerm}
                                    onCreateBoard={openCreateBoardModal}
                                    onEditBoard={openEditBoardModal}
                                    onDeleteBoard={onDeleteBoardWrapper}
                                    onToggleStar={onToggleStarWrapper}
                                    onBoardClick={handleBoardClick}
                                    activeId={activeId}
                                    sensors={sensors}
                                    onDragStart={handleDragStart}
                                    onDragEnd={handleDragEnd}
                                    onDragCancel={handleDragCancel}
                                    user={user}
                                />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="board"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="flex h-full min-h-0 flex-col"
                            >
                                {!selectedBoard && <p className="py-20 text-center font-medium text-[#6b6b6f]">Cargando tablero...</p>}
                                {selectedBoard && (
                                    <div className="flex h-full min-h-0 flex-col">
                                        <BoardHeader
                                            board={selectedBoard}
                                            isOwner={selectedBoard.ownerId === user?.id}
                                            className="shrink-0"
                                            onBack={closeBoard}
                                            onMembersClick={() => setIsMembersModalOpen(true)}
                                            onSettingsClick={() => openEditBoardModal(selectedBoard)}
                                        />
                                        <BoardView
                                            board={selectedBoard}
                                            className="flex-1 min-h-0"
                                            boardLoading={boardLoading}
                                            activeId={activeId}
                                            sensors={sensors}
                                            onDragStart={handleDragStart}
                                            onDragOver={handleDragOver}
                                            onDragEnd={handleDragEnd}
                                            onDragCancel={handleDragCancel}
                                            onCreateList={handleCreateList}
                                            onDeleteList={handleDeleteList}
                                            onCreateCard={handleCreateCard}
                                            onDeleteCard={handleDeleteCard}
                                            onEditCard={(card) => setEditingCardId(card.id)}
                                        />
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Modals */}
                <AnimatePresence>
                    {isProfileModalOpen && (
                        <ProfileModal onClose={() => setIsProfileModalOpen(false)} />
                    )}
                    {isBoardModalOpen && (
                        <CreateBoardModal
                            editingBoard={editingBoard}
                            onClose={() => setIsBoardModalOpen(false)}
                            onSave={handleSaveBoardSubmit}
                        />
                    )}
                    {isMembersModalOpen && selectedBoard && (
                        <MembersModal
                            board={selectedBoard}
                            user={user}
                            onClose={() => setIsMembersModalOpen(false)}
                            onUpdate={refreshBoard}
                        />
                    )}
                    {editingCard && selectedBoard && (
                        <CardDetailModal
                            card={editingCard}
                            board={selectedBoard}
                            user={user}
                            onClose={() => setEditingCardId(null)}
                            onUpdate={refreshBoard}
                        />
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default DashboardPage;
