import React from 'react';
import { Volume2, Play, Sparkles, Hand, Trophy } from 'lucide-react';
import { CompetitionMode } from '../types';
import { ALL_ANIMALS, CATEGORIES } from '../data/gameData';
import { AnimalArtwork } from './AnimalArtwork';

interface TitleSetupViewProps {
  competitionMode: CompetitionMode;
  onSelectMode: (mode: CompetitionMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStartGame: () => void;
}

export const TitleSetupView: React.FC<TitleSetupViewProps> = ({
  competitionMode,
  onSelectMode,
  soundEnabled,
  onToggleSound,
  onStartGame,
}) => {
  // Showcase 6 real photos across the 5 categories
  const showcaseAnimals = [
    ALL_ANIMALS.find((a) => a.id === 'sapi')!,
    ALL_ANIMALS.find((a) => a.id === 'kucing')!,
    ALL_ANIMALS.find((a) => a.id === 'kupu-kupu')!,
    ALL_ANIMALS.find((a) => a.id === 'singa')!,
    ALL_ANIMALS.find((a) => a.id === 'lumba-lumba')!,
    ALL_ANIMALS.find((a) => a.id === 'anjing')!,
  ];

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-slate-900 flex flex-col">
      {/* Top Bar: Clean 3-zone contract */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Papan Pintar Hewan
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#cara-main"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cara Bermain
            </a>
            <a
              href="#pengaturan-kelas"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              5 Kategori Hewan
            </a>
            <a
              href="#kompetisi"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Mode Kompetisi
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartGame}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mulai Bermain
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-10 space-y-12">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <span>Kelas TK B</span>
              <span aria-hidden="true">·</span>
              <span>24 Siswa</span>
              <span aria-hidden="true">·</span>
              <span>5 Papan Kategori Nyata</span>
            </div>

            <h1 className="font-display text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12] max-w-xl">
              Kelompokkan Foto Hewan Nyata ke 5 Papan di Depan Kelas
            </h1>

            <p className="text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
              Ajak 24 anak TK B bergantian maju ke depan kelas, mengenal foto asli hewan peternakan,
              hewan peliharaan, serangga, hewan buas, dan hewan laut untuk meraih poin dan bintang.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center gap-2.5 px-7 py-4 text-base font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-2xl shadow-sm transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Mulai Permainan (24 Kartu)</span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-2 px-4 py-4 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-pressed={soundEnabled}
              >
                <Volume2 className={`w-4 h-4 ${soundEnabled ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>{soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
              </button>
            </div>
          </div>

          {/* Real Photography Showcase */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between gap-5">
            <div className="grid grid-cols-3 gap-3.5">
              {showcaseAnimals.map((animal) => {
                const cat = CATEGORIES.find((c) => c.id === animal.categoryId);
                return (
                  <div
                    key={animal.id}
                    className="rounded-2xl overflow-hidden border border-slate-200 bg-white flex flex-col"
                  >
                    <AnimalArtwork
                      name={animal.name}
                      photoCrop={animal.photoCrop}
                      bgTint={animal.bgTint}
                      className="aspect-square w-full"
                    />
                    <div className="py-2 px-2.5 bg-white border-t border-slate-100 text-center">
                      <p className="font-display font-bold text-slate-900 text-sm truncate">
                        {animal.name}
                      </p>
                      <p
                        className="text-[11px] font-semibold truncate"
                        style={{ color: cat?.accentColor }}
                      >
                        {cat?.title}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5 Categories Overview & Competition Mode */}
        <section id="pengaturan-kelas" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 5 Categories Preview */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                1. Lima Papan Kategori Hewan (24 Foto Nyata)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Setiap siswa mendapat giliran memasangkan kartu foto hewan asli ke papan yang benar.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className="p-3.5 rounded-2xl border"
                  style={{ backgroundColor: cat.softBg, borderColor: cat.borderColor }}
                >
                  <p className="font-display font-bold text-slate-900 text-sm">{cat.title}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{cat.subtitle}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Competition Mode Selector */}
          <div id="kompetisi" className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                2. Mode Kompetisi Sehat (24 Siswa)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Semua 24 giliran bermain tercatat secara otomatis dengan nomor urut 1–24.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => onSelectMode('individual')}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  competitionMode === 'individual'
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-500/20'
                    : 'bg-slate-50 border-slate-200 hover:bg-white'
                }`}
              >
                <p className="font-display font-bold text-slate-900 text-base">Kompetisi Individu</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Setiap anak mengumpulkan poin & bintang pribadi di Papan Bintang Kelas.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onSelectMode('team')}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  competitionMode === 'team'
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-500/20'
                    : 'bg-slate-50 border-slate-200 hover:bg-white'
                }`}
              >
                <p className="font-display font-bold text-slate-900 text-base">4 Kelompok Sahabat</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  24 siswa dibagi ke 4 tim hewan (6 anak/tim) untuk saling menyemangati!
                </p>
              </button>
            </div>
          </div>
        </section>

        {/* How to Play */}
        <section id="cara-main" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-2">
            <Hand className="w-6 h-6 text-sky-600" />
            <h3 className="font-display text-lg font-bold text-slate-900">1. Tarik atau Ketuk Papan</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Anak TK B cukup menyeret kartu foto hewan besar ke salah satu dari 5 papan kategori, atau langsung mengetuk papan pilihannya.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-2">
            <Sparkles className="w-6 h-6 text-amber-600" />
            <h3 className="font-display text-lg font-bold text-slate-900">2. Suara & Respon Ramah Anak</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Aplikasi membacakan nama hewan, menirukan suaranya, dan memberi petunjuk lembut jika perlu mencoba lagi.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-2">
            <Trophy className="w-6 h-6 text-emerald-600" />
            <h3 className="font-display text-lg font-bold text-slate-900">3. Sistem Poin Adil & Seru</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Benar percobaan pertama mendapat +15 poin (3 bintang), kedua +10, ketiga +5 agar semua anak tetap bersemangat.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
