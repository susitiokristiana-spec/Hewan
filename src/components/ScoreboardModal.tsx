import React, { useState } from 'react';
import { X, Trophy, Star } from 'lucide-react';
import { CompetitionMode, Student } from '../types';
import { TEAMS } from '../data/gameData';

interface ScoreboardModalProps {
  students: Student[];
  competitionMode: CompetitionMode;
  onClose: () => void;
}

export const ScoreboardModal: React.FC<ScoreboardModalProps> = ({
  students,
  competitionMode,
  onClose,
}) => {
  const [sortBy, setSortBy] = useState<'rank' | 'order'>('rank');

  const sortedStudents = [...students].sort((a, b) => {
    if (sortBy === 'order') return a.id - b.id;
    if (b.score !== a.score) return b.score - a.score;
    if (b.stars !== a.stars) return b.stars - a.stars;
    return a.id - b.id;
  });

  const teamTotals = TEAMS.map((team) => {
    const members = students.filter((s) => s.teamId === team.id);
    const score = members.reduce((sum, s) => sum + s.score, 0);
    const stars = members.reduce((sum, s) => sum + s.stars, 0);
    return { ...team, score, stars };
  }).sort((a, b) => b.score - a.score);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Papan Bintang 24 Siswa"
    >
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-amber-500" />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Papan Bintang Kelas (24 Siswa)</h2>
              <p className="text-xs text-slate-600">Kompetisi sehat antar anak TK B</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setSortBy('rank')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  sortBy === 'rank' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Peringkat Poin
              </button>
              <button
                type="button"
                onClick={() => setSortBy('order')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  sortBy === 'order' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Urutan 1–24
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {competitionMode === 'team' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {teamTotals.map((team, idx) => (
                <div
                  key={team.id}
                  className="p-4 rounded-2xl border"
                  style={{ backgroundColor: team.softBg, borderColor: team.borderColor }}
                >
                  <div className="text-xs font-medium text-slate-600">
                    Peringkat {idx + 1}
                  </div>
                  <p className="font-display font-bold text-base text-slate-900 mt-0.5">{team.name}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-2xl font-extrabold tabular-nums" style={{ color: team.color }}>
                      {team.score}
                    </span>
                    <span className="text-xs text-slate-600">poin · {team.stars} bintang</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {sortedStudents.map((student, index) => {
              const rank = sortBy === 'rank' ? index + 1 : null;
              const team = TEAMS.find((t) => t.id === student.teamId);
              const isTopThree = sortBy === 'rank' && student.score > 0 && index < 3;

              return (
                <div
                  key={student.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                    isTopThree ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center tabular-nums shrink-0 ${
                        isTopThree ? 'bg-amber-500 text-white' : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {rank ? `#${rank}` : student.id}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-slate-900 truncate">{student.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {competitionMode === 'team' && team ? `${team.name} · ` : ''}
                        {student.turnsPlayed > 0 ? `${student.turnsPlayed} kartu` : 'Menunggu giliran'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-display font-extrabold text-base text-slate-900 tabular-nums">
                      {student.score}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 tabular-nums">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      <span>{student.stars}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
