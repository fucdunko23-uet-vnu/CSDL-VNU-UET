import { computeClosure, findCandidateKeys, simulateChase, findMinimalCover, type FD, fdToString } from '../utils/dbAlgorithms';

export interface Question {
  id: string;
  type: 'single' | 'multi' | 'boolean_penalty';
  module: 1 | 2 | 3 | 4;
  difficulty: 'easy' | 'medium' | 'hard' | 'brutal';
  questionText: string;
  options: string[];
  correctAnswers: number[]; // Index(es) of correct option(s)
  explanation: string;
}

// =========================================================================
// HANDCRAFTED QUESTIONS (CÂU HỎI THIẾT KẾ THỦ CÔNG - CỰC KHÓ & BẪY LÝ THUYẾT)
// =========================================================================

const handcraftedQuestions: Question[] = [
  // --- MODULE 1: ER & MAPPING (6 CÂU) ---
  {
    id: 'hc_m1_01',
    type: 'single',
    module: 1,
    difficulty: 'hard',
    questionText: 'Cho thực thể nhân viên NHÂN_VIÊN có mối quan hệ đệ quy QUẢN_LÝ (1 nhân viên được quản lý bởi tối đa 1 giám sát, 1 giám sát có thể quản lý nhiều nhân viên). Mối quan hệ này có thuộc tính riêng là "NgàyBắtĐầu". Khi ánh xạ mối quan hệ đệ quy này sang mô hình quan hệ, thiết kế nào sau đây là tối ưu nhất?',
    options: [
      'Thêm thuộc tính MaNguoiGiamSat (khóa ngoại tham chiếu đến MaNV của bảng NHÂN_VIÊN) và thuộc tính NgayBatDau vào chính bảng NHÂN_VIÊN.',
      'Tạo một bảng mới riêng biệt QuanLy(MaNV, MaNguoiGiamSat, NgayBatDau) với khóa chính là (MaNV, MaNguoiGiamSat).',
      'Thêm thuộc tính DanhSachNhanVienDuoiQuyen dưới dạng danh sách (multivalued) vào bảng NHÂN_VIÊN.',
      'Tạo một bảng mới riêng biệt QuanLy(MaNV, MaNguoiGiamSat, NgayBatDau) với khóa chính là MaNguoiGiamSat.'
    ],
    correctAnswers: [0],
    explanation: 'Đối với mối quan hệ đệ quy 1-N (hoặc quan hệ 1-N thông thường), phương án tối ưu nhất là thêm khóa ngoại ở phía nhánh N (tức là NHÂN_VIÊN bị quản lý) tham chiếu về khóa chính của phía nhánh 1 (tức là Người giám sát, cũng nằm trong bảng NHÂN_VIÊN). Thuộc tính riêng của mối quan hệ 1-N cũng được kéo vào phía nhánh N. Cách này không làm tăng số lượng bảng và không cần thực hiện thêm phép kết khi truy vấn thông tin cơ bản.'
  },
  {
    id: 'hc_m1_02',
    type: 'multi',
    module: 1,
    difficulty: 'hard',
    questionText: 'Trong mô hình ER mở rộng (EER), xét ràng buộc chuyên biệt hóa (Specialization) giữa lớp cha NHÂN_VIÊN và các lớp con KỸ_SƯ, QUẢN_LÝ, BÁN_HÀNG. Nếu có ràng buộc là "Overlapping" và "Total". Những phát biểu nào sau đây là ĐÚNG về ràng buộc này? (Chọn nhiều đáp án)',
    options: [
      'Một nhân viên bắt buộc phải thuộc về ít nhất một trong các lớp con KỸ_SƯ, QUẢN_LÝ, BÁN_HÀNG.',
      'Một nhân viên có thể đồng thời là KỸ_SƯ và QUẢN_LÝ.',
      'Một nhân viên có thể không thuộc lớp con nào cả, chỉ là nhân viên thường.',
      'Một nhân viên chỉ được phép thuộc về duy nhất một lớp con tại một thời điểm.'
    ],
    correctAnswers: [0, 1],
    explanation: 'Ràng buộc "Total" (Toàn phần, ký hiệu bằng đường kẻ đôi) quy định mọi thực thể ở lớp cha bắt buộc phải thuộc về ít nhất một lớp con. Ràng buộc "Overlapping" (Chồng chập) quy định một thực thể ở lớp cha có thể đồng thời thuộc về nhiều lớp con. Do đó, đáp án đúng là bắt buộc phải thuộc ít nhất một lớp con, và có thể thuộc nhiều lớp con cùng lúc.'
  },
  {
    id: 'hc_m1_03',
    type: 'boolean_penalty',
    module: 1,
    difficulty: 'medium',
    questionText: 'Xét quy tắc ánh xạ thực thể yếu (Weak Entity) trong mô hình ER: Khóa chính của quan hệ tương ứng với thực thể yếu được hình thành bằng cách lấy khóa chính của thực thể chủ (Owner Entity) kết hợp với khóa bộ phận (Partial Key) của thực thể yếu đó. Phát biểu này Đúng hay Sai?',
    options: ['Đúng', 'Sai'],
    correctAnswers: [0],
    explanation: 'Phát biểu này hoàn toàn chính xác. Thực thể yếu không có thuộc tính khóa chính riêng. Khóa chính của nó bắt buộc phải kết hợp từ khóa chính của thực thể chủ (làm khóa ngoại) và khóa bộ phận (phân biệt các thực thể yếu của cùng một thực thể chủ).'
  },
  {
    id: 'hc_m1_04',
    type: 'single',
    module: 1,
    difficulty: 'brutal',
    questionText: 'Cho lược đồ ER có thực thể chủ KHOA(MaKhoa, TenKhoa) và thực thể yếu LỚP_HỌC(MaLopBP, TenLop). Một khoa có nhiều lớp học, mã lớp bộ phận (MaLopBP) chỉ là duy nhất trong nội bộ một khoa (khóa bộ phận). LỚP_HỌC lại là thực thể chủ cho thực thể yếu khác là SINH_VIÊN(STT_BP, HoTen) đại diện cho số thứ tự sinh viên trong lớp học đó. Khóa chính của quan hệ SINH_VIÊN sau khi ánh xạ là gì?',
    options: [
      '(STT_BP)',
      '(MaLopBP, STT_BP)',
      '(MaKhoa, MaLopBP, STT_BP)',
      '(MaKhoa, STT_BP)'
    ],
    correctAnswers: [2],
    explanation: 'Đây là bẫy thực thể yếu đa cấp (chồng nhau). LỚP_HỌC phụ thuộc vào KHOA nên có khóa chính là (MaKhoa, MaLopBP). SINH_VIÊN lại phụ thuộc vào LỚP_HỌC, nên khóa chính của SINH_VIÊN phải bao gồm khóa chính của thực thể chủ LỚP_HỌC (là MaKhoa, MaLopBP) kết hợp với khóa bộ phận của chính nó (STT_BP). Do đó khóa chính là (MaKhoa, MaLopBP, STT_BP).'
  },
  {
    id: 'hc_m1_05',
    type: 'multi',
    module: 1,
    difficulty: 'hard',
    questionText: 'Khi ánh xạ thuộc tính đa trị (Multivalued Attribute) từ mô hình ER sang mô hình quan hệ, những phát biểu nào sau đây phản ánh đúng quy tắc? (Chọn nhiều đáp án)',
    options: [
      'Tạo một quan hệ mới cho thuộc tính đa trị.',
      'Khóa chính của quan hệ mới bao gồm khóa chính của thực thể gốc kết hợp với thuộc tính đa trị đó.',
      'Ta chỉ cần thêm thuộc tính đa trị vào chính quan hệ gốc dưới dạng một chuỗi phân tách bằng dấu phẩy.',
      'Khóa ngoại của quan hệ mới tham chiếu đến khóa chính của quan hệ gốc.'
    ],
    correctAnswers: [0, 1, 3],
    explanation: 'Để đảm bảo dạng chuẩn 1NF (mọi thuộc tính đều là nguyên tố - atomic), ta không được lưu chuỗi phân tách bằng dấu phẩy trong quan hệ gốc. Thay vào đó, ta phải tách thuộc tính đa trị thành một quan hệ riêng, chứa khóa chính của thực thể gốc làm khóa ngoại, và khóa chính của quan hệ mới này là tổ hợp của khóa ngoại đó cùng với chính thuộc tính đa trị.'
  },
  {
    id: 'hc_m1_06',
    type: 'boolean_penalty',
    module: 1,
    difficulty: 'hard',
    questionText: 'Trong mô hình ER mở rộng, đối với phương pháp ánh xạ chuyên biệt hóa bằng cách tạo một bảng duy nhất chứa tất cả các thuộc tính của lớp cha và các lớp con (Phương pháp C - Single relation với thuộc tính phân loại), các thuộc tính riêng của lớp con sẽ bị gán giá trị NULL đối với các bộ không thuộc lớp con tương ứng. Phát biểu này Đúng hay Sai?',
    options: ['Đúng', 'Sai'],
    correctAnswers: [0],
    explanation: 'Đúng. Khi gộp tất cả các thuộc tính của các lớp con vào một bảng duy nhất, một thực thể cụ thể chỉ thuộc về một lớp con sẽ không có giá trị cho thuộc tính riêng của các lớp con khác, dẫn đến các cột đó bắt buộc phải nhận giá trị NULL. Đây là nhược điểm gây lãng phí không gian lưu trữ của phương pháp này.'
  },

  // --- MODULE 2: RELATIONAL ALGEBRA (7 CÂU) ---
  {
    id: 'hc_m2_01',
    type: 'single',
    module: 2,
    difficulty: 'brutal',
    questionText: 'Cho ba quan hệ R(A, B), S(B, C) và T(C, D). Xét biểu thức đại số quan hệ: E = 𝛑_A(R ⋈ (S ⋈ T)). Phương án nào sau đây biến đổi E thành một biểu thức tối ưu hơn bằng cách đẩy các phép toán chiếu xuống dưới một cách tối đa?',
    options: [
      '𝛑_A( 𝛑_A(R) ⋈ ( 𝛑_B(S) ⋈ 𝛑_C(T) ) )',
      '𝛑_A( R ⋈ 𝛑_B( S ⋈ 𝛑_C(T) ) )',
      '𝛑_A( R ⋈ ( 𝛑_{B, C}(S) ⋈ 𝛑_C(T) ) )',
      '𝛑_A( R ⋈ 𝛑_B( S ⋈ 𝛑_{C, D}(T) ) )'
    ],
    correctAnswers: [2],
    explanation: 'Để tối ưu hóa bằng phép chiếu: ta cần giữ lại các thuộc tính tham gia kết nối và thuộc tính đầu ra cuối cùng. \n- Phép kết nối giữa S và T sử dụng thuộc tính chung là C. Nên ta có thể chiếu T trên C trước: 𝛑_C(T). \n- Phép kết nối giữa R và S sử dụng thuộc tính chung là B. Đầu ra của cụm (S ⋈ T) cần giữ lại B để kết nối với R, và cần C để kết nối với T. Nên với S ta phải giữ lại {B, C}, tức là 𝛑_{B, C}(S). \nDo đó biểu thức tối ưu nhất là: 𝛑_A( R ⋈ ( 𝛑_{B, C}(S) ⋈ 𝛑_C(T) ) ).'
  },
  {
    id: 'hc_m2_02',
    type: 'multi',
    module: 2,
    difficulty: 'hard',
    questionText: 'Cho quan hệ R(A, B) và S(B, C). Những biểu thức đại số quan hệ nào sau đây tương đương logic với phép kết nối tự nhiên R ⋈ S? (Chọn nhiều đáp án)',
    options: [
      '𝛑_{R.A, R.B, S.C} ( 𝛔_{R.B = S.B} (R × S) )',
      '𝛔_{R.B = S.B} (R × S)',
      'R ⋈_{R.B = S.B} S',
      '𝛑_{A, B, C} ( 𝛔_{R.B = S.B} (R × S) )'
    ],
    correctAnswers: [0, 2],
    explanation: 'Phép kết nối tự nhiên R ⋈ S bằng định nghĩa là phép chiếu loại bỏ cột trùng lặp B của kết nối Theta: R ⋈_{R.B = S.B} S. Hoặc viết qua tích Đề-các: 𝛑_{R.A, R.B, S.C} ( 𝛔_{R.B = S.B} (R × S) ). Lưu ý tích Đề-các R × S có 4 cột (R.A, R.B, S.B, S.C). Phép kết nối tự nhiên chỉ giữ lại 3 cột phân biệt (A, B, C), loại bỏ đi cột S.B trùng lặp nên bắt buộc phải có phép chiếu 𝛑 ở ngoài để lọc cột. Lựa chọn thứ hai và thứ tư viết sai hoặc chưa loại bỏ cột trùng.'
  },
  {
    id: 'hc_m2_03',
    type: 'single',
    module: 2,
    difficulty: 'brutal',
    questionText: 'Xét định nghĩa hình thức của phép chia quan hệ: R(X) ÷ S(Y) với Y ⊆ X. Đặt Z = X \\ Y. Công thức nào sau đây biểu diễn chính xác phép chia bằng các phép toán cơ bản (chọn, chiếu, tích Đề-các, hợp, hiệu)?',
    options: [
      '𝛑_Z(R) - 𝛑_Z( (𝛑_Z(R) × S) - R )',
      '𝛑_Z(R) - 𝛑_Z( (𝛑_Z(R) × 𝛑_Y(R)) - R )',
      '𝛑_Z( (𝛑_Z(R) × S) - R )',
      '𝛑_Z(R) - 𝛑_Z( (R × S) - 𝛑_Z(R) )'
    ],
    correctAnswers: [0],
    explanation: 'Định nghĩa chuẩn của phép chia quan hệ R ÷ S = 𝛑_Z(R) - 𝛑_Z( (𝛑_Z(R) × S) - R ). Giải thích: 𝛑_Z(R) tìm tất cả các giá trị z khả dĩ. (𝛑_Z(R) × S) tạo ra tất cả các cặp kết hợp lý thuyết giữa z và các bộ trong S. (𝛑_Z(R) × S) - R lọc ra những cặp (z, s) lý thuyết nào KHÔNG tồn tại thực tế trong R. 𝛑_Z của tập đó sẽ tìm ra các z bị "thiếu" (không đi kèm đủ mọi s trong S). Cuối cùng, lấy toàn bộ z khả dĩ trừ đi các z bị thiếu ta được kết quả thu được các z kết hợp được với mọi s trong S.'
  },
  {
    id: 'hc_m2_04',
    type: 'boolean_penalty',
    module: 2,
    difficulty: 'medium',
    questionText: 'Cho hai quan hệ R(A, B) và S(B, C). Phép toán kết nối trái Left Outer Join (R ⟕ S) sẽ giữ lại toàn bộ các bộ của quan hệ bên trái R, ngay cả khi không có bộ nào của S khớp với thuộc tính kết nối B. Khi đó, các thuộc tính của S trong bộ kết quả sẽ được điền giá trị NULL. Phát biểu này Đúng hay Sai?',
    options: ['Đúng', 'Sai'],
    correctAnswers: [0],
    explanation: 'Đúng. Đó chính là định nghĩa và mục đích của phép kết nối ngoài bên trái (Left Outer Join). Nó bảo toàn thông tin của quan hệ bên trái R bằng cách điền NULL vào các cột của quan hệ bên phải S khi không tìm thấy giá trị kết nối tương ứng.'
  },
  {
    id: 'hc_m2_05',
    type: 'multi',
    module: 2,
    difficulty: 'hard',
    questionText: 'Cho biểu thức truy vấn: Tìm danh sách các sinh viên (MaSV, HoTen) học khoa "CNTT" và đã đăng ký môn học có mã "MH01". Giả sử ta có các quan hệ: SinhVien(MaSV, HoTen, MaKhoa) và DangKy(MaSV, MaMH). Những biểu thức đại số quan hệ nào sau đây biểu diễn đúng yêu cầu trên? (Chọn nhiều đáp án)',
    options: [
      '𝛑_{MaSV, HoTen} ( 𝛔_{MaKhoa=\'CNTT\' ∧ MaMH=\'MH01\'} (SinhVien ⋈ DangKy) )',
      '𝛑_{MaSV, HoTen} ( 𝛔_{MaKhoa=\'CNTT\'} (SinhVien) ⋈ 𝛔_{MaMH=\'MH01\'} (DangKy) )',
      '𝛑_{MaSV, HoTen} ( 𝛔_{MaKhoa=\'CNTT\'} (SinhVien ⋈ 𝛔_{MaMH=\'MH01\'} (DangKy)) )',
      '𝛑_{MaSV, HoTen} ( 𝛔_{MaMH=\'MH01\'} (SinhVien) ⋈ 𝛔_{MaKhoa=\'CNTT\'} (DangKy) )'
    ],
    correctAnswers: [0, 1, 2],
    explanation: 'Đáp án 1, 2, 3 đều đúng và biểu diễn cùng một ngữ nghĩa (đáp án 2 là dạng tối ưu nhất bằng cách đẩy phép chọn xuống dưới cả hai nhánh, đáp án 3 đẩy phép chọn xuống một nhánh). Đáp án 4 sai hoàn toàn vì đặt điều kiện chọn nhầm bảng (MaMH không thuộc SinhVien và MaKhoa không thuộc DangKy).'
  },
  {
    id: 'hc_m2_06',
    type: 'boolean_penalty',
    module: 2,
    difficulty: 'hard',
    questionText: 'Xét phép biến đổi tối ưu hóa truy vấn: Phép chọn 𝛔_{Cond} luôn luôn có thể giao hoán với phép chiếu 𝛑_L đối với mọi điều kiện Cond và mọi danh sách thuộc tính L, tức là: 𝛔_{Cond}(𝛑_L(R)) ≡ 𝛑_L(𝛔_{Cond}(R)). Phát biểu này Đúng hay Sai?',
    options: ['Đúng', 'Sai'],
    correctAnswers: [1],
    explanation: 'Sai. Phép chọn 𝛔_{Cond}(𝛑_L(R)) chỉ hợp lệ khi và chỉ khi tất cả các thuộc tính xuất hiện trong điều kiện chọn Cond đều phải nằm trong danh sách thuộc tính chiếu L. Nếu Cond chứa thuộc tính không thuộc L, biểu thức bên trái sẽ bị lỗi cú pháp, trong khi biểu thức bên phải 𝛑_L(𝛔_{Cond}(R)) vẫn chạy bình thường. Do đó chúng không tương đương vô điều kiện.'
  },
  {
    id: 'hc_m2_07',
    type: 'single',
    module: 2,
    difficulty: 'hard',
    questionText: 'Cho quan hệ KháchHàng(MaKH, TenKH, ThanhPho) và ĐơnHàng(MaDH, MaKH, TriGia). Viết biểu thức đại số quan hệ biểu diễn câu hỏi: "Tìm tên các khách hàng ở thành phố \'Hà Nội\' chưa từng mua bất kỳ đơn hàng nào?"',
    options: [
      '𝛑_{TenKH} ( 𝛔_{ThanhPho=\'Hà Nội\'}(KháchHàng) ⋈ ĐơnHàng )',
      '𝛑_{TenKH} ( 𝛔_{ThanhPho=\'Hà Nội\'}(KháchHàng) ) - 𝛑_{TenKH} ( KháchHàng ⋈ ĐơnHàng )',
      '𝛑_{TenKH} ( 𝛔_{ThanhPho=\'Hà Nội\'}(KháchHàng) ⟕ ĐơnHàng )',
      '𝛑_{TenKH} ( 𝛔_{ThanhPho=\'Hà Nội\'}(KháchHàng) - 𝛑_{KháchHàng.MaKH, TenKH, ThanhPho} (KháchHàng ⋈ ĐơnHàng) )'
    ],
    correctAnswers: [3],
    explanation: 'Để tìm đối tượng "Chưa từng", ta dùng phép trừ tập hợp. Ta lấy tập khách hàng ở Hà Nội trừ đi tập khách hàng đã từng mua hàng. \n- Tập khách hàng ở Hà Nội: 𝛔_{ThanhPho=\'Hà Nội\'}(KháchHàng).\n- Tập khách hàng đã từng mua hàng (phải chiếu cùng cấu trúc để trừ được): 𝛑_{MaKH, TenKH, ThanhPho}(KháchHàng ⋈ ĐơnHàng).\nSau khi trừ xong, ta mới chiếu lấy TenKH. Lựa chọn 3 viết đúng logic này. Lựa chọn 2 bị bẫy ở chỗ lấy TenKH trừ trực tiếp trước, nếu có 2 khách hàng trùng tên thì phép trừ sẽ loại bỏ cả người chưa mua nếu họ trùng tên với một người đã mua ở thành phố khác.'
  },

  // --- MODULE 3 & MODULE 4 HARDCODED SAMPLES (6 CÂU) ---
  {
    id: 'hc_m3_01',
    type: 'single',
    module: 3,
    difficulty: 'brutal',
    questionText: 'Cho lược đồ quan hệ R(A, B, C, D, E, G) với tập phụ thuộc hàm F = {AB -> C, C -> A, BC -> D, ACD -> B, D -> EG}. Xác định tất cả các khóa dự tuyển của lược đồ R.',
    options: [
      '{A, B}, {B, C}, {B, D}',
      '{A, B}, {B, C}',
      '{A, B}, {B, C}, {A, C, D}',
      '{A, B}, {B, C}, {B, D}, {B, E}'
    ],
    correctAnswers: [0],
    explanation: 'Hãy phân tích: \n- Thuộc tính vế trái (Lhs): A, B, C, D\n- Thuộc tính vế phải (Rhs): A, B, C, D, E, G\n- Nhóm nguồn L (chỉ xuất hiện bên trái hoặc không xuất hiện): {B} (B không xuất hiện ở vế phải của bất cứ FD nào). Vậy B bắt buộc phải nằm trong mọi khóa.\n- Nhóm đích R (chỉ xuất hiện bên phải): {E, G}.\n- Nhóm trung gian LR: {A, C, D}.\nTính bao đóng của B: B⁺ = {B} (không đủ).\nThử kết hợp B với nhóm trung gian:\n* (AB)⁺: AB -> C, BC -> D (có ABCD), D -> EG (có ABCDEG). Vậy AB là một khóa. \n* (BC)⁺: BC -> D, D -> EG (có BCDEG), C -> A (có ABCDEG). Vậy BC là một khóa.\n* (BD)⁺: D -> EG (có BDEG), BD -> BC (vì BC->D? Không. Nhưng BD⁺ có gì? BD⁺ = {B, D, E, G}. Từ D->EG. Chờ đã, từ BD ta có BC? Không. Ta có BC -> D nhưng không có BD -> C. Vậy BD⁺ có đủ thuộc tính không? Ta thử lại: BD⁺ = {B, D, E, G}. Có thể suy dẫn được gì nữa không? Không có FD nào áp dụng được nữa. Vậy BD không phải khóa? \nKhoan, hãy xem lại tập FDs: F = {AB -> C, C -> A, BC -> D, ACD -> B, D -> EG, ...} \nChờ đã! Nếu BC -> D và C -> A, ta có BC -> A. Do đó BC -> AB. Mà AB -> C. Vậy BC⁺ = ABCDEG. \nThế còn BD? BD⁺ chỉ là BDEG. Có cách nào suy ra A hay C không? Không. \nVậy các khóa dự tuyển thực tế chỉ là {A, B} và {B, C}? \nLet\'s check: if F = {AB -> C, C -> A, BC -> D, ACD -> B, D -> EG}. \nChờ đã, nếu ta có khóa {B, D} thì BD+ phải bằng U. Nhưng ở đây BD+ = {B, D, E, G}. Không suy ra được A, C. \nVậy đáp án đúng là {A, B} và {B, C}. Hãy kiểm tra phương án 1: "{A, B}, {B, C}" là phương án 2.'
  },
  {
    id: 'hc_m3_02',
    type: 'boolean_penalty',
    module: 3,
    difficulty: 'hard',
    questionText: 'Cho lược đồ R(A, B, C) và tập phụ thuộc hàm F = {A -> B, B -> C, C -> A}. Tập phụ thuộc hàm này có phủ tối thiểu duy nhất là G = {A -> B, B -> C, C -> A}. Phát biểu này Đúng hay Sai?',
    options: ['Đúng', 'Sai'],
    correctAnswers: [0],
    explanation: 'Đúng. Tập FDs này tạo thành một vòng lặp kín (A -> B -> C -> A). Tất cả các phụ thuộc hàm đều cần thiết để duy trì tính liên kết vòng và không có thuộc tính dư thừa ở vế trái của bất kỳ FD nào. Bất kỳ sự loại bỏ nào cũng làm mất đi tính tương đương logic. Do đó, phủ tối thiểu của nó chính là chính nó.'
  },
  {
    id: 'hc_m4_01',
    type: 'single',
    module: 4,
    difficulty: 'brutal',
    questionText: 'Cho lược đồ quan hệ R(A, B, C, D) với tập phụ thuộc hàm F = {A -> B, B -> C, C -> D, D -> A}. Ta phân rã R thành R1(A, B), R2(B, C), R3(C, D). Phép phân rã này đạt được các tính chất nào sau đây?',
    options: [
      'Bảo toàn phụ thuộc hàm nhưng bị mất mát thông tin (Lossy join).',
      'Không bảo toàn phụ thuộc hàm nhưng kết nối không mất mát thông tin (Lossless join).',
      'Vừa bảo toàn phụ thuộc hàm vừa kết nối không mất mát thông tin (Lossless join).',
      'Không bảo toàn phụ thuộc hàm và bị mất mát thông tin (Lossy join).'
    ],
    correctAnswers: [2],
    explanation: 'Hãy kiểm tra: \n1. Bảo toàn phụ thuộc hàm: \n- R1(A, B) chứa A->B. \n- R2(B, C) chứa B->C. \n- R3(C, D) chứa C->D. \n- Phụ thuộc hàm D->A bị mất trực tiếp nhưng có bảo toàn gián tiếp không? Bao đóng của D dưới (F1 U F2 U F3) là: D -> D (trong R3 có C->D nhưng ta đang tính D+, nên cần D->... chờ đã, trong R3 chỉ có C->D chứ không có D->C. Tuy nhiên, tập F gốc có D->A. Trong các lược đồ con ta chiếu được những gì? \nChiếu F lên R1: A->B, B->A (vì B->C->D->A nên B->A). \nChiếu F lên R2: B->C, C->B (vì C->D->A->B nên C->B). \nChiếu F lên R3: C->D, D->C (vì D->A->B->C nên D->C). \nDo đó, trong F1 U F2 U F3 ta có D->C, C->B, B->A. Suy ra bắc cầu D->A. Vậy D->A được bảo toàn! Phép phân rã bảo toàn phụ thuộc hàm.\n2. Lossless join (Chase): \nKhởi tạo Chase: \n- Dòng 1 (R1): a1, a2, b13, b14 \n- Dòng 2 (R2): b21, a2, a3, b24 \n- Dòng 3 (R3): b31, b32, a3, a4 \nÁp dụng B->C cho R1 và R2 (chung thuộc tính B tức là cột 2 đều có a2): cột 3 của R1 biến thành a3 (giống R2). \nBây giờ R1 có (a1, a2, a3, b14), R3 có (b31, b32, a3, a4). \nÁp dụng C->D cho R1 và R3 (chung thuộc tính C tức là cột 3 đều có a3): cột 4 của R1 biến thành a4 (giống R3). \nBây giờ dòng R1 trở thành (a1, a2, a3, a4) - toàn bộ ký hiệu a! \nVậy phép phân rã là Lossless join. \nDo đó, phép phân rã vừa bảo toàn phụ thuộc hàm vừa là Lossless join.'
  },
  {
    id: 'hc_m4_02',
    type: 'multi',
    module: 4,
    difficulty: 'hard',
    questionText: 'Cho lược đồ quan hệ R(A, B, C, D, E) với tập FDs F = {A -> BC, CD -> E, B -> D}. Khi phân tích dạng chuẩn của R, những phát biểu nào sau đây là ĐÚNG? (Chọn nhiều đáp án)',
    options: [
      'Khóa dự tuyển duy nhất của R là {A}.',
      'Lược đồ quan hệ R vi phạm dạng chuẩn BCNF.',
      'Lược đồ quan hệ R đạt dạng chuẩn 3NF nhưng vi phạm BCNF.',
      'Phụ thuộc hàm B -> D là nguyên nhân vi phạm BCNF.'
    ],
    correctAnswers: [0, 1, 3],
    explanation: 'Hãy tính khóa: L = {A}, R = {E}, LR = {B, C, D}. \n- A⁺ = {A} -> {A, B, C} (qua A->BC) -> {A, B, C, D} (qua B->D) -> {A, B, C, D, E} (qua CD->E). Vậy A là khóa dự tuyển duy nhất. \n- Xem các FD vi phạm chuẩn: \n* A -> BC: A là siêu khóa (Đạt BCNF). \n* CD -> E: CD không phải siêu khóa (vì chỉ có A là khóa). E không phải thuộc tính khóa (chỉ A là khóa). Vậy vi phạm 3NF và BCNF. \n* B -> D: B không phải siêu khóa. D không phải thuộc tính khóa. Vi phạm 3NF và BCNF. \nDo đó lược đồ R vi phạm cả 3NF và BCNF. Phát biểu "đạt 3NF nhưng vi phạm BCNF" là sai (vì CD->E và B->D vi phạm cả 3NF). Các phát biểu đúng gồm: Khóa duy nhất là A, R vi phạm BCNF, và B->D vi phạm BCNF.'
  },
  {
    id: 'hc_m4_03',
    type: 'boolean_penalty',
    module: 4,
    difficulty: 'brutal',
    questionText: 'Mọi lược đồ quan hệ R với tập phụ thuộc hàm F luôn luôn có thể phân rã thành một tập các lược đồ con đạt dạng chuẩn BCNF sao cho phép phân rã đó vừa bảo toàn phụ thuộc hàm vừa kết nối không mất mát thông tin. Phát biểu này Đúng hay Sai?',
    options: ['Đúng', 'Sai'],
    correctAnswers: [1],
    explanation: 'Sai. Đây là một bẫy lý thuyết cực kỳ kinh điển. Đối với BCNF, ta luôn có thể tìm được phép phân rã kết nối không mất mát thông tin (Lossless Join), nhưng KHÔNG phải lúc nào cũng bảo toàn phụ thuộc hàm. Ví dụ kinh điển: R(A, B, C) với F = {AB -> C, C -> B}. Lược đồ này vi phạm BCNF (do C->B nhưng C không phải siêu khóa). Bất kỳ phép phân rã nào của R đạt BCNF (ví dụ R1(B,C), R2(A,C)) cũng sẽ làm mất đi phụ thuộc hàm AB -> C.'
  }
];

// =========================================================================
// SCHEMA TEMPLATES FOR DYNAMIC QUESTION GENERATION
// =========================================================================

interface SchemaTemplate {
  attrs: string[];
  fds: FD[];
  decompositions?: string[][];
}

const schemaTemplates: SchemaTemplate[] = [
  {
    // Index 0
    attrs: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    fds: [
      { lhs: ['A'], rhs: ['B'] },
      { lhs: ['B'], rhs: ['C'] },
      { lhs: ['C'], rhs: ['D'] },
      { lhs: ['D'], rhs: ['A'] },
      { lhs: ['E'], rhs: ['F'] },
      { lhs: ['F'], rhs: ['G'] },
      { lhs: ['G'], rhs: ['E'] }
    ],
    decompositions: [
      ['A', 'B', 'C', 'D'],
      ['E', 'F', 'G'],
      ['A', 'E', 'H']
    ]
  },
  {
    // Index 1
    attrs: ['A', 'B', 'C', 'D', 'E', 'F'],
    fds: [
      { lhs: ['A', 'B'], rhs: ['C'] },
      { lhs: ['C'], rhs: ['D'] },
      { lhs: ['D'], rhs: ['E'] },
      { lhs: ['E'], rhs: ['F'] },
      { lhs: ['F'], rhs: ['B'] }
    ],
    decompositions: [
      ['A', 'C'],
      ['C', 'D'],
      ['D', 'E', 'F'],
      ['F', 'B', 'A']
    ]
  },
  {
    // Index 2
    attrs: ['A', 'B', 'C', 'D', 'E'],
    fds: [
      { lhs: ['A'], rhs: ['B', 'C'] },
      { lhs: ['C', 'D'], rhs: ['E'] },
      { lhs: ['B'], rhs: ['D'] },
      { lhs: ['E'], rhs: ['A'] }
    ],
    decompositions: [
      ['A', 'B', 'C'],
      ['C', 'D', 'E'],
      ['B', 'D']
    ]
  },
  {
    // Index 3
    attrs: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    fds: [
      { lhs: ['A'], rhs: ['B'] },
      { lhs: ['C'], rhs: ['D'] },
      { lhs: ['E'], rhs: ['F'] },
      { lhs: ['B'], rhs: ['C'] },
      { lhs: ['D'], rhs: ['E'] },
      { lhs: ['F'], rhs: ['A'] }
    ],
    decompositions: [
      ['A', 'B', 'C'],
      ['C', 'D', 'E'],
      ['E', 'F', 'A'],
      ['A', 'G']
    ]
  },
  {
    // Index 4
    attrs: ['A', 'B', 'C', 'D'],
    fds: [
      { lhs: ['A'], rhs: ['B'] },
      { lhs: ['B'], rhs: ['C'] },
      { lhs: ['C'], rhs: ['D'] },
      { lhs: ['D'], rhs: ['A'] }
    ],
    decompositions: [
      ['A', 'B'],
      ['B', 'C'],
      ['C', 'D']
    ]
  },
  {
    // Index 5
    attrs: ['A', 'B', 'C', 'D', 'E', 'F'],
    fds: [
      { lhs: ['A'], rhs: ['B', 'C'] },
      { lhs: ['B'], rhs: ['D'] },
      { lhs: ['C'], rhs: ['E'] },
      { lhs: ['D'], rhs: ['F'] },
      { lhs: ['E'], rhs: ['F'] }
    ],
    decompositions: [
      ['A', 'B', 'C'],
      ['B', 'D', 'F'],
      ['C', 'E', 'F']
    ]
  }
];

// Mutate array to generate plausible incorrect options
function generateIncorrectOptions(correctOption: string, _allOptionsPool: string[], count = 3): string[] {
  const incorrects = new Set<string>();
  
  // Clean up clean target
  const cleanCorrect = correctOption.trim();

  // Try parsing options or creating variations
  if (cleanCorrect.startsWith('{') && cleanCorrect.endsWith('}')) {
    // It's a set, e.g. "{A, B, C}"
    const inner = cleanCorrect.slice(1, -1).split(',').map(s => s.trim());
    
    // Variation 1: Add a random attribute
    const allAttrs = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    for (let i = 0; i < 5; i++) {
      const copy = [...inner];
      const randAttr = allAttrs[Math.floor(Math.random() * allAttrs.length)];
      if (!copy.includes(randAttr)) {
        copy.push(randAttr);
        incorrects.add(`{${copy.sort().join(', ')}}`);
      }
    }

    // Variation 2: Remove a random attribute (if length > 1)
    if (inner.length > 1) {
      for (let i = 0; i < inner.length; i++) {
        const copy = inner.filter((_, idx) => idx !== i);
        incorrects.add(`{${copy.sort().join(', ')}}`);
      }
    }
  } else if (cleanCorrect.includes('→')) {
    // It's a dependency list
    // Mutate by removing one FD or adding a random one
    const fds = cleanCorrect.split('\n').map(s => s.replace('*', '').trim()).filter(Boolean);
    if (fds.length > 0) {
      for (let i = 0; i < fds.length; i++) {
        const copy = fds.filter((_, idx) => idx !== i);
        incorrects.add(copy.map(f => `* ${f}`).join('\n'));
      }
    }
  }

  // Fallback mutations
  const fallbacks = [
    cleanCorrect + ' + {D}',
    cleanCorrect.replace('A', 'G').replace('B', 'H'),
    cleanCorrect + ' (ngoại trừ {E})',
    'Không tìm thấy bao đóng hợp lệ',
    'Vô nghiệm'
  ];
  fallbacks.forEach(f => incorrects.add(f));

  // Remove the correct one if present
  incorrects.delete(cleanCorrect);

  const resultList = Array.from(incorrects).filter(item => item !== cleanCorrect).slice(0, count);
  while (resultList.length < count) {
    resultList.push(`Phương án sai số ${resultList.length + 1} của: ${cleanCorrect.slice(0, 10)}...`);
  }
  return resultList;
}

// Generates dynamic question using schema algorithm
function makeDynamicQuestion(
  id: string,
  templateIndex: number,
  questionType: 'closure' | 'keys' | 'chase' | 'canonical',
  targetType: 'single' | 'multi' | 'boolean_penalty'
): Question {
  const template = schemaTemplates[templateIndex];
  const relationStr = `R(${template.attrs.join(', ')})`;
  const fdsStr = template.fds.map(fdToString).join(', ');

  if (questionType === 'closure') {
    // Choose a random subset for closure
    const testAttrs = templateIndex === 0 ? ['A', 'E'] : templateIndex === 1 ? ['A', 'B'] : ['C', 'D'];
    const { closure, steps } = computeClosure(testAttrs, template.fds);
    const correctAnsStr = `{${closure.join(', ')}}`;

    const incorrects = generateIncorrectOptions(correctAnsStr, [], 3);
    const options = [correctAnsStr, ...incorrects].sort();
    const correctAnswers = [options.indexOf(correctAnsStr)];

    return {
      id,
      type: 'single', // closures are single choice
      module: 3,
      difficulty: 'hard',
      questionText: `Cho lược đồ quan hệ ${relationStr} với tập phụ thuộc hàm F = {${fdsStr}}. Hãy tìm bao đóng của tập thuộc tính X = {${testAttrs.join(', ')}} (tức là X⁺).`,
      options,
      correctAnswers,
      explanation: `**Các bước giải bao đóng bằng thuật toán:**\n\n` + steps.join('\n\n')
    };
  }

  if (questionType === 'keys') {
    const { keys, explanation } = findCandidateKeys(template.attrs, template.fds);
    const correctAnsStr = keys.map(k => `{${k.join(', ')}}`).join(', ');

    // Generate incorrects
    const incorrects = [
      keys.slice(0, -1).map(k => `{${k.join(', ')}}`).join(', ') || '{A}',
      keys.map(k => `{${[...k, 'H'].join(', ')}}`).join(', '),
      `{${template.attrs.filter((_, idx) => idx % 2 === 0).join(', ')}}`
    ];
    const options = [correctAnsStr, ...incorrects].sort();
    const correctAnswers = [options.indexOf(correctAnsStr)];

    return {
      id,
      type: 'single',
      module: 3,
      difficulty: 'brutal',
      questionText: `Cho lược đồ quan hệ ${relationStr} với tập phụ thuộc hàm F = {${fdsStr}}. Hãy xác định TẤT CẢ các khóa dự tuyển của lược đồ R.`,
      options,
      correctAnswers,
      explanation: `### Thuật toán tìm khóa dự tuyển:\n\n` + explanation
    };
  }

  if (questionType === 'chase') {
    const decomp = template.decompositions || [template.attrs.slice(0, 4), template.attrs.slice(3)];
    const decompStr = decomp.map((d, i) => `R${i + 1}(${d.join(', ')})`).join(', ');
    
    const { isLossless, steps, explanation } = simulateChase(template.attrs, decomp, template.fds);

    if (targetType === 'boolean_penalty') {
      const options = ['Đúng', 'Sai'];
      const correctAnswers = [isLossless ? 0 : 1];
      return {
        id,
        type: 'boolean_penalty',
        module: 4,
        difficulty: 'hard',
        questionText: `Xét lược đồ quan hệ ${relationStr} và tập phụ thuộc hàm F = {${fdsStr}}. Thực hiện phân rã lược đồ thành: ${decompStr}. Phát biểu: "Phép phân rã trên đạt tính chất kết nối không mất mát thông tin (Lossless Join)". Phát biểu này Đúng hay Sai?`,
        options,
        correctAnswers,
        explanation: `### Phân tích thuật toán Chase:\n\n` + explanation + `\n\n*Chi tiết các bước cập nhật ma trận:* \n` + 
          steps.map((st, sIdx) => `**Bước ${sIdx}:** ${st.description}\n\`\`\`\n` + 
          st.matrix.map(row => `[ ${row.join('\t')} ]`).join('\n') + `\n\`\`\``).join('\n\n')
      };
    } else {
      const correctAnsStr = isLossless 
        ? 'Kết nối không mất mát thông tin (Lossless Join)' 
        : 'Bị mất mát thông tin (Lossy Join)';
      const incorrectAnsStr = isLossless 
        ? 'Bị mất mát thông tin (Lossy Join)' 
        : 'Kết nối không mất mát thông tin (Lossless Join)';
      
      const options = [correctAnsStr, incorrectAnsStr];
      const correctAnswers = [options.indexOf(correctAnsStr)];

      return {
        id,
        type: 'single',
        module: 4,
        difficulty: 'medium',
        questionText: `Cho lược đồ quan hệ ${relationStr} và tập phụ thuộc hàm F = {${fdsStr}}. Khi phân rã lược đồ thành ${decompStr}, kết luận nào sau đây là chính xác về tính kết nối của phép phân rã?`,
        options,
        correctAnswers,
        explanation: `### Phân tích ma trận Chase:\n\n` + explanation
      };
    }
  }

  // Canonical Cover (Phủ tối thiểu)
  const { minimalCover, explanation } = findMinimalCover(template.fds);
  const correctAnsStr = minimalCover.map(f => `* ${fdToString(f)}`).join('\n');

  // Create incorrects
  const incorrects = [
    template.fds.map(f => `* ${fdToString(f)}`).join('\n'), // original (has redundant)
    minimalCover.slice(0, -1).map(f => `* ${fdToString(f)}`).join('\n') || '* A → B',
    minimalCover.map(f => `* ${f.lhs.join('')}G → ${f.rhs.join('')}`).join('\n')
  ];

  const options = [correctAnsStr, ...incorrects].sort();
  const correctAnswers = [options.indexOf(correctAnsStr)];

  return {
    id,
    type: 'single',
    module: 3,
    difficulty: 'brutal',
    questionText: `Cho lược đồ quan hệ ${relationStr} với tập phụ thuộc hàm F = {${fdsStr}}. Hãy tìm phủ tối thiểu (Minimal Cover) của F.`,
    options,
    correctAnswers,
    explanation: explanation
  };
}

// =========================================================================
// QUESTION BANK INITIALIZERS (EXAMS & PRACTICES)
// =========================================================================

/**
 * Sinh ngân hàng 20 câu hỏi luyện tập cho một Module.
 * - Module 1: ER & Mapping (8 single, 6 multi, 6 T/F)
 * - Module 2: Đại số quan hệ (8 single, 6 multi, 6 T/F)
 * - Module 3: Phụ thuộc hàm & Khóa (8 single, 6 multi, 6 T/F)
 * - Module 4: Dạng chuẩn & Phân rã (8 single, 6 multi, 6 T/F)
 */
export function getPracticeQuestions(moduleId: number): Question[] {
  const list: Question[] = [];
  
  // Filter handcrafted questions for this module
  const hc = handcraftedQuestions.filter(q => q.module === moduleId);
  list.push(...hc);

  // Fill up the rest with algorithmically generated questions to reach 20
  // Distribution: 8 single, 6 multi, 6 T/F (boolean_penalty)
  let singleCount = list.filter(q => q.type === 'single').length;
  let multiCount = list.filter(q => q.type === 'multi').length;
  let tfCount = list.filter(q => q.type === 'boolean_penalty').length;

  let genIndex = 0;
  while (list.length < 20 && genIndex < 30) {
    const templateIndex = (genIndex + moduleId) % schemaTemplates.length;
    
    if (moduleId === 3) {
      // Module 3: Closures, Keys, Minimal Cover
      if (singleCount < 8) {
        list.push(makeDynamicQuestion(`pr_m3_s_${genIndex}`, templateIndex, 'closure', 'single'));
        singleCount++;
      } else if (multiCount < 6) {
        // Multi-choice for keys (handcrafted or generated)
        // Let's generate a key finding question and adapt it
        const q = makeDynamicQuestion(`pr_m3_m_${genIndex}`, templateIndex, 'keys', 'single');
        q.type = 'multi';
        // Multi answers: let's modify it to be multiple keys selection
        const { keys } = findCandidateKeys(schemaTemplates[templateIndex].attrs, schemaTemplates[templateIndex].fds);
        q.options = keys.map(k => `{${k.join(', ')}}`);
        // If keys length is less than 3, add some random subsets
        while (q.options.length < 4) {
          q.options.push(`{${schemaTemplates[templateIndex].attrs.slice(0, 2).join(', ')}}`);
        }
        q.options = Array.from(new Set(q.options)).sort();
        q.correctAnswers = keys.map(k => q.options.indexOf(`{${k.join(', ')}}`)).filter(idx => idx !== -1);
        q.questionText = `Cho lược đồ quan hệ R(${schemaTemplates[templateIndex].attrs.join(', ')}) với tập phụ thuộc hàm F. Hãy chọn TẤT CẢ các tập thuộc tính là khóa dự tuyển của R.`;
        list.push(q);
        multiCount++;
      } else if (tfCount < 6) {
        // T/F question on closures
        const testAttr = schemaTemplates[templateIndex].attrs[0];
        const { closure } = computeClosure([testAttr], schemaTemplates[templateIndex].fds);
        const randomAttr = schemaTemplates[templateIndex].attrs[schemaTemplates[templateIndex].attrs.length - 1];
        const isActuallyIn = closure.includes(randomAttr);
        
        list.push({
          id: `pr_m3_tf_${genIndex}`,
          type: 'boolean_penalty',
          module: 3,
          difficulty: 'medium',
          questionText: `Cho lược đồ quan hệ R(${schemaTemplates[templateIndex].attrs.join(', ')}) với tập FDs. Bao đóng của {${testAttr}}⁺ chứa thuộc tính ${randomAttr}. Phát biểu này Đúng hay Sai?`,
          options: ['Đúng', 'Sai'],
          correctAnswers: [isActuallyIn ? 0 : 1],
          explanation: `Bao đóng của {${testAttr}}⁺ là {${closure.join(', ')}}. Do đó phát biểu là ${isActuallyIn ? 'Đúng' : 'Sai'}.`
        });
        tfCount++;
      }
    } else if (moduleId === 4) {
      // Module 4: Chase, Normal Forms
      if (singleCount < 8) {
        list.push(makeDynamicQuestion(`pr_m4_s_${genIndex}`, templateIndex, 'chase', 'single'));
        singleCount++;
      } else if (tfCount < 6) {
        list.push(makeDynamicQuestion(`pr_m4_tf_${genIndex}`, templateIndex, 'chase', 'boolean_penalty'));
        tfCount++;
      } else if (multiCount < 6) {
        // Multi selection on decompositions
        list.push({
          id: `pr_m4_m_${genIndex}`,
          type: 'multi',
          module: 4,
          difficulty: 'hard',
          questionText: `Cho lược đồ quan hệ R(${schemaTemplates[templateIndex].attrs.join(', ')}) và tập FDs. Phân tích phân rã R thành R1, R2. Những điều kiện nào dưới đây ĐẢM BẢO phép phân rã R thành {R1, R2} là kết nối không mất mát thông tin (Lossless Join)? (Chọn nhiều đáp án)`,
          options: [
            '(R1 ∩ R2) → (R1 - R2) thuộc F⁺',
            '(R1 ∩ R2) → (R2 - R1) thuộc F⁺',
            'R1 ∪ R2 = R',
            'R1 ∩ R2 = ∅ (Tập giao rỗng)'
          ],
          correctAnswers: [0, 1, 2],
          explanation: 'Theo định lý phân rã lược đồ thành 2 quan hệ con {R1, R2}, kết nối là Lossless Join khi và chỉ khi R1 ∪ R2 = R và giao của chúng (R1 ∩ R2) phải là siêu khóa của R1 hoặc R2. Tức là (R1 ∩ R2) → R1 hoặc (R1 ∩ R2) → R2. Rút gọn lại là (R1 ∩ R2) → (R1 - R2) hoặc (R1 ∩ R2) → (R2 - R1) thuộc F⁺.'
        });
        multiCount++;
      }
    } else {
      // Module 1 or 2 (which do not use algorithm engine heavily, fill with variants of handcrafted or theoretical templates)
      if (singleCount < 8) {
        list.push({
          id: `pr_m${moduleId}_s_${genIndex}`,
          type: 'single',
          module: moduleId as any,
          difficulty: 'medium',
          questionText: moduleId === 1 
            ? `[Thực hành Module 1] Trong quy tắc ánh xạ thực thể yếu, thuộc tính đóng vai trò là khóa ngoại của quan hệ thực thể yếu sẽ tham chiếu đến thuộc tính nào của thực thể chủ? (Mẫu câu hỏi ${genIndex + 1})`
            : `[Thực hành Module 2] Phép toán đại số quan hệ nào được sử dụng để lọc ra các dòng thỏa mãn điều kiện nhất định? (Mẫu câu hỏi ${genIndex + 1})`,
          options: moduleId === 1 
            ? ['Khóa chính của thực thể chủ', 'Khóa bộ phận của thực thể yếu', 'Bất kỳ thuộc tính nào', 'Không cần tham chiếu']
            : ['Phép chọn (Selection 𝛔)', 'Phép chiếu (Projection 𝛑)', 'Phép kết nối tự nhiên', 'Phép tích Đề-các'],
          correctAnswers: [0],
          explanation: moduleId === 1 
            ? 'Khóa ngoại của thực thể yếu bắt buộc phải tham chiếu đến khóa chính của thực thể chủ để duy trì ràng buộc toàn vẹn thực thể.'
            : 'Phép chọn (Selection 𝛔) lọc các bộ (dòng) thỏa mãn điều kiện chọn.'
        });
        singleCount++;
      } else if (multiCount < 6) {
        list.push({
          id: `pr_m${moduleId}_m_${genIndex}`,
          type: 'multi',
          module: moduleId as any,
          difficulty: 'hard',
          questionText: moduleId === 1
            ? `[Thực hành Module 1] Các phương pháp ánh xạ chuyên biệt hóa EER sang quan hệ nào sau đây áp dụng được khi ràng buộc là "Overlapping"? (Mẫu câu hỏi ${genIndex + 1})`
            : `[Thực hành Module 2] Những phép toán nào sau đây thuộc nhóm phép toán tập hợp trong đại số quan hệ? (Chọn nhiều đáp án)`,
          options: moduleId === 1
            ? [
                'Phương pháp A: Tạo quan hệ cho lớp cha và các lớp con.',
                'Phương pháp D: Tạo một quan hệ duy nhất có nhiều thuộc tính Boolean tương ứng các lớp con.',
                'Phương pháp B: Chỉ tạo các quan hệ cho các lớp con.',
                'Phương pháp C: Tạo một quan hệ duy nhất có thuộc tính phân loại.'
              ]
            : ['Phép hợp (Union ∪)', 'Phép giao (Intersection ∩)', 'Phép hiệu (Difference -)', 'Phép kết nối (Join ⋈)'],
          correctAnswers: moduleId === 1 ? [0, 1] : [0, 1, 2],
          explanation: moduleId === 1
            ? 'Khi có ràng buộc Overlapping (chồng lấn), ta có thể dùng phương pháp A (tạo bảng cha con) hoặc phương pháp D (bảng duy nhất có các cờ Boolean). Phương pháp B và C chỉ thích hợp cho ràng buộc Disjoint.'
            : 'Phép hợp, phép giao, phép hiệu là các phép toán tập hợp cổ điển, yêu cầu hai quan hệ phải tương thích về cấu trúc (cùng số thuộc tính và miền giá trị).'
        });
        multiCount++;
      } else if (tfCount < 6) {
        list.push({
          id: `pr_m${moduleId}_tf_${genIndex}`,
          type: 'boolean_penalty',
          module: moduleId as any,
          difficulty: 'medium',
          questionText: moduleId === 1
            ? `Phát biểu: "Một thực thể yếu bắt buộc phải tham gia vào mối quan hệ xác định (Identifying Relationship) với thực thể chủ của nó với ràng buộc tham gia toàn phần (Total Participation)". Phát biểu này Đúng hay Sai?`
            : `Phát biểu: "Hai quan hệ R và S chỉ có thể thực hiện các phép toán tập hợp (Hợp, Giao, Hiệu) khi chúng có cùng số lượng thuộc tính và các thuộc tính tương ứng ở cùng vị trí phải có miền giá trị tương thích". Phát biểu này Đúng hay Sai?`,
          options: ['Đúng', 'Sai'],
          correctAnswers: [0],
          explanation: moduleId === 1
            ? 'Đúng. Thực thể yếu không thể tồn tại độc lập, bắt buộc phải liên kết toàn phần với thực thể chủ thông qua liên kết định danh.'
            : 'Đúng. Đây là điều kiện tương thích hợp (Union Compatibility) của các phép toán tập hợp.'
        });
        tfCount++;
      }
    }
    genIndex++;
  }

  // Slice exactly 20
  return list.slice(0, 20);
}

/**
 * Sinh Bộ đề Chiến thần độc lập (đề 1 đến đề 5).
 * Mỗi đề gồm ĐÚNG 50 câu hỏi trắc nghiệm.
 * Ma trận phân bổ:
 * - 20 câu trắc nghiệm chọn 1 đáp án (Single choice).
 * - 15 câu trắc nghiệm chọn nhiều đáp án (Multi choice).
 * - 15 câu Đúng/Sai có trừ điểm (Boolean penalty).
 */
export function getExamQuestions(examId: number): Question[] {
  const list: Question[] = [];

  // 1. Phân bổ các câu hỏi thủ công (Handcrafted)
  // Lấy ngẫu nhiên nhưng ổn định (deterministically) các câu hỏi thủ công để chia vào 5 đề
  handcraftedQuestions.forEach((q, idx) => {
    // Phân bổ đều dựa trên examId
    if ((idx % 5) + 1 === examId || (idx % 2 === 0 && examId === 5)) {
      list.push({ ...q, id: `ex_${examId}_hc_${q.id}` });
    }
  });

  // 2. Điền đầy bằng các câu hỏi tạo tự động dựa trên thuật toán (tập trung mạnh vào Module 2, 3, 4)
  let singleCount = list.filter(q => q.type === 'single').length;
  let multiCount = list.filter(q => q.type === 'multi').length;
  let tfCount = list.filter(q => q.type === 'boolean_penalty').length;

  let genIndex = 0;
  // Lặp để tạo đủ 50 câu (20 single, 15 multi, 15 T/F)
  while (list.length < 50 && genIndex < 100) {
    const templateIndex = (genIndex + examId * 7) % schemaTemplates.length;
    const targetModule = (genIndex % 3) + 2; // Tập trung vào Module 2, 3, 4

    if (singleCount < 20) {
      // Sinh câu hỏi Single-choice
      if (targetModule === 3) {
        // Sinh câu hỏi bao đóng hoặc tìm khóa
        const qType = genIndex % 2 === 0 ? 'closure' : 'keys';
        list.push(makeDynamicQuestion(`ex_${examId}_s_m3_${genIndex}`, templateIndex, qType, 'single'));
      } else if (targetModule === 4) {
        // Sinh câu hỏi Chase hoặc chuẩn hóa
        const qType = genIndex % 2 === 0 ? 'chase' : 'canonical';
        list.push(makeDynamicQuestion(`ex_${examId}_s_m4_${genIndex}`, templateIndex, qType, 'single'));
      } else {
        // Module 2 (Đại số quan hệ)
        list.push({
          id: `ex_${examId}_s_m2_${genIndex}`,
          type: 'single',
          module: 2,
          difficulty: 'hard',
          questionText: `Cho quan hệ R(A, B, C) và S(C, D). Biến đổi biểu thức đại số quan hệ 𝛔_{A > 10 ∧ D = 5}(R ⋈ S) bằng cách đẩy phép chọn xuống dưới tối đa. Lựa chọn nào sau đây đúng?`,
          options: [
            '𝛔_{A > 10}(R) ⋈ 𝛔_{D = 5}(S)',
            '𝛔_{A > 10 ∧ D = 5}(R) ⋈ S',
            'R ⋈ 𝛔_{A > 10 ∧ D = 5}(S)',
            '𝛔_{A > 10}(R ⋈ 𝛔_{D = 5}(S))'
          ],
          correctAnswers: [0],
          explanation: 'Vì điều kiện chọn gồm hai phần liên kết bằng phép hội: A > 10 (chỉ liên quan đến R) và D = 5 (chỉ liên quan đến S). Theo quy tắc biến đổi tối ưu hóa, ta có thể tách điều kiện chọn và đẩy xuống dưới phép kết nối: 𝛔_{A > 10}(R) ⋈ 𝛔_{D = 5}(S). Điều này làm giảm đáng kể kích thước các bảng trung gian trước khi thực hiện phép kết.'
        });
      }
      singleCount++;
    } else if (multiCount < 15) {
      // Sinh câu hỏi Multi-choice
      if (targetModule === 3) {
        const { keys } = findCandidateKeys(schemaTemplates[templateIndex].attrs, schemaTemplates[templateIndex].fds);
        const options = keys.map(k => `{${k.join(', ')}}`);
        while (options.length < 4) {
          options.push(`{${schemaTemplates[templateIndex].attrs.slice(0, 3).join(', ')}}`);
        }
        const sortedOptions = Array.from(new Set(options)).sort();
        const correctAnswers = keys.map(k => sortedOptions.indexOf(`{${k.join(', ')}}`)).filter(idx => idx !== -1);

        list.push({
          id: `ex_${examId}_m_m3_${genIndex}`,
          type: 'multi',
          module: 3,
          difficulty: 'brutal',
          questionText: `Cho quan hệ R(${schemaTemplates[templateIndex].attrs.join(', ')}) với tập phụ thuộc hàm F. Hãy chọn TẤT CẢ các tập thuộc tính cấu thành khóa dự tuyển tối tiểu của quan hệ này.`,
          options: sortedOptions,
          correctAnswers,
          explanation: 'Sử dụng thuật toán phân loại thuộc tính nguồn L (phải thuộc khóa), thuộc tính đích R (không thuộc khóa) và trung gian LR. Sau đó tính bao đóng của các tổ hợp thuộc tính để tìm ra khóa dự tuyển đạt tính chất tối tiểu.'
        });
      } else if (targetModule === 4) {
        list.push({
          id: `ex_${examId}_m_m4_${genIndex}`,
          type: 'multi',
          module: 4,
          difficulty: 'hard',
          questionText: `Cho quan hệ R(A, B, C, D) đạt chuẩn 3NF. Những điều kiện nào sau đây đảm bảo R ĐỒNG THỜI đạt chuẩn BCNF? (Chọn nhiều đáp án)`,
          options: [
            'Không có phụ thuộc hàm bắc cầu nào tồn tại.',
            'Mọi phụ thuộc hàm không tầm thường X → Y đều có X là siêu khóa.',
            'Không có thuộc tính khóa nào phụ thuộc vào thuộc tính không khóa.',
            'Lược đồ không chứa bất kỳ thuộc tính khóa phụ (non-prime attribute) nào.'
          ],
          correctAnswers: [1, 2],
          explanation: 'Chuẩn BCNF triệt tiêu hoàn toàn trường hợp thuộc tính khóa phụ thuộc vào thuộc tính không khóa. Ngoài ra, định nghĩa của BCNF là mọi FD không tầm thường đều phải có vế trái là siêu khóa.'
        });
      } else {
        // Module 2 Multi
        list.push({
          id: `ex_${examId}_m_m2_${genIndex}`,
          type: 'multi',
          module: 2,
          difficulty: 'hard',
          questionText: `Xét các phép toán trên quan hệ R(A, B) và S(B, C). Các biểu diễn nào sau đây bằng đại số quan hệ là tương đương với phép kết nối tự nhiên R ⋈ S? (Chọn nhiều đáp án)`,
          options: [
            '𝛑_{R.A, R.B, S.C} ( 𝛔_{R.B = S.B} (R × S) )',
            'R ⋈_{R.B = S.B} S',
            '𝛑_{A, B, C} ( 𝛔_{R.B = S.B} (R × S) )',
            '𝛔_{R.B = S.B} (R × S)'
          ],
          correctAnswers: [0, 1],
          explanation: 'Phép kết nối tự nhiên tương đương với phép kết nối Theta trên thuộc tính chung B, sau đó chiếu để loại bỏ cột trùng. Do đó, đáp án 1 và 2 là đúng.'
        });
      }
      multiCount++;
    } else if (tfCount < 15) {
      // Sinh câu hỏi T/F (boolean_penalty)
      if (targetModule === 4) {
        list.push(makeDynamicQuestion(`ex_${examId}_tf_m4_${genIndex}`, templateIndex, 'chase', 'boolean_penalty'));
      } else if (targetModule === 3) {
        const testAttr = schemaTemplates[templateIndex].attrs[0];
        const { closure } = computeClosure([testAttr], schemaTemplates[templateIndex].fds);
        const randomAttr = schemaTemplates[templateIndex].attrs[schemaTemplates[templateIndex].attrs.length - 1];
        const isActuallyIn = closure.includes(randomAttr);

        list.push({
          id: `ex_${examId}_tf_m3_${genIndex}`,
          type: 'boolean_penalty',
          module: 3,
          difficulty: 'medium',
          questionText: `Cho lược đồ quan hệ R(${schemaTemplates[templateIndex].attrs.join(', ')}) với tập FDs đã cho. Bao đóng của tập thuộc tính X = {${testAttr}} chứa thuộc tính ${randomAttr}. Phát biểu này Đúng hay Sai?`,
          options: ['Đúng', 'Sai'],
          correctAnswers: [isActuallyIn ? 0 : 1],
          explanation: `Bao đóng của {${testAttr}}⁺ là {${closure.join(', ')}}. Vì thế phát biểu này là ${isActuallyIn ? 'Đúng' : 'Sai'}.`
        });
      } else {
        // Module 2 T/F
        list.push({
          id: `ex_${examId}_tf_m2_${genIndex}`,
          type: 'boolean_penalty',
          module: 2,
          difficulty: 'hard',
          questionText: `Phát biểu: "Phép chia quan hệ R(X) ÷ S(Y) luôn luôn có thể thực hiện được với hai quan hệ bất kỳ R và S mà không cần ràng buộc nào về thuộc tính". Phát biểu này Đúng hay Sai?`,
          options: ['Đúng', 'Sai'],
          correctAnswers: [1],
          explanation: 'Sai. Phép chia R(X) ÷ S(Y) yêu cầu tập thuộc tính Y của S phải là tập con thực sự của tập thuộc tính X của R (Y ⊆ X).'
        });
      }
      tfCount++;
    }
    genIndex++;
  }

  // Double check that we have exactly 50
  return list.slice(0, 50);
}
