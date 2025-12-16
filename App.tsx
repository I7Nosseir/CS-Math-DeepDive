
import React, { useState, useEffect } from 'react';
import { AppState, StudyTab, UploadedFile, StudyData } from './types';
import * as GeminiService from './services/geminiService';
import FileUpload from './components/FileUpload';
import LectureTab from './components/LectureAnalysis';
import AssignmentWalkthrough from './components/Quiz';
import PracticeTab from './components/AssignmentHelper';
import Flashcards from './components/Flashcards';
import ExtraQuiz from './components/ExtraQuiz';
import Library from './components/Library';
import ChatInterface from './components/ChatInterface';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LIBRARY);
  const [currentTab, setCurrentTab] = useState<StudyTab>(StudyTab.LECTURE);
  const [darkMode, setDarkMode] = useState(false);
  
  const [lectureFile, setLectureFile] = useState<File | null>(null);
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
  const [customClassFile, setCustomClassFile] = useState<File | null>(null);
  const [customClassText, setCustomClassText] = useState<string>('');
  
  const [studyData, setStudyData] = useState<StudyData | null>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const saveToLibrary = (data: StudyData) => {
    try {
      const stored = localStorage.getItem('cs_deep_dive_library');
      const items: StudyData[] = stored ? JSON.parse(stored) : [];
      items.unshift(data);
      localStorage.setItem('cs_deep_dive_library', JSON.stringify(items));
    } catch (e) {
      console.error("Failed to save to library", e);
    }
  };

  const processFiles = async () => {
    if (!lectureFile || !assignmentFile) return;

    setAppState(AppState.ANALYZING);

    const readFile = (file: File): Promise<UploadedFile> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve({
            name: file.name,
            type: file.type,
            data: e.target?.result as string
        });
        reader.readAsDataURL(file);
      });
    };

    try {
      const lFile = await readFile(lectureFile);
      const aFile = await readFile(assignmentFile);
      let cFile: UploadedFile | undefined;
      
      if (customClassFile) {
        cFile = await readFile(customClassFile);
      } else if (customClassText.trim()) {
        const base64Content = btoa(unescape(encodeURIComponent(customClassText)));
        cFile = { name: "Custom Code Snippet", type: "text/plain", data: base64Content };
      }
      
      const data = await GeminiService.generateStudyMaterial(lFile, aFile, cFile);
      setStudyData(data);
      saveToLibrary(data);
      setAppState(AppState.STUDY);
      setCurrentTab(StudyTab.LECTURE);
    } catch (error) {
      console.error(error);
      alert("Something went wrong analyzing the files. Please try again.");
      setAppState(AppState.SETUP);
    }
  };

  const loadFromLibrary = (data: StudyData) => {
    setStudyData(data);
    setAppState(AppState.STUDY);
    setCurrentTab(StudyTab.LECTURE);
  };

  const TabButton = ({ tab, label, icon }: { tab: StudyTab, label: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setCurrentTab(tab)}
      className={`flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition-all whitespace-nowrap ${
        currentTab === tab 
          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg scale-105' 
          : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 font-sans pb-20 transition-colors duration-300">
      
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer" 
            onClick={() => setAppState(AppState.LIBRARY)}
          >
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              &lt;/&gt;
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">CS Deep Dive</span>
          </div>
          
          <div className="flex items-center space-x-4">
             <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors">
                {darkMode ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                )}
             </button>
             {appState !== AppState.LIBRARY && (
               <button 
                 onClick={() => setAppState(AppState.LIBRARY)}
                 className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600"
               >
                 My Library
               </button>
             )}
             {appState === AppState.STUDY && (
              <button 
                onClick={() => { setAppState(AppState.LIBRARY); setStudyData(null); }}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Close Session
              </button>
             )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* LIBRARY PHASE */}
        {appState === AppState.LIBRARY && (
          <Library 
            onLoad={loadFromLibrary}
            onNew={() => {
              setLectureFile(null);
              setAssignmentFile(null);
              setCustomClassFile(null);
              setCustomClassText('');
              setAppState(AppState.SETUP);
            }}
          />
        )}
        
        {/* SETUP PHASE */}
        {appState === AppState.SETUP && (
          <div className="max-w-4xl mx-auto mt-8 animate-slide-up">
            <div className="text-center mb-10">
              <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4">Start New Analysis</h1>
              <p className="text-lg text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
                Upload your lecture, assignment, and optionally a custom class/foundation file.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <FileUpload 
                label="1. Lecture PDF" 
                file={lectureFile}
                onFileSelect={setLectureFile} 
              />
              <FileUpload 
                label="2. Assignment PDF" 
                file={assignmentFile}
                onFileSelect={setAssignmentFile} 
              />
            </div>
            
            <div className="mb-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
               <div className="flex items-center space-x-2 mb-4">
                 <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded">Optional</span>
                 <h3 className="font-semibold text-slate-800 dark:text-white">3. Custom Foundation (Code/Class)</h3>
               </div>
               
               <div className="grid md:grid-cols-2 gap-6 items-center">
                 <FileUpload 
                   label="Upload File" 
                   file={customClassFile}
                   onFileSelect={(f) => { setCustomClassFile(f); setCustomClassText(''); }}
                   accept=".pdf,.java,.txt,.class" 
                 />
                 
                 <div className="h-full relative">
                    <div className="absolute inset-y-0 left-[-1.5rem] hidden md:flex items-center justify-center">
                       <span className="text-xs font-bold text-slate-300 dark:text-slate-600 uppercase -rotate-90">OR</span>
                    </div>
                    <textarea
                        value={customClassText}
                        onChange={(e) => { setCustomClassText(e.target.value); setCustomClassFile(null); }}
                        placeholder="Paste your Java/Code class here..."
                        className="w-full h-48 md:h-full p-4 text-xs font-mono bg-slate-50 dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none resize-none transition-colors text-slate-900 dark:text-slate-200 placeholder-slate-400"
                    />
                 </div>
               </div>
            </div>

            <button
              onClick={processFiles}
              disabled={!lectureFile || !assignmentFile}
              className="w-full py-4 rounded-xl text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-blue-200 dark:shadow-none transition-all transform hover:scale-[1.01]"
            >
              Analyze & Generate Study Plan
            </button>
          </div>
        )}

        {/* ANALYZING PHASE */}
        {appState === AppState.ANALYZING && (
          <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in">
            <div className="relative w-24 h-24 mb-8">
              <div className="absolute inset-0 border-4 border-slate-200 dark:border-slate-800 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Analyzing Materials...</h2>
            <div className="space-y-2 text-center text-slate-500 dark:text-slate-400">
               <p>Summarizing Lecture Concepts...</p>
               <p>Extracting Tricky Code Lines...</p>
               <p>Generating Flashcards & Quiz...</p>
            </div>
          </div>
        )}

        {/* STUDY PHASE */}
        {appState === AppState.STUDY && studyData && (
          <div className="animate-fade-in relative">
            
            {/* Tabs */}
            <div className="flex justify-center mb-10 overflow-x-auto py-4 no-scrollbar">
              <div className="flex space-x-3 bg-slate-100 dark:bg-slate-900 p-2 rounded-full">
                <TabButton 
                  tab={StudyTab.LECTURE} 
                  label="Lecture Notes" 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>} 
                />
                <TabButton 
                  tab={StudyTab.FLASHCARDS} 
                  label="Flashcards" 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>} 
                />
                <TabButton 
                  tab={StudyTab.WALKTHROUGH} 
                  label="Walkthrough" 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>} 
                />
                <TabButton 
                  tab={StudyTab.EXTRA_QUIZ} 
                  label="Extra Quiz" 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} 
                />
                <TabButton 
                  tab={StudyTab.PRACTICE} 
                  label="Practice" 
                  icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>} 
                />
              </div>
            </div>

            {/* Content Area */}
            <div className="mb-20">
              {currentTab === StudyTab.LECTURE && (
                <LectureTab 
                  summary={studyData.lectureSummary} 
                  customClassAnalysis={studyData.customClassAnalysis}
                />
              )}
              {currentTab === StudyTab.FLASHCARDS && (
                <Flashcards cards={studyData.flashcards} />
              )}
              {currentTab === StudyTab.WALKTHROUGH && (
                <AssignmentWalkthrough questions={studyData.questions} />
              )}
              {currentTab === StudyTab.EXTRA_QUIZ && (
                <ExtraQuiz questions={studyData.extraQuiz} />
              )}
              {currentTab === StudyTab.PRACTICE && (
                <PracticeTab 
                  questions={studyData.questions} 
                  lectureSummary={studyData.lectureSummary} 
                />
              )}
            </div>

            <ChatInterface studyData={studyData} />

          </div>
        )}

      </main>
    </div>
  );
};

export default App;
