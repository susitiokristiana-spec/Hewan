import React, { useEffect, useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Trophy,
  Home,
  ArrowRight,
  Star,
  SkipForward,
  Check,
  Tractor,
  Heart,
  Bug,
  PawPrint,
  Waves,
} from 'lucide-react';
import {
  AnimalCard,
  CategoryDef,
  CategoryId,
  CompetitionMode,
  PlacedAnimal,
  Student,
} from '../types';
import { CATEGORIES, TEAMS } from '../data/gameData';
import { AnimalArtwork } from './AnimalArtwork';
import { soundEngine } from '../utils/soundEngine';

interface GameplayBoardProps {
  competitionMode: CompetitionMode;
  students: Student[];
  activeStudentIndex: number;
  deck: AnimalCard[];
  cardIndex: number;
  placedByCategory: Record<CategoryId, PlacedAnimal[]>;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectStudent: (index: number) => void;
  onScoreAwarded: (studentIndex: number, points: number, stars: number, isFirstTry: boolean) => void;
  onPlaceCard: (categoryId: CategoryId, animal: AnimalCard, studentName: string, points: number) => void;
  onNextTurn: () => void;
  onSkipCard: () => void;
  onOpenScoreboard: () => void;
  onExitToMenu: () => void;
}

function CategoryIcon({ id }: { id: CategoryId }) {
  switch (id) {
    case 'peternakan':
      return <Tractor className="w-4 h-4" />;
    case 'peliharaan':
      return <Heart className="w-4 h-4" />;
    case 'serangga':
      return <Bug className="w-4 h-4" />;
    case 'buas':
      return <PawPrint className="w-4 h-4" />;
    case 'laut':
    default:
      return <Waves className="w-4 h-4" />;
  }
}

const CONFETTI_COLORS = ['#F59E0B', '#0EA5E9', '#10B981', '#EC4899', '#8B5CF6'];

export const GameplayBoard: React.FC<GameplayBoardProps> = ({
  competitionMode,
  students,
  activeStudentIndex,
  deck,
  cardIndex,
  placedByCategory,
  soundEnabled,
  onToggleSound,
  onSelectStudent,
  onScoreAwarded,
  onPlaceCard,
  onNextTurn,
  onSkipCard,
  onOpenScoreboard,
  onExitToMenu,
}) => {
  const currentAnimal = deck[cardIndex];
  const activeStudent = students[activeStudentIndex];
  const activeTeam = TEAMS.find((t) => t.id === activeStudent?.teamId);

  const [attempts, setAttempts] = useState(0);
  const [turnStatus, setTurnStatus] = useState<'playing' | 'wrong' | 'correct'>('playing');
  const [earnedLast, setEarnedLast] = useState<{ points: number; stars: number }>({ points: 0, stars: 0 });
  const [dragOverCategory, setDragOverCategory] = useState<CategoryId | null>(null);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [wrongBoardId, setWrongBoardId] = useState<CategoryId | null>(null);
  const [classStreak, setClassStreak] = useState(0);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 5.2) % 88)}%`,
        delay: `${(i % 5) * 0.08}s`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })),
    []
  );

  useEffect(() => {
    setAttempts(0);
    setTurnStatus('playing');
    setWrongBoardId(null);
    setDragOverCategory(null);
    setIsDraggingCard(false);

    if (currentAnimal && activeStudent) {
      const timer = window.setTimeout(() => {
        soundEngine.speak(
          `Giliran ${activeStudent.name}. Ini foto ${currentAnimal.name}. Termasuk kelompok hewan apakah ini?`
        );
      }, 250);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [cardIndex, currentAnimal?.id]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (turnStatus === 'correct' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onNextTurn();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [turnStatus, onNextTurn]);

  if (!currentAnimal || !activeStudent) {
    return null;
  }

  const expectedCategory = currentAnimal.categoryId;
  const potentialPoints = attempts === 0 ? 15 : attempts === 1 ? 10 : 5;
  const potentialStars = attempts === 0 ? 3 : attempts === 1 ? 2 : 1;

  const handleHearAnimal = () => {
    soundEngine.playPickup();
    soundEngine.speak(
      `${currentAnimal.name}! Suaranya ${currentAnimal.soundText}. ${currentAnimal.hint}`
    );
  };

  const handleAttemptCategory = (category: CategoryDef) => {
    if (turnStatus === 'correct') return;

    if (category.id === expectedCategory) {
      const nextStreak = attempts === 0 ? classStreak + 1 : 0;
      setClassStreak(nextStreak);
      setTurnStatus('correct');
      setWrongBoardId(null);
      setEarnedLast({ points: potentialPoints, stars: potentialStars });

      soundEngine.playSuccess(nextStreak);
      soundEngine.speak(
        `Hebat, ${activeStudent.name}! Betul sekali, ${currentAnimal.name} masuk papan ${category.title}. Dapat ${potentialPoints} poin!`
      );

      onScoreAwarded(activeStudentIndex, potentialPoints, potentialStars, attempts === 0);
      onPlaceCard(category.id, currentAnimal, activeStudent.name, potentialPoints);
    } else {
      setAttempts((prev) => prev + 1);
      setClassStreak(0);
      setTurnStatus('wrong');
      setWrongBoardId(category.id);

      soundEngine.playTryAgain();
      soundEngine.speak(`Yuk coba lagi, ${activeStudent.name}! ${currentAnimal.hint}`);

      window.setTimeout(() => {
        setWrongBoardId(null);
      }, 650);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-slate-900 flex flex-col">
      {/* Unobtrusive Top HUD */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display text-lg font-bold text-slate-900 whitespace-nowrap shrink-0">
              Papan Pintar Hewan
            </span>
            <span className="hidden md:inline text-slate-300" aria-hidden="true">
              |
            </span>
            <span className="hidden md:inline text-sm font-medium text-slate-600 truncate">
              5 Kelompok Hewan (Foto Nyata)
            </span>
          </div>

          <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 tabular-nums shrink-0">
            <span>
              Kartu {cardIndex + 1} / {deck.length}
            </span>
            {classStreak >= 2 && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-amber-600">Kombo {classStreak}x</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'Suara' : 'Bisukan'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenScoreboard}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-600" />
              <span>Papan Skor</span>
            </button>

            <button
              type="button"
              onClick={onExitToMenu}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Kembali ke Menu Utama"
            >
              <Home className="w-4 h-4" />
              <span className="hidden md:inline">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Classroom Stage */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 flex flex-col gap-4">
        {/* 24-Student Roster Strip */}
        <section
          aria-label="Daftar Giliran 24 Siswa"
          className="bg-white border border-slate-200 rounded-2xl p-3"
        >
          <div className="flex items-center justify-between gap-4 mb-2 px-1">
            <span className="text-xs font-semibold text-slate-600">
              Nomor Giliran 1–24 (Ketuk nomor untuk memilih giliran)
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              Sudah bermain: {students.filter((s) => s.turnsPlayed > 0).length} / 24
            </span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 gap-1.5">
            {students.map((student, idx) => {
              const isActive = idx === activeStudentIndex;
              const played = student.turnsPlayed > 0;
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playButton();
                    onSelectStudent(idx);
                  }}
                  className={`px-2 py-1.5 rounded-xl border transition-all flex items-center justify-center gap-1 cursor-pointer min-h-[38px] tabular-nums ${
                    isActive
                      ? 'bg-sky-600 border-sky-700 text-white shadow-sm ring-2 ring-sky-500/30'
                      : played
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-xs font-bold">No. {student.id}</span>
                  {played && !isActive && (
                    <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 5 Large Real-Photo Category Boards */}
        <section
          aria-label="5 Papan Kategori Hewan"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5"
        >
          {CATEGORIES.map((cat) => {
            const placedList = placedByCategory[cat.id] || [];
            const isDragTarget = dragOverCategory === cat.id;
            const isWrongShake = wrongBoardId === cat.id;
            const isCorrectBoard = turnStatus === 'correct' && cat.id === expectedCategory;

            return (
              <div
                key={cat.id}
                onClick={() => handleAttemptCategory(cat)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverCategory !== cat.id) {
                    setDragOverCategory(cat.id);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverCategory === cat.id) {
                    setDragOverCategory(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverCategory(null);
                  setIsDraggingCard(false);
                  handleAttemptCategory(cat);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleAttemptCategory(cat);
                  }
                }}
                className={`group relative rounded-3xl border-2 bg-white overflow-hidden flex flex-col transition-transform duration-150 cursor-pointer select-none ${
                  isWrongShake ? 'animate-card-shake border-rose-400' : ''
                } ${
                  isDragTarget
                    ? 'scale-[1.02] ring-4 ring-sky-400/40 border-sky-500 shadow-lg'
                    : isCorrectBoard
                      ? 'ring-4 ring-emerald-400/50 border-emerald-500 shadow-lg'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                }`}
              >
                {/* Real Photo Board Header */}
                <div className="relative h-28 sm:h-32 w-full overflow-hidden">
                  <AnimalArtwork
                    name={cat.title}
                    photoCrop={cat.photoCrop}
                    bgTint={cat.softBg}
                    className="w-full h-full"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-3 flex flex-col justify-end">
                    <div className="flex items-center gap-2 text-white">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white"
                        style={{ backgroundColor: cat.accentColor }}
                      >
                        <CategoryIcon id={cat.id} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-base sm:text-lg font-extrabold leading-tight truncate">
                          {cat.title}
                        </h2>
                        <p className="text-[11px] text-slate-200 font-medium truncate">
                          {cat.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Placed Cards Gallery inside Board */}
                <div
                  className="p-2.5 flex-1 flex flex-col justify-between min-h-[104px]"
                  style={{ backgroundColor: cat.softBg }}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-2">
                    <span>{cat.badgeText}</span>
                    <span className="tabular-nums font-bold" style={{ color: cat.accentColor }}>
                      {placedList.length} hewan
                    </span>
                  </div>

                  {placedList.length === 0 ? (
                    <div className="flex-1 rounded-2xl border-2 border-dashed border-slate-300/80 bg-white/65 flex items-center justify-center py-3 px-2 text-center">
                      <span className="text-[11px] font-medium text-slate-500">
                        Ketuk / letakkan di sini
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      {placedList.map((item) => (
                        <div
                          key={item.animal.id}
                          className="bg-white border border-slate-200 rounded-lg p-1 flex flex-col items-center shadow-2xs"
                          title={`${item.animal.name} — oleh ${item.studentName}`}
                        >
                          <AnimalArtwork
                            name={item.animal.name}
                            photoCrop={item.animal.photoCrop}
                            bgTint={item.animal.bgTint}
                            className="w-10 h-10 rounded-md"
                          />
                          <span className="text-[10px] font-bold text-slate-800 truncate w-full text-center mt-0.5">
                            {item.animal.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* Bottom Stage: Big Interactive Real-Photo Animal Card + Turn Spotlight */}
        <section className="relative bg-white border border-slate-200 rounded-3xl p-5 sm:p-6">
          {turnStatus === 'correct' && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl" aria-hidden="true">
              {confettiPieces.map((piece) => (
                <span
                  key={piece.id}
                  className="absolute top-0 w-3 h-3 rounded-sm animate-confetti"
                  style={{
                    left: piece.left,
                    animationDelay: piece.delay,
                    backgroundColor: piece.color,
                  }}
                />
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Big Draggable Real-Photo Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div
                draggable={turnStatus !== 'correct'}
                onDragStart={(e) => {
                  setIsDraggingCard(true);
                  soundEngine.playPickup();
                  e.dataTransfer.setData('text/plain', currentAnimal.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragEnd={() => {
                  setIsDraggingCard(false);
                  setDragOverCategory(null);
                }}
                className={`w-full max-w-[340px] rounded-3xl border-2 border-slate-200 bg-white shadow-md overflow-hidden transition-transform ${
                  turnStatus !== 'correct'
                    ? 'cursor-grab active:cursor-grabbing hover:-translate-y-1'
                    : 'border-emerald-400'
                } ${isDraggingCard ? 'opacity-60 scale-95' : ''} ${
                  turnStatus === 'wrong' ? 'animate-card-shake' : ''
                }`}
              >
                <div className="aspect-square max-h-[250px] w-full mx-auto overflow-hidden border-b border-slate-100">
                  <AnimalArtwork
                    name={currentAnimal.name}
                    photoCrop={currentAnimal.photoCrop}
                    bgTint={currentAnimal.bgTint}
                    className="w-full h-full"
                  />
                </div>

                <div className="p-4 flex items-center justify-between gap-3 bg-white">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                      {currentAnimal.name}
                    </h3>
                    <p className="text-sm font-medium text-slate-600 mt-0.5">
                      Suara: &ldquo;{currentAnimal.soundText}&rdquo;
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleHearAnimal}
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-2xl transition-colors shrink-0 cursor-pointer"
                    aria-label={`Dengar suara ${currentAnimal.name}`}
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>Suara</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Turn Instruction / Gentle Hint / Celebration */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-600">
                <span>Giliran Siswa {activeStudent.id} dari 24</span>
                {competitionMode === 'team' && activeTeam && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold" style={{ color: activeTeam.color }}>
                      {activeTeam.name}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Skor saat ini: {activeStudent.score} poin</span>
              </div>

              {turnStatus === 'correct' ? (
                <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-900">
                        Hebat sekali, {activeStudent.name}!
                      </h2>
                      <p className="text-base font-medium text-emerald-800 mt-1">
                        {currentAnimal.funFact}
                      </p>
                    </div>

                    <div className="bg-white border border-emerald-200 rounded-2xl px-4 py-3 text-center shrink-0">
                      <p className="font-display text-2xl font-extrabold text-emerald-600 tabular-nums">
                        +{earnedLast.points} Poin
                      </p>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        {Array.from({ length: earnedLast.stars }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-500" />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playButton();
                        onNextTurn();
                      }}
                      className="inline-flex items-center gap-2.5 px-7 py-4 text-base font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-2xl transition-colors cursor-pointer"
                    >
                      <span>
                        {cardIndex + 1 >= deck.length
                          ? 'Lihat Pemenang Kelas'
                          : 'Lanjut ke Siswa Berikutnya'}
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                      Ayo maju, {activeStudent.name}!
                    </h2>
                    <p className="text-base text-slate-600 mt-1">
                      Termasuk kelompok manakah <strong>{currentAnimal.name}</strong> ini? Tarik kartu ke papan di atas, atau langsung ketuk salah satu dari 5 papan kategori!
                    </p>
                  </div>

                  {turnStatus === 'wrong' ? (
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1">
                      <p className="font-display font-bold text-amber-900 text-base">
                        Hampir tepat! Yuk coba papan yang lain.
                      </p>
                      <p className="text-sm text-amber-800">{currentAnimal.hint}</p>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500">Hadiah giliran ini</p>
                        <p className="font-display font-bold text-slate-900 text-lg tabular-nums">
                          +{potentialPoints} Poin · {potentialStars} Bintang
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playButton();
                          onSkipCard();
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                      >
                        <SkipForward className="w-4 h-4" />
                        <span>Lewati Kartu</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
