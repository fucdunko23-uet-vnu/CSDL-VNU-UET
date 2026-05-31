import { useState, useEffect, useRef } from 'react';
import { getExamQuestions, type Question } from '../data/questionGenerator';
import { 
  Clock, Flag, AlertTriangle, Send, RefreshCw, CheckCircle, XCircle, 
  ChevronRight, Award, Flame
} from 'lucide-react';

export default function ExamSimulatorTab() {
  const [selectedExam, setSelectedExam] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: number[] }>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Timer states
  const [timeLeft, setTimeLeft] = useState(5400); // 90 minutes in seconds
  const timerRef = useRef<any>(null);

  // Initialize Exam
  useEffect(() => {
    if (selectedExam !== null) {
      const q = getExamQuestions(selectedExam);
      setQuestions(q);
      setCurrentIdx(0);
      setUserAnswers({});
      setFlaggedQuestions([]);
      setIsSubmitted(false);
      setTimeLeft(5400);

      // Start timer
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            // Auto submit
            setIsSubmitted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [selectedExam]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (selectedExam === null) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-2">
          <Flame className="w-8 h-8 text-rose-500 animate-pulse" />
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
              ⚔️ Đấu Trường Luyện Đề (Exam Simulator)
            </h2>
            <p className="text-slate-400 text-sm">Hệ thống giả lập thi áp lực cao, ma trận câu hỏi Brutal, quy đổi điểm chuẩn.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5].map((id) => (
            <div 
              key={id}
              className="glass-panel border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 group"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs font-bold bg-indigo-950/60 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded">
                    90 Phút
                  </span>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    50 Câu Hỏi
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-indigo-400 transition-colors">
                  Bộ Đề Chiến Thần 0{id}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                  {id === 1 ? 'Chuyên sâu Phụ thuộc hàm & Khóa lắt léo + Chase matrix phân rã 3NF/BCNF.' :
                   id === 2 ? 'Trọng tâm Đại số quan hệ (phép chia, tối ưu hóa) + Quy tắc ERD/EER.' :
                   id === 3 ? 'Đề tổng hợp nâng cao, bẫy lý thuyết cực mạnh về BCNF & Chase.' :
                   id === 4 ? 'Giả lập áp lực cao, các câu hỏi thuật toán tính bao đóng, khóa dự tuyển đa diện.' :
                   'Đề cuối cùng: Tổng hợp toàn diện mức độ Brutal đặc trưng của VNU-UET.'}
                </p>
              </div>

              <button
                onClick={() => setSelectedExam(id)}
                className="w-full bg-slate-900 border border-slate-800 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 text-indigo-400 font-bold py-2.5 px-4 rounded-xl transition-all duration-300 text-sm flex items-center justify-center space-x-2 btn-interactive"
              >
                <span>Bắt đầu Đấu trường</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Format time (seconds -> MM:SS)
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (idx: number) => {
    if (isSubmitted) return;
    const currentQuestion = questions[currentIdx];

    if (currentQuestion.type === 'single' || currentQuestion.type === 'boolean_penalty') {
      setUserAnswers(prev => ({ ...prev, [currentIdx]: [idx] }));
    } else {
      // Multi-choice (checkbox)
      const currentAns = userAnswers[currentIdx] || [];
      if (currentAns.includes(idx)) {
        setUserAnswers(prev => ({ ...prev, [currentIdx]: currentAns.filter(i => i !== idx) }));
      } else {
        setUserAnswers(prev => ({ ...prev, [currentIdx]: [...currentAns, idx].sort() }));
      }
    }
  };

  const toggleFlag = () => {
    if (isSubmitted) return;
    if (flaggedQuestions.includes(currentIdx)) {
      setFlaggedQuestions(flaggedQuestions.filter(i => i !== currentIdx));
    } else {
      setFlaggedQuestions([...flaggedQuestions, currentIdx]);
    }
  };

  // Grade Calculation
  const getExamResults = () => {
    let rawScore = 0;
    let singleCorrect = 0;
    let multiCorrect = 0;
    let tfCorrect = 0;
    let tfEmpty = 0;
    let tfIncorrect = 0;
    let penaltyPoints = 0;

    questions.forEach((q, idx) => {
      const ans = userAnswers[idx] || [];
      
      if (q.type === 'single') {
        if (ans.length > 0 && ans[0] === q.correctAnswers[0]) {
          rawScore += 1;
          singleCorrect++;
        }
      } else if (q.type === 'multi') {
        const isMatch = ans.length === q.correctAnswers.length &&
                        ans.every(v => q.correctAnswers.includes(v));
        if (isMatch) {
          rawScore += 2;
          multiCorrect++;
        }
      } else if (q.type === 'boolean_penalty') {
        if (ans.length === 0) {
          tfEmpty++;
        } else if (ans[0] === q.correctAnswers[0]) {
          rawScore += 2;
          tfCorrect++;
        } else {
          rawScore -= 1;
          tfIncorrect++;
          penaltyPoints += 1; // absolute count of penalty points
        }
      }
    });

    const maxRaw = 80;
    // Map to 10 points scale, minimum is 0
    const rawFinal = Math.max(0, rawScore);
    const finalGrade = parseFloat(((rawFinal / maxRaw) * 10).toFixed(1));

    return {
      rawScore,
      singleCorrect,
      multiCorrect,
      tfCorrect,
      tfEmpty,
      tfIncorrect,
      penaltyPoints,
      finalGrade
    };
  };

  const results = getExamResults();

  // Determine warning condition for T/F penalty points
  // If penalty points (T/F incorrect answers) are >= 3, show Alert
  const showPenaltyAlert = results.penaltyPoints >= 3;

  const handleSubmitExam = () => {
    if (window.confirm("Bạn có chắc chắn muốn nộp bài thi không? Đề thi sẽ được khóa và chấm điểm ngay lập tức.")) {
      setIsSubmitted(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleRestart = () => {
    if (window.confirm("Bạn có muốn làm lại đề thi này không? Toàn bộ kết quả hiện tại sẽ bị xóa.")) {
      setSelectedExam(null);
      setQuestions([]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Simulation Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4 gap-4">
        <div>
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Đấu trường thi giả lập</span>
          <h2 className="text-xl font-bold text-slate-100">
            Đề Chiến Thần 0{selectedExam} {isSubmitted && "— ĐÃ NỘP BÀI"}
          </h2>
        </div>

        <div className="flex items-center space-x-4 self-end md:self-auto">
          {/* Clock */}
          {!isSubmitted ? (
            <div className={`flex items-center space-x-2 border rounded-xl py-2 px-4 font-mono font-bold text-lg ${
              timeLeft < 300 
                ? 'bg-rose-950/40 border-rose-500 text-rose-400 animate-pulse' 
                : 'bg-slate-900 border-slate-800 text-slate-100'
            }`}>
              <Clock className="w-5 h-5" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 rounded-xl py-2 px-4 font-bold text-sm">
              <Award className="w-5 h-5" />
              <span>Hoàn thành bài thi</span>
            </div>
          )}

          {/* Action button */}
          {!isSubmitted ? (
            <button
              onClick={handleSubmitExam}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-6 rounded-xl flex items-center space-x-2 transition-all btn-interactive"
            >
              <Send className="w-4 h-4" />
              <span>Nộp bài</span>
            </button>
          ) : (
            <button
              onClick={handleRestart}
              className="bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 font-bold py-2.5 px-6 rounded-xl flex items-center space-x-2 transition-all btn-interactive"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Đề thi khác</span>
            </button>
          )}
        </div>
      </div>

      {/* Real-time score forecast / Risk Alert Banner */}
      {!isSubmitted && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Real-time score track */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400 font-bold uppercase mb-1">Dự báo điểm thời gian thực</div>
              <div className="text-2xl font-bold font-mono text-indigo-400">
                {results.finalGrade} <span className="text-sm text-slate-500">/ 10</span>
              </div>
            </div>
            <div className="text-xs text-slate-400 text-right leading-relaxed font-semibold">
              Đã làm: {Object.keys(userAnswers).length} / 50 câu <br />
              Điểm thô: {results.rawScore} / 80
            </div>
          </div>

          {/* Risk Alert Warning */}
          <div className={`p-4 rounded-xl border flex items-center space-x-3 transition-all duration-300 ${
            showPenaltyAlert 
              ? 'bg-rose-950/40 border-rose-500 text-rose-400 glow-rose animate-pulse' 
              : 'bg-slate-900/40 border-slate-800 text-slate-400'
          }`}>
            <AlertTriangle className={`w-8 h-8 flex-shrink-0 ${showPenaltyAlert ? 'text-rose-400' : 'text-slate-500'}`} />
            <div>
              <div className={`text-xs font-bold uppercase ${showPenaltyAlert ? 'text-rose-300' : 'text-slate-400'}`}>
                Cảnh báo nguy hiểm (T/F Penalty Track)
              </div>
              <p className="text-xs leading-normal mt-0.5">
                {showPenaltyAlert 
                  ? `Nguy hiểm! Bạn đã làm SAI ${results.tfIncorrect} câu Đúng/Sai (bị trừ -${results.tfIncorrect} điểm). Hãy cân nhắc bỏ trống nếu không chắc chắn để tránh mất điểm phạt!`
                  : `Hệ thống trừ điểm đang kích hoạt. Mỗi câu Đúng/Sai làm sai sẽ bị trừ -1 điểm. Hiện đang sai: ${results.tfIncorrect} câu.`
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Post-submission Scorecard banner */}
      {isSubmitted && (
        <div className="glass-panel border border-indigo-500/30 rounded-2xl p-6 bg-gradient-to-br from-indigo-950/20 to-slate-900/40 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-950/50">
              <span className="text-3xl font-extrabold text-white font-mono">{results.finalGrade}</span>
            </div>
            <div>
              <div className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1">Kết quả chung cuộc</div>
              <h3 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
                <span>Điểm quy đổi: {results.finalGrade} / 10</span>
                <span className={`text-sm px-2.5 py-0.5 rounded-full font-bold ml-3 ${
                  results.finalGrade >= 9.5 ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' :
                  results.finalGrade >= 8.5 ? 'bg-indigo-950 text-indigo-400 border border-indigo-500/20' :
                  results.finalGrade >= 7.0 ? 'bg-amber-950 text-amber-400 border border-amber-500/20' :
                  'bg-rose-950 text-rose-400 border border-rose-500/20'
                }`}>
                  {results.finalGrade >= 9.5 ? 'A++ (Xuất sắc tuyệt đối)' :
                   results.finalGrade >= 8.5 ? 'A (Giỏi)' :
                   results.finalGrade >= 7.0 ? 'B (Khá)' :
                   results.finalGrade >= 5.5 ? 'C (Trung bình)' : 'F (Trượt môn)'}
                </span>
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Điểm thô: {results.rawScore} / 80 điểm tối đa. Trả lời đúng: {results.singleCorrect} câu đơn, {results.multiCorrect} câu nhiều, {results.tfCorrect} câu Đúng/Sai.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full md:w-auto text-center">
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs">
              <span className="block text-slate-500 font-bold mb-0.5 uppercase">Đúng Đơn</span>
              <span className="text-slate-200 font-mono font-bold text-sm">{results.singleCorrect} / 20</span>
            </div>
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs">
              <span className="block text-slate-500 font-bold mb-0.5 uppercase">Đúng Nhiều</span>
              <span className="text-slate-200 font-mono font-bold text-sm">{results.multiCorrect} / 15</span>
            </div>
            <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs">
              <span className="block text-slate-500 font-bold mb-0.5 uppercase">Phạt Đúng/Sai</span>
              <span className="text-rose-400 font-mono font-bold text-sm">-{results.tfIncorrect} đ</span>
            </div>
          </div>
        </div>
      )}

      {/* Main layout: Question and Navigation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Navigation Grid (Sidebar) */}
        <div className="glass-panel border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex justify-between items-center">
            <span>Bảng Điều Hướng</span>
            <span className="text-slate-500 font-mono text-[10px]">1 - 50</span>
          </div>

          <div className="grid grid-cols-5 gap-2 max-h-[300px] overflow-y-auto pr-1">
            {questions.map((_, idx) => {
              const isCurrent = idx === currentIdx;
              const isFlagged = flaggedQuestions.includes(idx);
              const isAnswered = (userAnswers[idx] || []).length > 0;

              let cellStyle = 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700';

              if (isSubmitted) {
                // Showing correct / incorrect grids post exam
                const q = questions[idx];
                const ans = userAnswers[idx] || [];
                let isCorrect = false;
                if (q.type === 'single' || q.type === 'boolean_penalty') {
                  isCorrect = ans.length > 0 && ans[0] === q.correctAnswers[0];
                } else {
                  isCorrect = ans.length === q.correctAnswers.length &&
                              ans.every(v => q.correctAnswers.includes(v));
                }
                
                if (isCorrect) {
                  cellStyle = 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400';
                } else if (ans.length > 0) {
                  cellStyle = 'bg-rose-950/60 border-rose-500/30 text-rose-400';
                } else {
                  cellStyle = 'bg-slate-950/40 border-slate-900 text-slate-600';
                }
                
                if (isCurrent) {
                  cellStyle += ' ring-2 ring-indigo-500';
                }
              } else {
                if (isCurrent) {
                  cellStyle = 'bg-indigo-600 text-white border-indigo-500 shadow-md scale-105';
                } else if (isFlagged) {
                  cellStyle = 'bg-amber-950/60 border-amber-500/40 text-amber-400';
                } else if (isAnswered) {
                  cellStyle = 'bg-slate-800 border-slate-700 text-slate-200';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-full aspect-square border rounded-lg text-xs font-mono font-bold flex items-center justify-center transition-all ${cellStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-800/60 pt-4 space-y-2 text-[10px] text-slate-400 font-semibold">
            {!isSubmitted ? (
              <>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-slate-900 border border-slate-800 inline-block"></span>
                  <span>Chưa làm</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-slate-800 border border-slate-700 inline-block"></span>
                  <span>Đã chọn đáp án</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-amber-950/60 border border-amber-500/40 inline-block"></span>
                  <span>Xem lại sau (Cắm cờ)</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-emerald-950/60 border border-emerald-500/30 inline-block"></span>
                  <span>Đúng câu hỏi</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-rose-950/60 border border-rose-500/30 inline-block"></span>
                  <span>Sai câu hỏi</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-3.5 h-3.5 rounded bg-slate-950/40 border border-slate-900 inline-block"></span>
                  <span>Bỏ trống (0 điểm)</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Question Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center space-x-2">
                <span className={`px-2.5 py-0.5 rounded text-xs font-bold border uppercase ${
                  questions[currentIdx]?.difficulty === 'easy' ? 'bg-slate-800 text-slate-400 border-slate-700' :
                  questions[currentIdx]?.difficulty === 'medium' ? 'bg-blue-950/40 text-blue-400 border-blue-500/20' :
                  questions[currentIdx]?.difficulty === 'hard' ? 'bg-amber-950/40 text-amber-400 border-amber-500/20' :
                  'bg-rose-950/40 text-rose-400 border-rose-500/20 animate-pulse'
                }`}>
                  {questions[currentIdx]?.difficulty}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  {questions[currentIdx]?.type === 'single' ? 'Trắc nghiệm 1 đáp án đúng' :
                   questions[currentIdx]?.type === 'multi' ? 'Trắc nghiệm nhiều đáp án đúng' :
                   'Đúng / Sai có trừ điểm (+2đ / -1đ)'}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                {!isSubmitted && (
                  <button
                    onClick={toggleFlag}
                    className={`p-1.5 rounded-lg border transition-all flex items-center space-x-1 ${
                      flaggedQuestions.includes(currentIdx)
                        ? 'bg-amber-950/60 border-amber-500/40 text-amber-400'
                        : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Flag className="w-4 h-4 fill-current" />
                    <span className="text-xs font-semibold">Xem lại sau</span>
                  </button>
                )}
                <span className="text-sm font-mono text-slate-400 ml-2">Câu {currentIdx + 1} / 50</span>
              </div>
            </div>

            {/* Question Text */}
            <div className="text-slate-100 text-base font-medium leading-relaxed font-sans">
              {questions[currentIdx]?.questionText}
            </div>

            {/* Answer Options */}
            <div className="space-y-3">
              {questions[currentIdx]?.options.map((option, oIdx) => {
                const isSelected = (userAnswers[currentIdx] || []).includes(oIdx);
                const isCorrectAns = questions[currentIdx]?.correctAnswers.includes(oIdx);

                let optionStyle = 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900';

                if (isSubmitted) {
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
                    disabled={isSubmitted}
                    className={`w-full text-left p-4 rounded-xl border flex items-center space-x-3 transition-all duration-200 ${optionStyle}`}
                  >
                    <div className="flex-shrink-0">
                      {questions[currentIdx]?.type === 'multi' ? (
                        <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700'
                        }`}>
                          {isSelected && <span className="text-[10px] font-bold">✓</span>}
                        </div>
                      ) : (
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700'
                        }`}>
                          {isSelected && <div className="w-2 h-2 rounded-full bg-white"></div>}
                        </div>
                      )}
                    </div>
                    <span className="text-sm leading-relaxed whitespace-pre-wrap">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-between border-t border-slate-800/80 pt-6">
              <button
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className="btn-interactive px-4 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-sm font-semibold disabled:opacity-30 disabled:pointer-events-none"
              >
                Câu trước
              </button>

              <button
                onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                disabled={currentIdx === questions.length - 1}
                className="btn-interactive px-4 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-sm font-semibold disabled:opacity-30 disabled:pointer-events-none"
              >
                Câu tiếp theo
              </button>
            </div>
          </div>

          {/* Explanation panel (Analytical Rationale) */}
          {isSubmitted && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-4 animate-fadeIn">
              <div className="flex items-center space-x-2.5">
                <div className={`p-1.5 rounded ${
                  (userAnswers[currentIdx] || []).length > 0 &&
                  (userAnswers[currentIdx] || []).every(v => questions[currentIdx].correctAnswers.includes(v)) &&
                  (userAnswers[currentIdx] || []).length === questions[currentIdx].correctAnswers.length
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-rose-950 text-rose-400 border border-rose-500/20'
                }`}>
                  {(userAnswers[currentIdx] || []).length > 0 &&
                  (userAnswers[currentIdx] || []).every(v => questions[currentIdx].correctAnswers.includes(v)) &&
                  (userAnswers[currentIdx] || []).length === questions[currentIdx].correctAnswers.length
                    ? <CheckCircle className="w-5 h-5" /> 
                    : <XCircle className="w-5 h-5" />
                  }
                </div>
                <div>
                  <h3 className="font-bold text-slate-200">Phân Tích Chi Tiết Thuật Toán & Toán Học:</h3>
                  <p className="text-xs text-slate-400">Giải thích thuật toán cho Câu {currentIdx + 1}</p>
                </div>
              </div>

              <div className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 border border-slate-900 p-4 rounded-xl font-mono whitespace-pre-wrap text-left">
                {questions[currentIdx]?.explanation}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
