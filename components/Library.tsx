import React, { useEffect, useState } from 'react';
import { StudyData } from '../types';

interface LibraryProps {
  onLoad: (data: StudyData) => void;
  onNew: () => void;
}

const Library: React.FC<LibraryProps> = ({ onLoad, onNew }) => {
  const [items, setItems] = useState<StudyData[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('cs_deep_dive_library');
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load library", e);
    }
  }, []);

  const deleteItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newItems = items.filter(i => i.id !== id);
    setItems(newItems);
    localStorage.setItem('cs_deep_dive_library', JSON.stringify(newItems));
  };

  return (
    <div className="max-w-6xl mx-auto mt-12 animate-fade-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">My Library</h1>
          <p className="text-slate-500">Resume your past study sessions</p>
        </div>
        <button
          onClick={onNew}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all transform hover:scale-105 flex items-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          New Analysis
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
          <div className="inline-block p-4 bg-slate-50 rounded-full mb-4">
            <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          </div>
          <h3 className="text-lg font-medium text-slate-900">Your library is empty</h3>
          <p className="text-slate-500 mt-1">Start a new analysis to save your study materials.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div 
              key={item.id}
              onClick={() => onLoad(item)}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group relative"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                  {item.title.substring(0, 2).toUpperCase()}
                </div>
                <button 
                  onClick={(e) => deleteItem(e, item.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors p-1"
                  title="Delete"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </div>
              
              <h3 className="font-bold text-slate-800 mb-2 line-clamp-1">{item.title}</h3>
              <p className="text-sm text-slate-500 mb-4">
                {new Date(item.date).toLocaleDateString()}
              </p>
              
              <div className="flex gap-2">
                {item.customClassAnalysis && (
                  <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-md">
                    Custom Class
                  </span>
                )}
                <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-md">
                  {item.questions.length} Questions
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;