import React, { useEffect } from 'react';
import { Trophy, Star, RotateCcw, Home } from 'lucide-react';
import { CategoryId, CompetitionMode, PlacedAnimal, Student } from '../types';
import { CATEGORIES, TEAMS } from '../data/gameData';
import { soundEngine } from '../utils/soundEngine';

interface VictoryPodiumViewProps {
  students: Student[];
  competitionMode: CompetitionMode;
  placedByCategory: Record<CategoryId, PlacedAnimal[]>;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export const VictoryPodiumView: React.FC<VictoryPodiumViewProps> = ({
  students,
  competitionMode,
  placedByCategory,
  onPlayAgain,
  onBackToMenu,
}) => {
  const rankedStudents = [...students].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.stars !== a.stars) return b.stars - a.stars;
    return a.id - b.id;
  });

  const topThree = rankedStudents.slice(0, 3);

  const rankedTeams = TEAMS.map((team) => {
    const members = students.filter((s) => s.teamId === team.id);
    return {
      ...team,
      score: members.reduce((s, m) => s + m.score, 0),
      stars: members.reduce((s, m) => s + m.stars, 0),
    };
  }).sort((a, b) => b.score - a.score);

  useEffect(() => {
    soundEngine.playFanfare();
    const champion = competitionMode === 'team' ? rankedTeams[0]?.name : topThree[0]?.name;
    soundEngine.speak(
      `Selamat kepada semua 24 anak TK B! Semua 5 kelompok hewan berhasil dipasangkan. Juara pertama diraih oleh ${champion || 'kelas kita'}!`
    );
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-slate-900 py-8 px-6">
      <div className="max-w-[1200px] mx-auto space-y-8">
        {/* Grand Celebration Header */}
        <section className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-9 h-9" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Selamat! Semua 24 Anak Hebat TK B!
          </h1>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            Seluruh 24 foto hewan berhasil dikelompokkan ke 5 papan kategori:{' '}
            {CATEGORIES.map((c) => c.title).join(', ')}.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                onPlayAgain();
              }}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-base font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-2xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Main Lagi (Ronde Baru)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButton();
                onBackToMenu();
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-base font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-colors cursor-pointer"
            >
              <Home className="w-5 h-5" />
              <span>Menu Utama</span>
            </button>
          </div>
        </section>

        {/* Podium Juara 1, 2, 3 */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          {topThree[1] && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center space-y-2 order-2 md:order-1">
              <p className="text-xs font-bold text-slate-500">Juara 2 · Bintang Perak</p>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">{topThree[1].name}</h2>
              <p className="font-display text-3xl font-extrabold text-sky-600 tabular-nums">
                {topThree[1].score} Poin
              </p>
              <p className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{topThree[1].stars} Bintang</span>
              </p>
            </div>
          )}

          {topThree[0] && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-3xl p-8 text-center space-y-2 order-1 md:order-2 shadow-sm">
              <p className="text-xs font-bold text-amber-700">Juara 1 · Bintang Emas Kelas</p>
              <h2 className="font-display text-3xl font-extrabold text-slate-900">{topThree[0].name}</h2>
              <p className="font-display text-4xl font-extrabold text-amber-600 tabular-nums">
                {topThree[0].score} Poin
              </p>
              <p className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{topThree[0].stars} Bintang</span>
              </p>
            </div>
          )}

          {topThree[2] && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center space-y-2 order-3">
              <p className="text-xs font-bold text-slate-500">Juara 3 · Bintang Perunggu</p>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">{topThree[2].name}</h2>
              <p className="font-display text-3xl font-extrabold text-emerald-600 tabular-nums">
                {topThree[2].score} Poin
              </p>
              <p className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{topThree[2].stars} Bintang</span>
              </p>
            </div>
          )}
        </section>

        {/* Team Standings */}
        {competitionMode === 'team' && (
          <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">Peringkat 4 Kelompok Sahabat</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {rankedTeams.map((team, idx) => (
                <div
                  key={team.id}
                  className="p-4 rounded-2xl border"
                  style={{ backgroundColor: team.softBg, borderColor: team.borderColor }}
                >
                  <p className="text-xs font-semibold text-slate-600">Peringkat {idx + 1}</p>
                  <p className="font-display font-bold text-lg text-slate-900 mt-0.5">{team.name}</p>
                  <p className="font-display text-2xl font-extrabold tabular-nums mt-1" style={{ color: team.color }}>
                    {team.score} Poin
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Complete 24-Student Appreciation Grid */}
        <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-slate-900">Apresiasi Semua 24 Siswa</h2>
            <span className="text-xs text-slate-600">
              Total kartu ditempatkan:{' '}
              {Object.values(placedByCategory).reduce((sum, list) => sum + list.length, 0)} hewan
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {rankedStudents.map((student, idx) => (
              <div
                key={student.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-1"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>#{idx + 1}</span>
                  <span>{student.stars} ★</span>
                </div>
                <p className="font-display font-bold text-sm text-slate-900 truncate">{student.name}</p>
                <p className="font-display font-extrabold text-base text-sky-700 tabular-nums">
                  {student.score} poin
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
