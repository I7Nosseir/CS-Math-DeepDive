
import React from 'react';
import SimpleMarkdown from './SimpleMarkdown';

interface LectureTabProps {
  summary: string;
  customClassAnalysis?: string;
}

const LectureTab: React.FC<LectureTabProps> = ({ summary, customClassAnalysis }) => {
  
  const handleDownloadPDF = () => {
    const printWindow = window.open('', '', 'height=800,width=800');
    if (!printWindow) return;

    const contentHtml = document.getElementById('lecture-content-container')?.innerHTML || '';

    printWindow.document.write('<html><head><title>Lecture Notes</title>');
    printWindow.document.write(`
      <style>
        body { font-family: sans-serif; padding: 40px; color: #333; }
        h1 { border-bottom: 2px solid #333; margin-bottom: 20px; }
        h2 { color: #2563eb; margin-top: 30px; }
        pre { background: #eee; padding: 15px; border-radius: 8px; overflow-x: auto; }
      </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h1>Lecture Analysis & Notes</h1>');
    printWindow.document.write(contentHtml);
    printWindow.document.write('<script>window.onload = function() { window.print(); window.close(); }</script>');
    printWindow.document.write('</body></html>');
    printWindow.document.close();
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-8">
      
      <div className="flex justify-end">
        <button 
          onClick={handleDownloadPDF}
          className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-lg shadow-sm transition-all"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          Download PDF
        </button>
      </div>

      <div id="lecture-content-container" className="space-y-8">
        {customClassAnalysis && (
          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl p-6 shadow-sm">
             <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                </span>
                <h2 className="text-xl font-bold text-amber-900 dark:text-amber-100">How To Build This Class</h2>
             </div>
             <div className="markdown-body">
               <SimpleMarkdown content={customClassAnalysis} />
             </div>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
             <span className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
             </span>
             <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Simplified Lecture Notes</h2>
          </div>
          <div className="markdown-body">
            <SimpleMarkdown content={summary} />
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default LectureTab;
