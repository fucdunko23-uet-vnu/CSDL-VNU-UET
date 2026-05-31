import { useState, useEffect } from 'react';
import { getPracticeQuestions, type Question } from '../data/questionGenerator';
import { Check, X, Award, ChevronRight, CheckSquare } from 'lucide-react';

export default function PracticeTab() {
  const [selectedModule, setSelectedModule] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  
  // Track status of all questions
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: number[] }>({});
  const [answeredStatuses, setAnsweredStatuses] = useState<{ [key: number]: 'correct' | 'incorrect' | 'unanswered' }>({});
  const [pointsHistory, setPointsHistory] = useState<{ [key: number]: number }>({});

  useEffect(() => {
    if (selectedModule !== null) {
      const q = getPracticeQuestions(selectedModule);
      setQuestions(q);
      setCurrentIdx(0);
      setSelectedAnswers([]);
      setIsAnswered(false);
      setUserAnswers({});
      setAnsweredStatuses({});
      setPointsHistory({});
    }
  }, [selectedModule]);

  if (selectedModule === null) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent mb-2">
            🎯 Luyện Tập Theo Chuyên Đề (Module-wise Practice)
          </h2>
          <p className="text-slate-400 text-sm">Rèn luyện sâu từng phần kiến thức, hiển thị kết quả và lời giải toán học tức thì.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 1, title: 'Module 1: Mô hình ER & Ánh xạ', desc: 'Ánh xạ thực thể yếu, mối quan hệ đệ quy, thuộc tính đa trị, cấu trúc kế thừa EER.', color: 'from-indigo-600/30 to-indigo-900/20 border-indigo-500/30' },
            { id: 2, title: 'Module 2: Đại số Quan hệ', desc: 'Phép chia quan hệ (÷), tương đương tối ưu hóa, đẩy phép chọn/chiếu xuống dưới.', color: 'from-emerald-600/30 to-emerald-900/20 border-emerald-500/30' },
            { id: 3, title: 'Module 3: Phụ thuộc hàm & Khóa', desc: 'Bao đóng X⁺, tìm phủ tối thiểu, tìm toàn bộ khóa dự tuyển không sót.', color: 'from-amber-600/30 to-amber-900/20 border-amber-500/30' },
            { id: 4, title: 'Module 4: Dạng chuẩn & Phân rã', desc: '3NF vs BCNF, kiểm tra Lossless Join bằng ma trận Chase, bảo toàn phụ thuộc hàm.', color: 'from-purple-600/30 to-purple-900/20 border-purple-500/30' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedModule(m.id)}
              className={`p-6 rounded-xl border bg-gradient-to-br ${m.color} text-left hover:scale-[1.01] hover:brightness-110 active:scale-[0.99] transition-all duration-200 shadow-lg`}
            >
              <h3 className="text-lg font-bold text-slate-100 mb-2">{m.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">{m.desc}</p>
              <span className="inline-flex items-center text-xs font-semibold text-indigo-400">
                Bắt đầu ôn tập (20 câu)
                <ChevronRight className="w-4 h-4 ml-1" />
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  if (!currentQuestion) return null;

  // Handle option selection
  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;

    if (currentQuestion.type === 'single' || currentQuestion.type === 'boolean_penalty') {
      setSelectedAnswers([idx]);
    } else {
      // Checkbox multi choice
      if (selectedAnswers.includes(idx)) {
        setSelectedAnswers(selectedAnswers.filter(i => i !== idx));
      } else {
        setSelectedAnswers([...selectedAnswers, idx]);
      }
    }
  };

  // Grade current answer
  const handleSubmitAnswer = () => {
    if (selectedAnswers.length === 0) return;

    // Check correctness
    let isCorrect = false;
    let earnedPoints = 0;

    if (currentQuestion.type === 'single' || currentQuestion.type === 'boolean_penalty') {
      const isAnsCorrect = currentQuestion.correctAnswers[0] === selectedAnswers[0];
      isCorrect = isAnsCorrect;
      
      if (currentQuestion.type === 'boolean_penalty') {
        earnedPoints = isAnsCorrect ? 2 : -1;
      } else {
        earnedPoints = isAnsCorrect ? 1 : 0;
      }
    } else {
      // Multi choice: requires exactly matching all correct answers, no extra, no missing
      const isMatch = selectedAnswers.length === currentQuestion.correctAnswers.length &&
                      selectedAnswers.every(val => currentQuestion.correctAnswers.includes(val));
      isCorrect = isMatch;
      earnedPoints = isCorrect ? 2 : 0;
    }

    setUserAnswers(prev => ({ ...prev, [currentIdx]: selectedAnswers }));
    setAnsweredStatuses(prev => ({ ...prev, [currentIdx]: isCorrect ? 'correct' : 'incorrect' }));
    setPointsHistory(prev => ({ ...prev, [currentIdx]: earnedPoints }));
    setIsAnswered(true);
  };

  // Move to next or jump
  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      // Load previous answers if already answered, otherwise clear
      const prevAns = userAnswers[nextIdx] || [];
      setSelectedAnswers(prevAns);
      setIsAnswered(!!answeredStatuses[nextIdx] && answeredStatuses[nextIdx] !== 'unanswered');
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      const prevIdx = currentIdx - 1;
      setCurrentIdx(prevIdx);
      setSelectedAnswers(userAnswers[prevIdx] || []);
      setIsAnswered(!!answeredStatuses[prevIdx] && answeredStatuses[prevIdx] !== 'unanswered');
    }
  };

  const jumpToQuestion = (idx: number) => {
    setCurrentIdx(idx);
    setSelectedAnswers(userAnswers[idx] || []);
    setIsAnswered(!!answeredStatuses[idx] && answeredStatuses[idx] !== 'unanswered');
  };

  // Scoring summaries
  const totalCorrect = Object.values(answeredStatuses).filter(s => s === 'correct').length;
  const totalWrong = Object.values(answeredStatuses).filter(s => s === 'incorrect').length;
  const totalAnswered = totalCorrect + totalWrong;
  const netPoints = Object.values(pointsHistory).reduce((sum, p) => sum + p, 0);

  return (
    <div className="space-y-6">
      {/* Header and Quit buttons */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Luyện tập Chuyên đề</span>
          <h2 className="text-xl font-bold text-slate-100">
            Module {selectedModule}: {selectedModule === 1 ? 'Mô hình ER & Ánh xạ' : selectedModule === 2 ? 'Đại số Quan hệ' : selectedModule === 3 ? 'Phụ thuộc hàm & Khóa' : 'Dạng chuẩn & Phân rã'}
          </h2>
        </div>
        <button
          onClick={() => setSelectedModule(null)}
          className="text-xs font-bold bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-2 px-4 rounded-lg transition-all"
        >
          Quay lại danh mục
        </button>
      </div>

      {/* Progress tracker & Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3 bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-center">
          <div className="flex justify-between text-xs font-bold text-slate-400 mb-2">
            <span>Tiến trình hoàn thành: {totalAnswered} / {questions.length} câu</span>
            <span>Tỉ lệ đúng: {totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${(totalAnswered / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-bold uppercase">Tổng điểm tích lũy</div>
            <div className="text-2xl font-bold text-indigo-400">{netPoints} điểm</div>
          </div>
          <Award className="w-8 h-8 text-indigo-400 opacity-80" />
        </div>
      </div>

      {/* Main layout: Question card & navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Navigation Grid (Sidebar) */}
        <div className="glass-panel border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Danh sách 20 câu hỏi</div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((_, idx) => {
              const status = answeredStatuses[idx];
              let btnClass = 'bg-slate-900 text-slate-400 border-slate-800';
              if (idx === currentIdx) {
                btnClass = 'bg-indigo-600 text-white border-indigo-500 shadow-md scale-105';
              } else if (status === 'correct') {
                btnClass = 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30';
              } else if (status === 'incorrect') {
                btnClass = 'bg-rose-950/60 text-rose-400 border-rose-500/30';
              }

              return (
                <button
                  key={idx}
                  onClick={() => jumpToQuestion(idx)}
                  className={`w-full aspect-square border rounded-lg text-xs font-bold flex items-center justify-center transition-all ${btnClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-800/60 pt-4 space-y-2 text-[11px] text-slate-400 font-semibold">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-slate-900 border border-slate-800 inline-block"></span>
              <span>Chưa trả lời</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-emerald-950/60 border border-emerald-500/30 inline-block"></span>
              <span>Trả lời Đúng (+1 hoặc +2)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-rose-950/60 border border-rose-500/30 inline-block"></span>
              <span>Trả lời Sai (Đúng/Sai phạt -1)</span>
            </div>
          </div>
        </div>

        {/* Question Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel border border-slate-800 rounded-2xl p-6 space-y-6">
            {/* Question Info Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center space-x-2">
                <span className={`px-2.5 py-0.5 rounded text-xs font-bold border uppercase ${
                  currentQuestion.difficulty === 'easy' ? 'bg-slate-800 text-slate-400 border-slate-700' :
                  currentQuestion.difficulty === 'medium' ? 'bg-blue-950/40 text-blue-400 border-blue-500/20' :
                  currentQuestion.difficulty === 'hard' ? 'bg-amber-950/40 text-amber-400 border-amber-500/20' :
                  'bg-rose-950/40 text-rose-400 border-rose-500/20'
                }`}>
                  {currentQuestion.difficulty}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  {currentQuestion.type === 'single' ? 'Trắc nghiệm 1 đáp án' : 
                   currentQuestion.type === 'multi' ? 'Trắc nghiệm nhiều đáp án (Không tính điểm thành phần)' : 
                   'Đúng / Sai có trừ điểm (+2đ / -1đ)'}
                </span>
              </div>
              <div className="text-sm font-mono text-slate-400">Câu {currentIdx + 1} / 20</div>
            </div>

            {/* Question Text */}
            <div className="text-slate-100 text-base font-medium leading-relaxed">
              {currentQuestion.questionText}
            </div>

            {/* Answer Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option, oIdx) => {
                const isSelected = selectedAnswers.includes(oIdx);
                const isCorrectAns = currentQuestion.correctAnswers.includes(oIdx);
                
                let optionStyle = 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900';
                
                if (isAnswered) {
                  if (isCorrectAns) {
                    optionStyle = 'bg-emerald-950/40 border-emerald-500 text-emerald-300';
                  } else if (isSelected && !isCorrectAns) {
                    optionStyle = 'bg-rose-950/40 border-rose-500 text-rose-300';
                  } else {
                    optionStyle = 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-60';
                  }
                } else if (isSelected) {
                  optionStyle = 'bg-indigo-950/40 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500/30';
                }

                return (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectOption(oIdx)}
                    disabled={isAnswered}
                    className={`w-full text-left p-4 rounded-xl border flex items-center space-x-3 transition-all duration-200 ${optionStyle}`}
                  >
                    {/* Selector Circle / Box */}
                    <div className="flex-shrink-0">
                      {currentQuestion.type === 'multi' ? (
                        <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700'
                        }`}>
                          {isSelected && <CheckSquare className="w-3.5 h-3.5" />}
                        </div>
                      ) : (
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700'
                        }`}>
                          {isSelected && <div className="w-2 h-2 rounded-full bg-white"></div>}
                        </div>
                      )}
                    </div>
                    {/* Option Text */}
                    <span className="text-sm leading-relaxed whitespace-pre-wrap">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Actions (Submit / Nav) */}
            <div className="flex justify-between border-t border-slate-800/80 pt-6">
              <button
                onClick={handlePrev}
                disabled={currentIdx === 0}
                className="btn-interactive px-4 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-sm font-semibold disabled:opacity-30 disabled:pointer-events-none"
              >
                Câu trước
              </button>

              {!isAnswered ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedAnswers.length === 0}
                  className="btn-interactive bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-6 rounded-lg text-sm shadow-lg shadow-indigo-950/20 disabled:opacity-40 disabled:pointer-events-none"
                >
                  Xác nhận câu trả lời
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={currentIdx === questions.length - 1}
                  className="btn-interactive bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-6 rounded-lg text-sm shadow-lg shadow-indigo-950/20 disabled:opacity-30 disabled:pointer-events-none"
                >
                  Câu tiếp theo
                </button>
              )}
            </div>
          </div>

          {/* Explanation panel (Analytical Rationale) */}
          {isAnswered && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-4 animate-fadeIn">
              <div className="flex items-center space-x-2.5">
                <div className={`p-1.5 rounded ${
                  answeredStatuses[currentIdx] === 'correct' 
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-rose-950 text-rose-400 border border-rose-500/20'
                }`}>
                  {answeredStatuses[currentIdx] === 'correct' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-200">
                    {answeredStatuses[currentIdx] === 'correct' 
                      ? 'Chính xác! Lời giải lý thuyết:' 
                      : 'Chưa chính xác. Lời giải lý thuyết:'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {currentQuestion.type === 'boolean_penalty' && (
                      <span>Điểm nhận được: {pointsHistory[currentIdx] > 0 ? '+2 điểm' : '-1 điểm phạt'}</span>
                    )}
                    {currentQuestion.type === 'single' && <span>Điểm nhận được: {pointsHistory[currentIdx]} điểm</span>}
                    {currentQuestion.type === 'multi' && <span>Điểm nhận được: {pointsHistory[currentIdx]} điểm</span>}
                  </p>
                </div>
              </div>

              <div className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 border border-slate-900 p-4 rounded-xl font-mono whitespace-pre-wrap text-left">
                {currentQuestion.explanation}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
