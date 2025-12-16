
import React, { useState } from 'react';
import SimpleMarkdown from './SimpleMarkdown';
import { AssignmentQuestion, PracticeFeedback } from '../types';
import * as GeminiService from '../services/geminiService';

interface PracticeTabProps {
  questions: AssignmentQuestion[];
  lectureSummary: string;
}

const PracticeTab: React.FC<PracticeTabProps> = ({ questions, lectureSummary }) => {
  const [selectedQId, setSelectedQId] = useState<number>(questions[0]?.id || 0);
  const [studentInput, setStudentInput] = useState('');
  const [feedback, setFeedback] = useState<PracticeFeedback | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const selectedQuestion = questions.find(q => q.id === selectedQId);

  const handleCheck = async () => {
    if (!selectedQuestion || !studentInput.trim()) return;
    
    setIsChecking(true);
    setFeedback(null);
    try {
      const result = await GeminiService.checkStudentAnswer(selectedQuestion, studentInput, lectureSummary);
      setFeedback(result);
    } catch (e) {
      alert("Error checking answer");
    } finally {
      setIsChecking(false);
    }
  };

  if (!selectedQuestion) return <div>No questions loaded.</div>;

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-8rem)] flex gap-6 animate-fade-in">
      
      <div className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-y-auto hidden md:block">
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-700 dark:text-slate-300">
          Select Problem
        </div>
        <div className="p-2 space-y-1">
          {questions.map(q => (
            <button
              key={q.id}
              onClick={() => { setSelectedQId(q.id); setFeedback(null); setStudentInput(''); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedQId === q.id 
                  ? 'bg-blue-600 text-white' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Question {q.id}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-2">Question {selectedQuestion.id}</h3>
          <p className="text-slate-600 dark:text-slate-400">{selectedQuestion.questionText}</p>
        </div>

        <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800 overflow-hidden">
          
          <div className="flex-1 flex flex-col p-4 bg-white dark:bg-slate-900">
            <textarea
              value={studentInput}
              onChange={(e) => setStudentInput(e.target.value)}
              placeholder="// Write your solution here (code or math)..."
              className="flex-1 w-full p-4 font-mono text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600"
            />
            <div className="mt-4 flex justify-end">
              <button
                onClick={handleCheck}
                disabled={isChecking || !studentInput.trim()}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center"
              >
                {isChecking && <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>}
                Submit for Review
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
            {!feedback ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <p>Submit your answer to see AI analysis.</p>
              </div>
            ) : (
              <div className="space-y-6 animate-slide-up">
                <div className={`p-4 rounded-lg border flex items-center ${
                  feedback.isCorrect 
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-300' 
                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
                }`}>
                  <span className="font-bold text-lg mr-2">{feedback.isCorrect ? "Correct!" : "Needs Improvement"}</span>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-2">Feedback & Analysis</h4>
                  <div className="markdown-body text-sm dark:text-slate-300">
                    <SimpleMarkdown content={feedback.critique} />
                  </div>
                </div>

                {!feedback.isCorrect && (
                   <div className="bg-slate-900 dark:bg-black rounded-lg p-4 overflow-x-auto border border-slate-700">
                      <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Correct Approach</h4>
                      <pre className="text-emerald-400 font-mono text-xs whitespace-pre-wrap">{feedback.improvedSolution}</pre>
                   </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default PracticeTab;
