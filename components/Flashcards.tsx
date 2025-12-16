
import React, { useState } from 'react';
import { Flashcard } from '../types';

interface Props {
  cards: Flashcard[];
}

const Flashcards: React.FC<Props> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!cards || cards.length === 0) return <div className="text-center p-8 text-slate-500">No flashcards generated.</div>;

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev + 1) % cards.length), 200);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length), 200);
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[500px] animate-fade-in">
      <div className="w-full flex justify-between items-center mb-6 px-4">
        <span className="text-slate-500 dark:text-slate-400 font-mono text-sm">Card {currentIndex + 1} of {cards.length}</span>
        <div className="text-slate-400 text-xs uppercase tracking-widest font-bold">Click to Flip</div>
      </div>

      <div 
        className="relative w-full aspect-[3/2] cursor-pointer perspective-1000 group"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`w-full h-full transition-transform duration-500 transform-style-3d relative rounded-2xl shadow-xl ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front */}
          <div className="absolute inset-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center p-8 backface-hidden">
             <div className="text-xs uppercase text-blue-500 font-bold mb-4 tracking-wider">Concept</div>
             <h3 className="text-3xl font-bold text-slate-900 dark:text-white text-center">{cards[currentIndex].front}</h3>
          </div>

          {/* Back */}
          <div className="absolute inset-0 bg-blue-600 dark:bg-blue-800 text-white rounded-2xl flex flex-col items-center justify-center p-8 rotate-y-180 backface-hidden">
             <div className="text-xs uppercase text-blue-200 font-bold mb-4 tracking-wider">Definition</div>
             <p className="text-xl font-medium text-center leading-relaxed">{cards[currentIndex].back}</p>
          </div>

        </div>
      </div>

      <div className="flex gap-8 mt-10">
        <button onClick={handlePrev} className="p-4 rounded-full bg-white dark:bg-slate-800 shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-200">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
        </button>
        <button onClick={handleNext} className="p-4 rounded-full bg-white dark:bg-slate-800 shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-200">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
        </button>
      </div>
    </div>
  );
};

export default Flashcards;
