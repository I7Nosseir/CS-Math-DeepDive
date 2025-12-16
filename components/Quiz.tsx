
import React, { useState } from 'react';
import SimpleMarkdown from './SimpleMarkdown';
import { AssignmentQuestion } from '../types';

interface WalkthroughProps {
  questions: AssignmentQuestion[];
}

const AssignmentWalkthrough: React.FC<WalkthroughProps> = ({ questions }) => {
  const [openId, setOpenId] = useState<number | null>(questions[0]?.id || null);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in pb-12">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Solution Walkthrough</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Master the assignment by understanding the <span className="text-indigo-600 dark:text-indigo-400 font-bold">Goals</span> and <span className="text-red-500 font-bold">Tricky Lines</span>.
        </p>
      </div>

      <div className="space-y-6">
        {questions.map((q) => {
          const isOpen = openId === q.id;
          return (
            <div 
              key={q.id} 
              className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-300 overflow-hidden ${
                isOpen 
                  ? 'border-indigo-500 ring-1 ring-indigo-500 shadow-xl' 
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
              }`}
            >
              <button
                onClick={() => setOpenId(isOpen ? null : q.id)}
                className="w-full text-left p-6 flex justify-between items-start focus:outline-none bg-white dark:bg-slate-900 z-10 relative"
              >
                <div className="flex-1 pr-4">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                      isOpen ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      Problem {q.id}
                    </span>
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded">
                       Goal: {q.goal}
                    </span>
                  </div>
                  <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 line-clamp-2">{q.questionText}</h3>
                </div>
                <div className={`ml-4 mt-2 transition-transform duration-300 ${isOpen ? 'rotate-180 text-indigo-600' : 'text-slate-400'}`}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  
                  {/* Tricky Line Alert */}
                  {q.trickyLine && (
                    <div className="mx-6 mt-6 bg-red-50 dark:bg-red-900/10 border-l-4 border-red-500 p-4">
                       <h4 className="text-xs font-bold uppercase text-red-600 dark:text-red-400 mb-1">⚠️ The Tricky Part</h4>
                       <code className="text-sm font-mono text-red-700 dark:text-red-300 bg-white dark:bg-black/20 px-1 py-0.5 rounded">{q.trickyLine}</code>
                       <p className="text-sm text-slate-700 dark:text-slate-400 mt-2">{q.trickyExplanation}</p>
                    </div>
                  )}

                  <div className="grid lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 mt-6">
                    
                    {/* Solution Column */}
                    <div className="lg:col-span-2 p-6 bg-slate-900 text-slate-300 overflow-hidden flex flex-col">
                      <h4 className="flex items-center text-xs uppercase tracking-wider text-slate-400 font-bold mb-4">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                        Final Solution
                      </h4>
                      <pre className="font-mono text-xs leading-5 whitespace-pre-wrap flex-1 overflow-x-auto text-emerald-400 selection:bg-emerald-900 selection:text-white p-2 border border-slate-800 rounded-md">
                        {q.solution}
                      </pre>
                    </div>

                    {/* Breakdown Column */}
                    <div className="lg:col-span-3 p-6 bg-white dark:bg-slate-900">
                      <h4 className="flex items-center text-xs uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold mb-6">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                        Step-by-Step Breakdown
                      </h4>
                      
                      <div className="space-y-6">
                        {q.phases.map((phase, pIdx) => (
                          <div key={pIdx} className="bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                             <div className="bg-slate-100 dark:bg-slate-700/50 px-4 py-2 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                                <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">{phase.phaseTitle}</span>
                                <span className="text-xs font-mono text-slate-400">Phase {pIdx + 1}</span>
                             </div>
                             <div className="p-4">
                               <ul className="space-y-3">
                                 {phase.steps.map((step, sIdx) => (
                                   <li key={sIdx} className="flex items-start text-sm text-slate-700 dark:text-slate-300">
                                     <div className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-xs font-bold mr-3 mt-0.5">
                                       {sIdx + 1}
                                     </div>
                                     <div className="leading-relaxed w-full">
                                       <SimpleMarkdown content={step} />
                                     </div>
                                   </li>
                                 ))}
                               </ul>
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AssignmentWalkthrough;
