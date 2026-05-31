import { useState } from 'react';
import { computeClosure, findCandidateKeys, simulateChase, type FD } from '../utils/dbAlgorithms';
import { Play, Sparkles, HelpCircle, Layers, Key } from 'lucide-react';

export default function VisualCalculators() {
  const [activeCalc, setActiveCalc] = useState<'closure' | 'keys' | 'chase'>('closure');

  // Input states
  const [attrsInput, setAttrsInput] = useState('A, B, C, D, E, F');
  const [fdsInput, setFdsInput] = useState("A -> B\nB -> C\nC -> D\nD -> E\nE -> F\nF -> A");
  const [closureTargetInput, setClosureTargetInput] = useState('A');
  const [decompInput, setDecompInput] = useState("A, B, C\nC, D, E\nE, F");

  // Output states
  const [closureResult, setClosureResult] = useState<{ closure: string[]; steps: string[] } | null>(null);
  const [keysResult, setKeysResult] = useState<{ keys: string[][]; explanation: string } | null>(null);
  const [chaseResult, setChaseResult] = useState<{ isLossless: boolean; steps: any[]; explanation: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Parse utilities
  const parseAttributes = (str: string): string[] => {
    return str.split(/[, \s]+/).map(s => s.trim().toUpperCase()).filter(Boolean);
  };

  const parseFDs = (str: string): FD[] => {
    const lines = str.split('\n');
    const result: FD[] = [];
    for (const line of lines) {
      if (!line.includes('->') && !line.includes('→')) continue;
      const parts = line.split(/->|→/);
      if (parts.length !== 2) continue;
      
      const lhs = parts[0].split(/[, \s]*/).map(s => s.trim().toUpperCase()).filter(Boolean);
      const rhs = parts[1].split(/[, \s]*/).map(s => s.trim().toUpperCase()).filter(Boolean);
      if (lhs.length > 0 && rhs.length > 0) {
        result.push({ lhs, rhs });
      }
    }
    return result;
  };

  const parseDecomp = (str: string): string[][] => {
    return str.split('\n').map(line => 
      line.split(/[, \s]+/).map(s => s.trim().toUpperCase()).filter(Boolean)
    ).filter(arr => arr.length > 0);
  };

  // Execution triggers
  const handleClosureCalc = () => {
    try {
      setError(null);
      const attributes = parseAttributes(attrsInput);
      const fds = parseFDs(fdsInput);
      const targets = parseAttributes(closureTargetInput);
      
      if (targets.some(t => !attributes.includes(t))) {
        setError("Thuộc tính tính bao đóng phải thuộc danh sách thuộc tính lược đồ R.");
        return;
      }
      if (targets.length === 0) {
        setError("Hãy nhập ít nhất một thuộc tính cần tính bao đóng.");
        return;
      }

      const res = computeClosure(targets, fds);
      setClosureResult(res);
    } catch (e) {
      setError("Đã xảy ra lỗi khi tính toán. Vui lòng kiểm tra lại định dạng nhập.");
    }
  };

  const handleKeysCalc = () => {
    try {
      setError(null);
      const attributes = parseAttributes(attrsInput);
      const fds = parseFDs(fdsInput);

      if (attributes.length === 0) {
        setError("Hãy nhập danh sách các thuộc tính của lược đồ.");
        return;
      }

      const res = findCandidateKeys(attributes, fds);
      setKeysResult(res);
    } catch (e) {
      setError("Đã xảy ra lỗi khi tìm khóa dự tuyển.");
    }
  };

  const handleChaseCalc = () => {
    try {
      setError(null);
      const attributes = parseAttributes(attrsInput);
      const fds = parseFDs(fdsInput);
      const decompositions = parseDecomp(decompInput);

      if (attributes.length === 0 || decompositions.length === 0) {
        setError("Vui lòng nhập đầy đủ các thuộc tính lược đồ và danh sách phân rã.");
        return;
      }

      // Validate all decomposition attributes exist in R
      for (const d of decompositions) {
        if (d.some(attr => !attributes.includes(attr))) {
          setError(`Phép phân rã chứa thuộc tính không tồn tại trong lược đồ R.`);
          return;
        }
      }

      const res = simulateChase(attributes, decompositions, fds);
      setChaseResult(res);
    } catch (e) {
      setError("Đã xảy ra lỗi khi mô phỏng thuật toán Chase.");
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/50 mt-8">
      <div className="flex items-center space-x-3 mb-6">
        <Sparkles className="w-6 h-6 text-indigo-400" />
        <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          VNU-UET DB Algorithm Laboratory
        </h3>
      </div>

      {/* Tab Selector */}
      <div className="flex space-x-2 p-1 bg-slate-900/60 rounded-lg mb-6 border border-slate-800">
        <button
          onClick={() => { setActiveCalc('closure'); setError(null); }}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
            activeCalc === 'closure' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Bao đóng X⁺</span>
        </button>
        <button
          onClick={() => { setActiveCalc('keys'); setError(null); }}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
            activeCalc === 'keys' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Key className="w-4 h-4" />
          <span>Tìm Khóa dự tuyển</span>
        </button>
        <button
          onClick={() => { setActiveCalc('chase'); setError(null); }}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
            activeCalc === 'chase' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Ma trận Chase (Lossless Join)</span>
        </button>
      </div>

      {/* Shared inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Thuộc tính lược đồ R (Phân cách bởi dấu phẩy)
          </label>
          <input
            type="text"
            value={attrsInput}
            onChange={(e) => setAttrsInput(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition-all font-mono"
            placeholder="A, B, C, D..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            {"Tập phụ thuộc hàm F (Mỗi dòng một FD, dạng: A -> B hoặc AB -> C)"}
          </label>
          <textarea
            value={fdsInput}
            onChange={(e) => setFdsInput(e.target.value)}
            rows={4}
            className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 transition-all font-mono text-sm leading-relaxed"
            placeholder="A -> B&#10;C, D -> E"
          />
        </div>
      </div>

      {/* Specific inputs and controls */}
      <div className="border-t border-slate-800 pt-6">
        {activeCalc === 'closure' && (
          <div className="space-y-4">
            <div className="max-w-md">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Tập thuộc tính cần tính bao đóng X (ví dụ: A hoặc A, B)
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={closureTargetInput}
                  onChange={(e) => setClosureTargetInput(e.target.value)}
                  className="flex-1 bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 transition-all font-mono"
                  placeholder="A"
                />
                <button
                  onClick={handleClosureCalc}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-md shadow-indigo-900/20 btn-interactive"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Giải</span>
                </button>
              </div>
            </div>

            {closureResult && (
              <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-800">
                <div className="text-sm font-semibold text-indigo-400 mb-2">KẾT QUẢ BAO ĐÓNG:</div>
                <div className="text-2xl font-bold font-mono text-emerald-400 mb-4">
                  {`{${closureTargetInput.split(/[, \s]+/).join('')}}⁺ = { ${closureResult.closure.join(', ')} }`}
                </div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Các bước suy diễn chi tiết:</div>
                <ul className="space-y-2 text-sm text-slate-300 font-sans list-disc list-inside">
                  {closureResult.steps.map((step, idx) => (
                    <li key={idx} className="leading-relaxed border-b border-slate-800/30 pb-1.5 last:border-b-0">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeCalc === 'keys' && (
          <div className="space-y-4">
            <div>
              <button
                onClick={handleKeysCalc}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-6 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-md shadow-indigo-900/20 btn-interactive"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Tìm toàn bộ khóa</span>
              </button>
            </div>

            {keysResult && (
              <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-800">
                <div className="text-sm font-semibold text-indigo-400 mb-2">CÁC KHÓA DỰ TUYỂN TÌM THẤY:</div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {keysResult.keys.map((key, idx) => (
                    <span
                      key={idx}
                      className="bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 px-3.5 py-1.5 rounded-lg font-bold font-mono text-lg shadow-sm"
                    >
                      K{idx + 1} = {"{"}{key.join(', ')}{"}"}
                    </span>
                  ))}
                </div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Tiến trình tìm khóa chi tiết:</div>
                <div className="text-sm text-slate-300 font-sans leading-relaxed whitespace-pre-wrap bg-slate-950/50 p-4 rounded-lg border border-slate-900 font-mono">
                  {keysResult.explanation}
                </div>
              </div>
            )}
          </div>
        )}

        {activeCalc === 'chase' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Các lược đồ phân rã Ri (Mỗi dòng một lược đồ con, thuộc tính phân tách bằng dấu phẩy)
              </label>
              <textarea
                value={decompInput}
                onChange={(e) => setDecompInput(e.target.value)}
                rows={3}
                className="w-full md:max-w-md bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 transition-all font-mono text-sm"
                placeholder="A, B, C&#10;C, D, E"
              />
            </div>

            <div>
              <button
                onClick={handleChaseCalc}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-6 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-md shadow-indigo-900/20 btn-interactive"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Kiểm tra Lossless Join bằng Chase</span>
              </button>
            </div>

            {chaseResult && (
              <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-800 space-y-4">
                <div className="text-sm font-semibold text-indigo-400">KẾT QUẢ CHASE MATRIX:</div>
                <div className={`p-4 rounded-lg border font-bold text-lg ${
                  chaseResult.isLossless 
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' 
                    : 'bg-rose-950/40 border-rose-500/30 text-rose-400'
                }`}>
                  {chaseResult.isLossless 
                    ? '✓ Phép phân rã là KẾT NỐI KHÔNG MẤT MÁT (LOSSLESS JOIN)' 
                    : '✗ Phép phân rã là KẾT NỐI MẤT MÁT (LOSSY JOIN)'
                  }
                </div>

                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tiến trình thay đổi ma trận Chase qua các bước:</div>
                <div className="space-y-6">
                  {chaseResult.steps.map((step, sIdx) => (
                    <div key={sIdx} className="bg-slate-950/60 p-4 rounded-lg border border-slate-900">
                      <div className="text-xs font-bold text-indigo-400 mb-2">Bước {sIdx}: {step.description}</div>
                      <div className="overflow-x-auto">
                        <table className="min-w-full text-center border-collapse text-sm font-mono">
                          <thead>
                            <tr className="border-b border-slate-800 bg-slate-900/80">
                              <th className="py-2 px-4 text-slate-400 text-xs font-bold uppercase">Lược đồ</th>
                              {parseAttributes(attrsInput).map((attr, aIdx) => (
                                <th key={aIdx} className="py-2 px-4 text-indigo-300 font-bold">{attr}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {step.matrix.map((row: string[], rIdx: number) => (
                              <tr key={rIdx} className="border-b border-slate-900/40 hover:bg-slate-900/20">
                                <td className="py-2 px-4 text-slate-500 font-semibold text-xs bg-slate-900/30">R{rIdx + 1}</td>
                                {row.map((val: string, cIdx: number) => (
                                  <td 
                                    key={cIdx} 
                                    className={`py-2 px-4 ${
                                      val.startsWith('a') 
                                        ? 'text-emerald-400 font-bold bg-emerald-950/10' 
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    {val}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-rose-950/40 border border-rose-500/30 text-rose-400 rounded-lg text-sm font-medium">
            ⚠️ {error}
          </div>
        )}
      </div>
    </div>
  );
}
