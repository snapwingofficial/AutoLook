
import React from 'react';
import { LookupResult } from '../types';

interface ResultDisplayProps {
  result: LookupResult;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const parseMarkdownInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, j) => {
      const isBold = part.startsWith('**') && part.endsWith('**');
      if (isBold) {
        const inner = part.slice(2, -2);
        return (
          <strong key={j} className="text-blue-400 font-bold bg-blue-500/10 px-1 rounded mx-0.5">
            {inner}
          </strong>
        );
      }
      
      if (part.toLowerCase().includes('alt:') || part.toLowerCase().includes('alternative:')) {
        const subParts = part.split(/(Alt:|Alternative:)/i);
        return subParts.map((sp, k) => (
          /Alt:|Alternative:/i.test(sp) 
            ? <span key={`${j}-${k}`} className="text-orange-400 font-bold uppercase text-[10px] ml-1">{sp}</span> 
            : sp
        ));
      }
      return part;
    });
  };

  const renderTable = (rows: string[][], key: number) => {
    if (rows.length === 0) return null;
    const headers = rows[0];
    const dataRows = rows.slice(1).filter(row => !row.every(cell => cell.trim().match(/^[|:\s-]+$/)));

    return (
      <div key={key} className="my-4 overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-900/80">
              {headers.map((header, i) => (
                <th key={i} className="p-3 border-b border-slate-700 font-bold text-slate-400 uppercase tracking-wider">
                  {parseMarkdownInline(header.trim())}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {dataRows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-700/30 transition-colors">
                {row.map((cell, j) => (
                  <td key={j} className="p-3 text-slate-200">
                    {parseMarkdownInline(cell.trim())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const formatContent = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let currentTable: string[][] = [];

    lines.forEach((line, i) => {
      const trimmed = line.trim();
      const isTableLine = trimmed.startsWith('|') && trimmed.endsWith('|');

      if (isTableLine) {
        const cells = trimmed.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
        currentTable.push(cells);
      } else {
        if (currentTable.length > 0) {
          elements.push(renderTable(currentTable, i - 1));
          currentTable = [];
        }
        
        if (trimmed) {
          const isBullet = trimmed.startsWith('-') || trimmed.startsWith('*');
          const content = isBullet ? trimmed.substring(1).trim() : trimmed;
          
          elements.push(
            <div key={i} className={`flex items-start gap-2 mb-1.5 ${isBullet ? 'pl-2' : ''}`}>
              {isBullet && <span className="text-blue-500 mt-1 flex-shrink-0">•</span>}
              <div className="text-slate-200 text-sm leading-relaxed tracking-wide flex-1">
                {parseMarkdownInline(content)}
              </div>
            </div>
          );
        } else {
          elements.push(<div key={i} className="h-2" />);
        }
      }
    });

    if (currentTable.length > 0) {
      elements.push(renderTable(currentTable, lines.length));
    }

    return elements;
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-2xl animate-fade-in">
      <div className="bg-slate-900/80 px-5 py-3 flex justify-between items-center border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
            <h3 className="text-white font-bold text-sm tracking-tight">
              {result.vehicle.year} {result.vehicle.make} {result.vehicle.model}
            </h3>
          </div>
          <div className="flex gap-2">
            <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 text-[10px] font-black rounded uppercase border border-blue-500/20">
              {result.category}
            </span>
            {result.subCategory && result.subCategory !== 'All' && (
              <span className="px-2 py-0.5 bg-slate-700 text-slate-300 text-[10px] font-bold rounded uppercase border border-slate-600">
                {result.subCategory}
              </span>
            )}
          </div>
        </div>
        <span className="text-slate-500 text-[10px] font-mono">
          {new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      
      <div className="p-5 bg-slate-800/50">
        <div className="space-y-0.5">
          {formatContent(result.text)}
        </div>
      </div>

      {result.sources.length > 0 && (
        <div className="bg-slate-900/30 p-3 border-t border-slate-700/50 flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Grounded Data</span>
          <div className="flex gap-2">
            {result.sources.slice(0, 3).map((source, idx) => (
              source.web && (
                <a 
                  key={idx}
                  href={source.web.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-blue-400 px-2 py-0.5 rounded border border-slate-700 transition-colors flex items-center gap-1"
                  title={source.web.title}
                >
                  Ref {idx + 1}
                </a>
              )
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;
