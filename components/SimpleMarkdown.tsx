
import React from 'react';

interface Props {
  content: string;
}

const SimpleMarkdown: React.FC<Props> = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  
  let currentList: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBlockContent = "";

  const parseInline = (text: string, keyPrefix: string): React.ReactNode[] => {
    const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
    return text.split(regex).filter(Boolean).map((part, index) => {
      const key = `${keyPrefix}-${index}`;
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={key} className="bg-slate-100 dark:bg-slate-800 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded text-sm font-mono border border-slate-200 dark:border-slate-700">{part.slice(1, -1)}</code>;
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={key} className="font-bold text-slate-900 dark:text-slate-100">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={key} className="italic text-slate-800 dark:text-slate-200">{part.slice(1, -1)}</em>;
      }
      return <span key={key} className="dark:text-slate-300">{part}</span>;
    });
  };

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="list-disc list-outside ml-6 space-y-2 text-slate-700 dark:text-slate-300 mb-4">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        inCodeBlock = false;
        flushList();
        elements.push(
          <pre key={`code-${idx}`} className="bg-slate-900 dark:bg-black text-slate-100 p-4 rounded-lg overflow-x-auto text-sm font-mono my-4 shadow-sm leading-relaxed border border-slate-800">
            <code>{codeBlockContent.trim()}</code>
          </pre>
        );
        codeBlockContent = "";
      } else {
        flushList();
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBlockContent += line + "\n";
      return;
    }

    if (!trimmed) {
      flushList();
      return;
    }

    if (trimmed.startsWith('#')) {
      flushList();
      const level = trimmed.match(/^#+/)?.[0].length || 1;
      const text = trimmed.replace(/^#+\s*/, '');
      
      const className = level === 1 
        ? "text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2" 
        : level === 2 
          ? "text-xl font-bold text-slate-800 dark:text-slate-100 mt-6 mb-3" 
          : "text-lg font-bold text-slate-700 dark:text-slate-200 mt-4 mb-2";

      const Tag = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3';
      
      elements.push(
        <Tag key={`h-${idx}`} className={className}>
          {parseInline(text, `h-${idx}`)}
        </Tag>
      );
      return;
    }

    if (trimmed.match(/^(\*|-)\s/)) {
      const text = trimmed.replace(/^(\*|-)\s*/, '');
      currentList.push(
        <li key={`li-${idx}`}>
          {parseInline(text, `li-${idx}`)}
        </li>
      );
      return;
    }

    if (trimmed.startsWith('>')) {
      flushList();
      const text = trimmed.replace(/^>\s*/, '');
      elements.push(
        <blockquote key={`bq-${idx}`} className="border-l-4 border-blue-500 pl-4 italic text-slate-600 dark:text-slate-400 my-4 bg-blue-50 dark:bg-blue-900/20 py-3 pr-2 rounded-r">
          {parseInline(text, `bq-${idx}`)}
        </blockquote>
      );
      return;
    }

    flushList();
    elements.push(
      <p key={`p-${idx}`} className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
        {parseInline(trimmed, `p-${idx}`)}
      </p>
    );
  });

  flushList();

  return <div className="space-y-1">{elements}</div>;
};

export default SimpleMarkdown;
