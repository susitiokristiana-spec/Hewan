import { useEffect, useState } from 'react';
import {
  AnimalCard,
  CategoryId,
  CompetitionMode,
  GameState,
  PlacedAnimal,
  Student,
} from './types';
import {
  createInitialStudents,
  getShuffledDeck,
} from './data/gameData';
import { soundEngine } from './utils/soundEngine';
import { TitleSetupView } from './components/TitleSetupView';
import { GameplayBoard } from './components/GameplayBoard';
import { VictoryPodiumView } from './components/VictoryPodiumView';
import { ScoreboardModal } from './components/ScoreboardModal';

function createEmptyPlaced(): Record<CategoryId, PlacedAnimal[]> {
  return {
    peternakan: [],
    peliharaan: [],
    serangga: [],
    buas: [],
    laut: [],
  };
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [competitionMode, setCompetitionMode] = useState<CompetitionMode>('individual');
  const [students, setStudents] = useState<Student[]>(() => createInitialStudents());
  const [activeStudentIndex, setActiveStudentIndex] = useState(0);

  const [deck, setDeck] = useState<AnimalCard[]>(() => getShuffledDeck());
  const [cardIndex, setCardIndex] = useState(0);
  const [placedByCategory, setPlacedByCategory] = useState<Record<CategoryId, PlacedAnimal[]>>(
    createEmptyPlaced
  );

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showScoreboard, setShowScoreboard] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      soundEngine.stopSpeech();
    };
  }, []);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playButton();
      return next;
    });
  };

  const handleResetScores = () => {
    setStudents((prev) =>
      prev.map((student) => ({
        ...student,
        score: 0,
        stars: 0,
        turnsPlayed: 0,
        firstTryCount: 0,
      }))
    );
    setActiveStudentIndex(0);
  };

  const handleStartGame = () => {
    soundEngine.playButton();
    setDeck(getShuffledDeck());
    setCardIndex(0);
    setPlacedByCategory(createEmptyPlaced());
    handleResetScores();
    setGameState('PLAYING');
  };

  const handleScoreAwarded = (
    studentIdx: number,
    points: number,
    stars: number,
    isFirstTry: boolean
  ) => {
    setStudents((prev) =>
      prev.map((student, idx) =>
        idx === studentIdx
          ? {
              ...student,
              score: student.score + points,
              stars: student.stars + stars,
              turnsPlayed: student.turnsPlayed + 1,
              firstTryCount: student.firstTryCount + (isFirstTry ? 1 : 0),
            }
          : student
      )
    );
  };

  const handlePlaceCard = (
    categoryId: CategoryId,
    animal: AnimalCard,
    studentName: string,
    pointsEarned: number
  ) => {
    setPlacedByCategory((prev) => ({
      ...prev,
      [categoryId]: [...prev[categoryId], { animal, studentName, pointsEarned }],
    }));
  };

  const handleNextTurn = () => {
    soundEngine.stopSpeech();
    if (cardIndex + 1 >= deck.length) {
      setGameState('GAME_OVER');
      return;
    }

    setCardIndex((prev) => prev + 1);
    setActiveStudentIndex((prev) => (prev + 1) % students.length);
  };

  const handleSkipCard = () => {
    soundEngine.stopSpeech();
    if (cardIndex + 1 >= deck.length) {
      setGameState('GAME_OVER');
      return;
    }
    setDeck((prev) => {
      const copy = [...prev];
      const [skipped] = copy.splice(cardIndex, 1);
      copy.push(skipped);
      return copy;
    });
  };

  const handleExitToMenu = () => {
    soundEngine.stopSpeech();
    soundEngine.playButton();
    setGameState('TITLE_MENU');
  };

  return (
    <>
      {gameState === 'TITLE_MENU' && (
        <TitleSetupView
          competitionMode={competitionMode}
          onSelectMode={(m) => {
            soundEngine.playButton();
            setCompetitionMode(m);
          }}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onStartGame={handleStartGame}
        />
      )}

      {gameState === 'PLAYING' && (
        <GameplayBoard
          competitionMode={competitionMode}
          students={students}
          activeStudentIndex={activeStudentIndex}
          deck={deck}
          cardIndex={cardIndex}
          placedByCategory={placedByCategory}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onSelectStudent={setActiveStudentIndex}
          onScoreAwarded={handleScoreAwarded}
          onPlaceCard={handlePlaceCard}
          onNextTurn={handleNextTurn}
          onSkipCard={handleSkipCard}
          onOpenScoreboard={() => {
            soundEngine.playButton();
            setShowScoreboard(true);
          }}
          onExitToMenu={handleExitToMenu}
        />
      )}

      {gameState === 'GAME_OVER' && (
        <VictoryPodiumView
          students={students}
          competitionMode={competitionMode}
          placedByCategory={placedByCategory}
          onPlayAgain={handleStartGame}
          onBackToMenu={handleExitToMenu}
        />
      )}

      {showScoreboard && (
        <ScoreboardModal
          students={students}
          competitionMode={competitionMode}
          onClose={() => setShowScoreboard(false)}
        />
      )}
    </>
  );
}
