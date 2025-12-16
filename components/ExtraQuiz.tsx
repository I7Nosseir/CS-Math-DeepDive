
import React, { useState } from 'react';
import { QuizQuestion } from '../types';

interface Props {
  questions: QuizQuestion[];
}

const ExtraQuiz: React.FC<Props> = ({ questions }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<{[key: number]: number}>({});
  const [showResults, setShowResults] = useState(false);

  if (!questions || questions.length === 0) return <div className="text-center p-8 text-slate-500">No extra quiz generated.</div>;

  const handleSelect = (qId: number, optionIdx: number) => {
    if (showResults) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const score = questions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div className="max-w-3xl mx-auto pb-20 animate-fade-in">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Knowledge Check</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Test your understanding beyond the assignment.</p>
      </div>

      <div className="space-y-8">
        {questions.map((q, idx) => {
          const isSelected = selectedAnswers[q.id] !== undefined;
          const userCorrect = selectedAnswers[q.id] === q.correctIndex;
          
          return (
            <div key={q.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-start">
                <span className="text-slate-400 mr-3">{idx + 1}.</span>
                {q.question}
              </h3>

              <div className="space-y-3">
                {q.options.map((opt, optIdx) => {
                  let btnClass = "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300";
                  
                  if (showResults) {
                     if (optIdx === q.correctIndex) btnClass = "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 ring-1 ring-green-500";
                     else if (selectedAnswers[q.id] === optIdx && optIdx !== q.correctIndex) btnClass = "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 ring-1 ring-red-500";
                     else btnClass = "opacity-50 border-slate-200 dark:border-slate-800";
                  } else if (selectedAnswers[q.id] === optIdx) {
                     btnClass = "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500";
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelect(q.id, optIdx)}
                      disabled={showResults}
                      className={`w-full text-left p-4 rounded-lg border transition-all ${btnClass}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {showResults && (
                <div className={`mt-4 p-4 rounded-lg text-sm ${userCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'}`}>
                   <strong>Explanation: </strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex justify-center items-center z-20">
         {!showResults ? (
           <button 
             onClick={() => setShowResults(true)}
             disabled={Object.keys(selectedAnswers).length < questions.length}
             className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
           >
             Submit Answers
           </button>
         ) : (
           <div className="text-center">
             <p className="text-xl font-bold text-slate-800 dark:text-white mb-2">You scored {score} / {questions.length}</p>
             <button onClick={() => { setShowResults(false); setSelectedAnswers({}); }} className="text-blue-600 dark:text-blue-400 hover:underline">Retake Quiz</button>
           </div>
         )}
      </div>
    </div>
  );
};

export default ExtraQuiz;
