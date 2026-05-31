import { useState } from 'react';
import CheatSheetTab from './components/CheatSheetTab';
import PracticeTab from './components/PracticeTab';
import ExamSimulatorTab from './components/ExamSimulatorTab';
import { BookOpen, Flame, Compass, GraduationCap, Trophy } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'theory' | 'practice' | 'exam'>('theory');

  return (
    <div className="min-h-screen bg-[#070b13] flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Bar */}
      <header className="glass-panel sticky top-0 z-50 border-b border-slate-800/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo / Brand */}
          <div className="flex items-center space-x-3.5 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-900/30 group-hover:scale-105 transition-transform duration-200">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-100 tracking-wide flex items-center space-x-2">
                <span>VNU-UET CSDL</span>
                <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded font-black tracking-widest uppercase">
                  A++
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                Học phần: INT2208 • Giáo trình Giáo sư VNU-UET
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-900 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('theory')}
              className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center space-x-2 btn-interactive ${
                activeTab === 'theory'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>🧠 Bảng Vàng Lý Thuyết</span>
            </button>
            <button
              onClick={() => setActiveTab('practice')}
              className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center space-x-2 btn-interactive ${
                activeTab === 'practice'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>🎯 Luyện Chuyên Đề</span>
            </button>
            <button
              onClick={() => setActiveTab('exam')}
              className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center space-x-2 btn-interactive ${
                activeTab === 'exam'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>⚔️ Đấu Trường Đề Thi</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'theory' && <CheatSheetTab />}
        {activeTab === 'practice' && <PracticeTab />}
        {activeTab === 'exam' && <ExamSimulatorTab />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-6 px-6 text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 VNU-UET Database Academy. Lập trình bởi Khoa học Máy tính K69.</p>
          <div className="flex items-center space-x-3.5">
            <span className="flex items-center space-x-1">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>Cam kết đạt điểm A++ tuyệt đối</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
