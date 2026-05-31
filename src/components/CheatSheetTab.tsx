import { useState } from 'react';
import { theoryModules } from '../data/theoryData';
import VisualCalculators from './VisualCalculators';
import { ChevronDown, ChevronUp, BookOpen, Database, Compass, Key, Layers, GraduationCap } from 'lucide-react';

export default function CheatSheetTab() {
  const [openModuleId, setOpenModuleId] = useState<number | null>(1);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Database': return <Database className="w-5 h-5 text-indigo-400" />;
      case 'Compass': return <Compass className="w-5 h-5 text-emerald-400" />;
      case 'Key': return <Key className="w-5 h-5 text-amber-400" />;
      case 'Layers': return <Layers className="w-5 h-5 text-purple-400" />;
      default: return <BookOpen className="w-5 h-5 text-slate-400" />;
    }
  };

  const toggleModule = (id: number) => {
    setOpenModuleId(openModuleId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-2">
        <GraduationCap className="w-8 h-8 text-indigo-400" />
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
            🧠 Bảng Vàng Lý Thuyết (Cheat Sheet)
          </h2>
          <p className="text-slate-400 text-sm">Tóm tắt kiến thức cốt lõi và các công thức toán học chuyên ngành giúp bạn đạt điểm A++</p>
        </div>
      </div>

      <div className="space-y-4">
        {theoryModules.map((mod) => {
          const isOpen = openModuleId === mod.id;
          return (
            <div 
              key={mod.id} 
              className={`glass-panel rounded-xl overflow-hidden border transition-all duration-300 ${
                isOpen ? 'border-indigo-500/40 ring-1 ring-indigo-500/10' : 'border-slate-800 hover:border-slate-700/80'
              }`}
            >
              {/* Module Header */}
              <button
                onClick={() => toggleModule(mod.id)}
                className="w-full px-6 py-4 flex items-center justify-between text-left bg-slate-900/40 hover:bg-slate-900/60 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800">
                    {getIcon(mod.icon)}
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400/80">Module {mod.id}</div>
                    <h3 className="text-lg font-bold text-slate-100 leading-snug">{mod.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-1">{mod.subtitle}</p>
                  </div>
                </div>
                <div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Module Content */}
              {isOpen && (
                <div className="px-6 pb-6 pt-4 border-t border-slate-800/50 bg-slate-950/20 divide-y divide-slate-800/40">
                  {mod.sections.map((sect, sIdx) => (
                    <div key={sIdx} className="py-4 first:pt-0 last:pb-0">
                      <h4 className="text-base font-bold text-slate-200 mb-3 flex items-center space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        <span>{sect.title}</span>
                      </h4>
                      
                      <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap pl-3.5 space-y-2">
                        {sect.content.split('\n').map((line, lIdx) => {
                          // Simple bullet parsing for markdown-like look
                          if (line.trim().startsWith('*')) {
                            return (
                              <div key={lIdx} className="flex items-start space-x-2 pl-2">
                                <span className="text-indigo-400 mt-1">•</span>
                                <span>{line.replace('*', '').trim()}</span>
                              </div>
                            );
                          }
                          return <p key={lIdx}>{line}</p>;
                        })}
                      </div>

                      {sect.examples && sect.examples.map((ex, exIdx) => (
                        <div key={exIdx} className="mt-3 ml-3.5 p-4 bg-slate-900/60 rounded-lg border border-slate-800/60">
                          <div className="text-xs font-bold text-indigo-400 mb-1">Ví dụ trực quan: {ex.title}</div>
                          <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">{ex.description}</p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Visual Calculators Laboratory */}
      <VisualCalculators />
    </div>
  );
}
