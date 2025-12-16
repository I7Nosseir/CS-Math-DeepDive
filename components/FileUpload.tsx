import React, { useRef } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  label: string;
  file: File | null;
  accept?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, label, file, accept = "application/pdf" }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all h-48 ${
        file 
        ? 'border-emerald-400 bg-emerald-50' 
        : 'border-slate-300 hover:border-blue-500 hover:bg-blue-50'
      }`}
      onClick={() => inputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={inputRef} 
        onChange={handleChange} 
        accept={accept} 
        className="hidden" 
      />
      
      {file ? (
        <div className="animate-fade-in">
          <div className="bg-emerald-100 p-3 rounded-full inline-block mb-3">
            <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <p className="font-semibold text-emerald-800 text-sm break-all max-w-[200px]">{file.name}</p>
        </div>
      ) : (
        <div>
          <div className="bg-slate-100 p-3 rounded-full inline-block mb-3">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <h3 className="text-base font-semibold text-slate-700">{label}</h3>
        <p className="text-xs text-slate-400 mt-1">PDF Only</p>
      </div>
      )}
    </div>
  );
};

export default FileUpload;