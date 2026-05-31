export interface FD {
  lhs: string[];
  rhs: string[];
}

// Helpers for array operations
export const arraysEqual = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((val, index) => val === sortedB[index]);
};

export const isSubset = (subset: string[], superset: string[]) => {
  return subset.every(val => superset.includes(val));
};

export const arrayUnion = (...arrays: string[][]) => {
  return Array.from(new Set(arrays.flat())).sort();
};

export const arrayDifference = (a: string[], b: string[]) => {
  return a.filter(x => !b.includes(x)).sort();
};

export const fdToString = (fd: FD) => {
  return `${fd.lhs.join('')} → ${fd.rhs.join('')}`;
};

/**
 * 1. Thuật toán tính Bao đóng của tập thuộc tính (X+)
 */
export function computeClosure(
  X: string[],
  FDs: FD[]
): { closure: string[]; steps: string[] } {
  let result = [...X];
  const steps: string[] = [`Bắt đầu với X⁰ = {${result.join(', ')}}`];
  let changed = true;
  let iteration = 1;

  while (changed) {
    changed = false;
    const previousSize = result.length;

    for (const fd of FDs) {
      // Nếu vế trái của FD là con của bao đóng hiện tại
      if (isSubset(fd.lhs, result)) {
        const originalResult = [...result];
        // Thêm vế phải vào bao đóng
        result = arrayUnion(result, fd.rhs);
        if (result.length > originalResult.length) {
          const added = arrayDifference(fd.rhs, originalResult);
          steps.push(
            `Bước ${iteration}: Áp dụng phụ thuộc hàm ${fdToString(fd)}. Vì vế trái {${fd.lhs.join(', ')}} ⊆ bao đóng hiện tại, thêm vế phải {${fd.rhs.join(', ')}} vào bao đóng. Ta thêm được: {${added.join(', ')}}`
          );
          changed = true;
          iteration++;
        }
      }
    }

    if (result.length === previousSize && changed === false) {
      break;
    }
  }

  steps.push(`Kết quả cuối cùng: X⁺ = {${result.join(', ')}}`);
  return { closure: result, steps };
}

/**
 * 2. Thuật toán tìm toàn bộ khóa dự tuyển (Candidate Keys)
 */
export function findCandidateKeys(
  attributes: string[],
  FDs: FD[]
): {
  keys: string[][];
  explanation: string;
  sourceGroup: string[];
  destGroup: string[];
  middleGroup: string[];
} {
  // Tìm L (chỉ xuất hiện bên trái hoặc không xuất hiện ở đâu)
  // Tìm R (chỉ xuất hiện bên phải)
  // Tìm LR (xuất hiện cả 2 bên)

  const leftAttrs = new Set<string>();
  const rightAttrs = new Set<string>();

  for (const fd of FDs) {
    fd.lhs.forEach(a => leftAttrs.add(a));
    fd.rhs.forEach(a => rightAttrs.add(a));
  }

  const L: string[] = [];
  const R: string[] = [];
  const LR: string[] = [];

  for (const attr of attributes) {
    const inLeft = leftAttrs.has(attr);
    const inRight = rightAttrs.has(attr);

    if (inLeft && !inRight) {
      L.push(attr);
    } else if (!inLeft && inRight) {
      R.push(attr);
    } else if (inLeft && inRight) {
      LR.push(attr);
    } else {
      // Không xuất hiện ở vế nào
      L.push(attr);
    }
  }

  L.sort();
  R.sort();
  LR.sort();

  let explanation = `**Phân tích các nhóm thuộc tính:**\n`;
  explanation += `* Nhóm **Nguồn (L)** (Chỉ xuất hiện ở vế trái hoặc không xuất hiện): {${L.join(', ')}} (Bắt buộc phải nằm trong mọi khóa dự tuyển).\n`;
  explanation += `* Nhóm **Đích (R)** (Chỉ xuất hiện ở vế phải): {${R.join(', ')}} (Không bao giờ nằm trong bất kỳ khóa dự tuyển nào).\n`;
  explanation += `* Nhóm **Trung gian (LR)** (Xuất hiện ở cả hai vế): {${LR.join(', ')}} (Có thể nằm trong khóa dự tuyển).\n\n`;

  // Kiểm tra bao đóng của L
  const lClosureObj = computeClosure(L, FDs);
  const lClosure = lClosureObj.closure;
  explanation += `**Kiểm tra bao đóng của nhóm Nguồn L:**\n`;
  explanation += `L⁺ = {${L.join(', ')}}⁺ = {${lClosure.join(', ')}}\n`;

  const candidateKeys: string[][] = [];

  if (isSubset(attributes, lClosure)) {
    explanation += `Vì L⁺ chứa toàn bộ thuộc tính, lược đồ quan hệ chỉ có duy nhất một khóa dự tuyển chính là nhóm nguồn L: **K = {${L.join(', ')}}**.\n`;
    candidateKeys.push(L);
    return { keys: candidateKeys, explanation, sourceGroup: L, destGroup: R, middleGroup: LR };
  }

  explanation += `Vì L⁺ chưa bao phủ hết lược đồ quan hệ, ta cần kết hợp L với các tập con của nhóm trung gian LR để tìm khóa.\n`;
  explanation += `**Quá trình thử các tổ hợp thuộc tính:**\n`;

  // Thử các tập con của LR theo thứ tự kích thước tăng dần
  const getSubsets = (arr: string[]): string[][] => {
    const subsets: string[][] = [[]];
    for (const el of arr) {
      const len = subsets.length;
      for (let i = 0; i < len; i++) {
        subsets.push([...subsets[i], el]);
      }
    }
    return subsets.filter(s => s.length > 0).sort((a, b) => a.length - b.length);
  };

  const lrSubsets = getSubsets(LR);
  const foundKeys: string[][] = [];

  for (const subset of lrSubsets) {
    const testKey = arrayUnion(L, subset);

    // Kiểm tra xem testKey có chứa khóa nào đã tìm thấy trước đó hay không (Tính tối tiểu)
    let isMinimal = true;
    for (const key of foundKeys) {
      if (isSubset(key, testKey)) {
        isMinimal = false;
        break;
      }
    }

    if (!isMinimal) continue;

    const closureObj = computeClosure(testKey, FDs);
    const closure = closureObj.closure;

    if (isSubset(attributes, closure)) {
      foundKeys.push(testKey);
      explanation += `* Thử kết hợp {${testKey.join(', ')}}: Có {${testKey.join(', ')}}⁺ = {${closure.join(', ')}} (Chứa đầy đủ thuộc tính). Do đạt tính tối tiểu, đây là một **Khóa dự tuyển**.\n`;
    } else {
      explanation += `* Thử kết hợp {${testKey.join(', ')}}: Có {${testKey.join(', ')}}⁺ = {${closure.join(', ')}} (Không đủ thuộc tính).\n`;
    }
  }

  explanation += `\nKết luận: Lược đồ có tổng cộng **${foundKeys.length} khóa dự tuyển**: ` +
    foundKeys.map(k => `{${k.join(', ')}}`).join(', ') + `.\n`;

  return { keys: foundKeys, explanation, sourceGroup: L, destGroup: R, middleGroup: LR };
}

/**
 * 3. Thuật toán Chase mô phỏng tính chất Lossless Join
 */
export interface ChaseStep {
  matrix: string[][];
  description: string;
}

export function simulateChase(
  attributes: string[],
  decompositions: string[][],
  FDs: FD[]
): {
  isLossless: boolean;
  steps: ChaseStep[];
  explanation: string;
} {
  const n = attributes.length;
  const m = decompositions.length;

  // Khởi tạo ma trận Chase ban đầu
  // Dòng đại diện cho lược đồ phân rã, cột đại diện cho thuộc tính
  const matrix: string[][] = [];
  for (let i = 0; i < m; i++) {
    matrix[i] = [];
    const decomp = decompositions[i];
    for (let j = 0; j < n; j++) {
      const attr = attributes[j];
      if (decomp.includes(attr)) {
        matrix[i][j] = `a${j + 1}`;
      } else {
        matrix[i][j] = `b${i + 1},${j + 1}`;
      }
    }
  }

  const steps: ChaseStep[] = [
    {
      matrix: JSON.parse(JSON.stringify(matrix)),
      description: 'Khởi tạo ma trận Chase ban đầu: nếu thuộc tính A_j ∈ R_i thì điền a_j, ngược lại điền b_ij.'
    }
  ];

  let changed = true;
  let isLossless = false;
  let finalRowIndex = -1;
  let iterations = 0;
  const maxIterations = 50; // Tránh vòng lặp vô hạn

  while (changed && !isLossless && iterations < maxIterations) {
    changed = false;
    iterations++;

    for (const fd of FDs) {
      // Tìm các chỉ số cột tương ứng với vế trái (lhs) và vế phải (rhs)
      const lhsIndices = fd.lhs.map(attr => attributes.indexOf(attr)).filter(idx => idx !== -1);
      const rhsIndices = fd.rhs.map(attr => attributes.indexOf(attr)).filter(idx => idx !== -1);

      if (lhsIndices.length === 0 || rhsIndices.length === 0) continue;

      // Gom các dòng có giá trị vế trái trùng nhau
      // Cấu trúc map: key là chuỗi kết hợp các giá trị vế trái, value là danh sách dòng
      const groups = new Map<string, number[]>();
      for (let i = 0; i < m; i++) {
        const key = lhsIndices.map(col => matrix[i][col]).join('|');
        if (!groups.has(key)) {
          groups.set(key, []);
        }
        groups.get(key)!.push(i);
      }

      // Duyệt qua các nhóm có từ 2 dòng trở lên trùng vế trái
      for (const [, rows] of groups.entries()) {
        if (rows.length < 2) continue;

        for (const col of rhsIndices) {
          // Kiểm tra xem trong các dòng trùng vế trái, có dòng nào chứa giá trị 'a' không
          const values = rows.map(r => matrix[r][col]);
          const aValue = values.find(v => v.startsWith('a'));
          const targetValue = aValue || values[0]; // Ưu tiên 'a', nếu không lấy giá trị đầu tiên

          let localChange = false;
          for (const r of rows) {
            if (matrix[r][col] !== targetValue) {
              matrix[r][col] = targetValue;
              localChange = true;
              changed = true;
            }
          }

          if (localChange) {
            steps.push({
              matrix: JSON.parse(JSON.stringify(matrix)),
              description: `Áp dụng phụ thuộc hàm ${fdToString(fd)}. Các dòng {${rows.map(r => r + 1).join(', ')}} có cùng giá trị trên thuộc tính vế trái {${fd.lhs.join(', ')}}. Ta đồng nhất giá trị trên cột ${attributes[col]} thành '${targetValue}'.`
            });

            // Kiểm tra xem có dòng nào chứa toàn bộ 'a' không
            for (let i = 0; i < m; i++) {
              const allA = matrix[i].every(val => val.startsWith('a'));
              if (allA) {
                isLossless = true;
                finalRowIndex = i;
                break;
              }
            }
            if (isLossless) break;
          }
        }
        if (isLossless) break;
      }
      if (isLossless) break;
    }
  }

  // Nếu không thay đổi gì mà vẫn chưa có dòng nào toàn 'a', kiểm tra lần cuối
  for (let i = 0; i < m; i++) {
    const allA = matrix[i].every(val => val.startsWith('a'));
    if (allA) {
      isLossless = true;
      finalRowIndex = i;
      break;
    }
  }

  let explanation = `**Kết quả phân tích thuật toán Chase:**\n\n`;
  explanation += `* Phép phân rã: ` + decompositions.map((d, i) => `R${i + 1}(${d.join(', ')})`).join(', ') + `\n`;
  explanation += `* Các phụ thuộc hàm được áp dụng để biến đổi ma trận.\n\n`;

  if (isLossless) {
    explanation += `**KẾT LUẬN**: Phép phân rã này là **LOSSLESS JOIN** (Không mất mát thông tin), vì sau khi áp dụng các phụ thuộc hàm, dòng thứ **${finalRowIndex + 1}** trong ma trận Chase chỉ chứa toàn các ký hiệu dạng **a** (${matrix[finalRowIndex].join(', ')}).\n`;
  } else {
    explanation += `**KẾT LUẬN**: Phép phân rã này là **LOSSY JOIN** (Bị mất mát thông tin), vì sau khi ma trận đã hội tụ (không thể biến đổi được nữa), không có dòng nào trong ma trận Chase chứa toàn bộ ký hiệu dạng **a**.\n`;
  }

  return { isLossless, steps, explanation };
}

/**
 * 4. Thuật toán tìm phủ tối thiểu (Minimal Cover / Canonical Cover)
 */
export function findMinimalCover(
  FDs: FD[]
): {
  minimalCover: FD[];
  explanation: string;
} {
  let explanation = `### Quy trình tìm Phủ tối thiểu (Minimal Cover):\n\n`;

  // Bước 1: Phân rã vế phải thành các đơn thuộc tính
  let step1FDs: FD[] = [];
  for (const fd of FDs) {
    for (const r of fd.rhs) {
      step1FDs.push({ lhs: [...fd.lhs], rhs: [r] });
    }
  }
  explanation += `**Bước 1: Phân rã vế phải thành thuộc tính đơn lẻ:**\n`;
  explanation += `Tập phụ thuộc hàm trở thành:\n` + step1FDs.map(f => `* ${fdToString(f)}`).join('\n') + `\n\n`;

  // Bước 2: Loại bỏ thuộc tính dư thừa ở vế trái (Left Reduction)
  const step2FDs: FD[] = JSON.parse(JSON.stringify(step1FDs));
  explanation += `**Bước 2: Loại bỏ các thuộc tính dư thừa ở vế trái (Left-Reduction):**\n`;

  for (let i = 0; i < step2FDs.length; i++) {
    const fd = step2FDs[i];
    if (fd.lhs.length > 1) {
      const lhs = [...fd.lhs];
      for (const attr of lhs) {
        // Tạo tập vế trái mới sau khi loại bỏ attr
        const reducedLhs = lhs.filter(a => a !== attr);
        // Tính bao đóng của vế trái mới trên tập FDs hiện tại
        const closureObj = computeClosure(reducedLhs, step2FDs);
        // Nếu thuộc tính vế phải vẫn nằm trong bao đóng
        if (closureObj.closure.includes(fd.rhs[0])) {
          explanation += `* Trong phụ thuộc hàm ${fdToString(fd)}, loại bỏ thuộc tính **${attr}** ở vế trái vì vế trái còn lại {${reducedLhs.join('')}}⁺ dưới tập FDs vẫn suy dẫn được ${fd.rhs[0]}.\n`;
          fd.lhs = reducedLhs;
        }
      }
    }
  }
  explanation += `Tập phụ thuộc hàm sau khi khử vế trái:\n` + step2FDs.map(f => `* ${fdToString(f)}`).join('\n') + `\n\n`;

  // Bước 3: Loại bỏ các phụ thuộc hàm dư thừa
  let currentFDs = [...step2FDs];
  explanation += `**Bước 3: Loại bỏ các phụ thuộc hàm dư thừa:**\n`;

  for (let i = currentFDs.length - 1; i >= 0; i--) {
    const fdToTest = currentFDs[i];
    // Tạo tập FDs tạm thời không chứa fdToTest
    const remainingFDs = currentFDs.filter((_, idx) => idx !== i);
    // Tính bao đóng của vế trái fdToTest trên tập remainingFDs
    const closureObj = computeClosure(fdToTest.lhs, remainingFDs);

    // Nếu vế phải vẫn thuộc bao đóng, tức là fdToTest dư thừa
    if (closureObj.closure.includes(fdToTest.rhs[0])) {
      explanation += `* Loại bỏ phụ thuộc hàm **${fdToString(fdToTest)}** vì nó có thể được suy diễn bắc cầu qua các phụ thuộc hàm còn lại.\n`;
      currentFDs = remainingFDs;
    }
  }

  // Gộp lại các FD có cùng vế trái cho gọn gàng (nếu muốn, nhưng thường giữ dạng vế phải đơn hoặc gộp lại)
  // Hãy gộp lại để hiển thị đẹp hơn
  const mergedFDs: FD[] = [];
  const groups = new Map<string, string[]>();
  for (const fd of currentFDs) {
    const key = [...fd.lhs].sort().join(',');
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(...fd.rhs);
  }

  for (const [key, rhsAttrs] of groups.entries()) {
    const lhs = key.split(',');
    mergedFDs.push({
      lhs,
      rhs: Array.from(new Set(rhsAttrs)).sort()
    });
  }

  explanation += `\n**Kết quả Phủ tối thiểu cuối cùng:**\n` + mergedFDs.map(f => `* ${fdToString(f)}`).join('\n') + `\n`;

  return { minimalCover: mergedFDs, explanation };
}
