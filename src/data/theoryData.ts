export interface TheoryModule {
  id: number;
  title: string;
  subtitle: string;
  icon: string;
  sections: {
    title: string;
    content: string;
    examples?: {
      title: string;
      code?: string;
      description: string;
    }[];
  }[];
}

export const theoryModules: TheoryModule[] = [
  {
    id: 1,
    title: "Mô hình ER/EER & Ánh xạ Quan hệ",
    subtitle: "Thiết kế cơ sở dữ liệu ở mức quan niệm và chuyển đổi sang lược đồ quan hệ",
    icon: "Database",
    sections: [
      {
        title: "1. Ánh xạ Thực thể yếu (Weak Entity)",
        content: `Thực thể yếu là thực thể không có khóa chính riêng mà phải phụ thuộc vào một thực thể chủ (Owner Entity).
* **Quy tắc ánh xạ**:
  * Tạo một quan hệ riêng cho thực thể yếu.
  * Đưa tất cả các thuộc tính của thực thể yếu vào quan hệ này.
  * Thêm thuộc tính khóa chính của thực thể chủ làm **khóa ngoại** tham chiếu đến thực thể chủ.
  * **Khóa chính** của quan hệ thực thể yếu sẽ là sự kết hợp giữa: **Khóa chính của thực thể chủ** và **Khóa bộ phận (Partial Key)** của thực thể yếu.`,
        examples: [
          {
            title: "Ví dụ về thực thể yếu THÂN_NHÂN",
            description: "Thực thể yếu `THAN_NHAN` phụ thuộc thực thể chủ `NHAN_VIEN` qua liên kết `CO_THAN_NHAN`. Khóa bộ phận của `THAN_NHAN` là `TenTN`.\n* Ánh xạ thành bảng: `ThanNhan(MaNV, TenTN, NgaySinh, QuanHe)`\n* Trong đó `MaNV` là khóa ngoại tham chiếu đến `NhanVien(MaNV)`. Khóa chính của bảng `ThanNhan` là `(MaNV, TenTN)`."
          }
        ]
      },
      {
        title: "2. Mối quan hệ Đệ quy (Recursive Relationship)",
        content: `Là mối quan hệ giữa một thực thể với chính nó (ở các vai trò khác nhau).
* **Mối quan hệ đệ quy 1-N (ví dụ: nhân viên - người giám sát)**:
  * Được ánh xạ bằng cách thêm một thuộc tính **khóa ngoại** ngay trong bảng đó, tham chiếu đến khóa chính của chính bảng đó.
  * Tránh tạo bảng mới để tiết kiệm phép kết nối và tối ưu dung lượng.
* **Mối quan hệ đệ quy N-N (ví dụ: môn học trước - môn học sau)**:
  * Bắt buộc phải tạo thành một bảng riêng (bảng liên kết).
  * Bảng này chứa hai khóa ngoại đều tham chiếu đến khóa chính của thực thể ban đầu, đóng vai trò là hai thuộc tính khác nhau.`
      },
      {
        title: "3. Ánh xạ Thuộc tính Đa trị (Multivalued Attribute)",
        content: `Thuộc tính đa trị là thuộc tính có thể nhận nhiều giá trị đối với cùng một thực thể (ví dụ: số điện thoại, địa điểm công ty).
* **Quy tắc ánh xạ**:
  * Bắt buộc phải tách ra thành một **quan hệ mới riêng biệt**.
  * Quan hệ mới này chứa: Thuộc tính đa trị đó + Khóa chính của thực thể ban đầu (đóng vai trò khóa ngoại).
  * **Khóa chính** của quan hệ mới là toàn bộ các thuộc tính của nó.`
      },
      {
        title: "4. Ánh xạ Lớp cha / Lớp con (Superclass/Subclass - EER)",
        content: `Có 4 phương pháp chính để ánh xạ quan hệ kế thừa tùy thuộc vào ràng buộc Disjoint (Rời nhau) / Overlapping (Chồng lấp) và Total (Toàn phần) / Partial (Bộ phận):
1. **Phương pháp A (Tách bảng lớp cha & các lớp con)**: Tạo 1 bảng cho Lớp cha (chứa thuộc tính chung + khóa chính) và mỗi Lớp con tạo 1 bảng riêng (chứa thuộc tính riêng + khóa chính của lớp cha làm khóa ngoại/khóa chính). Áp dụng cho mọi loại ràng buộc.
2. **Phương pháp B (Chỉ tạo bảng cho các lớp con)**: Chỉ tạo các bảng cho Lớp con (mỗi bảng chứa cả thuộc tính chung và riêng). Chỉ áp dụng khi có ràng buộc **Total Disjoint** (mọi thực thể cha bắt buộc phải thuộc về đúng một thực thể con).
3. **Phương pháp C (Một bảng duy nhất có thuộc tính phân loại - Type Attribute)**: Tạo 1 bảng lớn chứa tất cả thuộc tính chung và riêng, thêm thuộc tính phân loại (ví dụ: \`LoaiNhanVien\`). Chỉ áp dụng khi các lớp con là **Disjoint**. Các thuộc tính riêng của lớp con khác phải nhận giá trị \`NULL\`.
4. **Phương pháp D (Một bảng duy nhất có nhiều thuộc tính Boolean)**: Tạo 1 bảng lớn chứa tất cả thuộc tính, thêm các cờ Boolean để xác định thực thể thuộc về lớp con nào (ví dụ: \`IsGiaoVien\`, \`IsNghienCuuVien\`). Áp dụng hiệu quả khi lớp con là **Overlapping**.`
      }
    ]
  },
  {
    id: 2,
    title: "Đại số Quan hệ (Relational Algebra)",
    subtitle: "Ngôn ngữ truy vấn hình thức và các phép toán trên quan hệ",
    icon: "Compass",
    sections: [
      {
        title: "1. Phép toán Cơ bản & Phép toán Phức hợp",
        content: `Các phép toán trong đại số quan hệ được chia thành 2 nhóm:
* **Phép toán cơ bản**: Phép chọn ($\\sigma$), Phép chiếu ($\\pi$), Phép đổi tên ($\\rho$), Phép hợp ($\\cup$), Phép hiệu ($-$), Phép tích Đề-các ($\\times$).
* **Phép toán phức hợp** (được định nghĩa qua phép cơ bản): Phép giao ($\\cap$), Phép kết nối ($_{\\theta}\\bowtie$), Phép kết tự nhiên ($\\bowtie$), Phép chia ($\\div$).`
      },
      {
        title: "2. Phép chia quan hệ (Division Operator - ➗)",
        content: `Phép toán $R \\div S$ được dùng để trả lời các câu hỏi chứa lượng từ toàn thể **TẤT CẢ / MỌI**.
* **Định nghĩa**: Cho $R(Y)$ và $S(Z)$ sao cho $Z \\subset Y$. Đặt $X = Y \\setminus Z$. Khi đó $R \\div S$ là một quan hệ trên tập thuộc tính $X$ chứa các bộ $x$ sao cho với mọi bộ $z \\in S$, bộ $(x, z)$ đều thuộc $R$.
* **Định nghĩa toán học qua phép toán cơ bản**:\n  $$R \\div S = \\pi_{X}(R) - \\pi_{X}((\\pi_{X}(R) \\times S) - R)$$
  * Bước 1: $\\pi_{X}(R)$ tìm tất cả các ứng viên tiềm năng vế trái.
  * Bước 2: $\\pi_{X}(R) \\times S$ tạo ra tất cả các cặp kết hợp lý tưởng.
  * Bước 3: $(...) - R$ tìm các cặp lý tưởng nhưng *thực tế không tồn tại* trong $R$ (tức là những ứng viên bị thiếu/chưa đạt đủ).
  * Bước 4: Phép trừ ngoài cùng loại bỏ các ứng viên không đạt yêu cầu để giữ lại những ai đạt *tất cả* các tiêu chuẩn của $S$.`,
        examples: [
          {
            title: "Ví dụ tìm sinh viên học TẤT CẢ các môn học",
            description: "Cho quan hệ `KetQua(MaSV, MaMH)` và `MonHoc(MaMH)`. Biểu thức tìm sinh viên học tất cả các môn:\n`KetQua` ÷ `MonHoc`"
          }
        ]
      },
      {
        title: "3. Tối ưu hóa truy vấn bằng phép biến đổi tương đương",
        content: `Mục tiêu là giảm số lượng bộ ghi nhận ở các bước trung gian bằng cách **đẩy phép chọn ($\\sigma$) và phép chiếu ($\\pi$) xuống dưới** các phép kết nối ($bowtie$) hoặc tích Đề-các ($\\times$).
* **Quy tắc đẩy phép chọn**:
  * $\\sigma_{C}(R \\times S) \\equiv R \\bowtie_{C} S$ (Chuyển tích Đề-các kèm phép chọn thành phép kết nối theta).
  * Nếu điều kiện chọn $C$ chỉ liên quan đến các thuộc tính của $R$: $\\sigma_{C}(R \\bowtie S) \\equiv \\sigma_{C}(R) \\bowtie S$.
  * Nếu điều kiện chọn $C = C_1 \\wedge C_2$ trong đó $C_1$ chỉ liên quan đến $R$ và $C_2$ chỉ liên quan đến $S$: $\\sigma_{C_1 \\wedge C_2}(R \\bowtie S) \\equiv \\sigma_{C_1}(R) \\bowtie \\sigma_{C_2}(S)$.
* **Quy tắc đẩy phép chiếu**:
  * $\\pi_{L}(R \\bowtie S) \\equiv \\pi_{L}(\\pi_{L_1}(R) \\bowtie \\pi_{L_2}(S))$ (Trong đó $L_1, L_2$ là các thuộc tính trong $L$ cộng thêm các thuộc tính tham gia vào điều kiện kết nối thuộc về $R$ và $S$).`
      }
    ]
  },
  {
    id: 3,
    title: "Phụ thuộc hàm & Khóa",
    subtitle: "Ràng buộc dữ liệu ngữ nghĩa, thuật toán tìm khóa và phủ tối thiểu",
    icon: "Key",
    sections: [
      {
        title: "1. Định nghĩa Phụ thuộc hàm (FD) & Bao đóng X⁺",
        content: `* **Phụ thuộc hàm $X \\rightarrow Y$**: Nếu hai bộ bất kỳ trong quan hệ trùng nhau trên các thuộc tính của $X$ thì chúng cũng phải trùng nhau trên các thuộc tính của $Y$.
* **Bao đóng của tập thuộc tính $X^+$**: Tập hợp tất cả các thuộc tính có thể được suy diễn logic từ $X$ thông qua hệ tiên đề Armstrong.
* **Thuật toán tính $X^+$**:
  * Khởi tạo $X^+ = X$.
  * Duyệt qua từng phụ thuộc hàm $W \\rightarrow V$ trong tập $F$. Nếu $W \\subseteq X^+$ thì cập nhật $X^+ = X^+ \\cup V$.
  * Lặp lại cho đến khi không có thuộc tính nào được thêm vào.`
      },
      {
        title: "2. Thuật toán phân loại tìm nhanh khóa dự tuyển",
        content: `Để tìm toàn bộ khóa dự tuyển mà không bị sót khóa, ta phân loại thuộc tính lược đồ $R(U)$ dưới tập phụ thuộc hàm $F$:
1. **Nhóm L (Left)**: Các thuộc tính chỉ xuất hiện ở vế trái của các phụ thuộc hàm (hoặc không xuất hiện ở vế nào).
   * **Định lý**: Nhóm L *bắt buộc* phải là tập con của mọi khóa dự tuyển.
2. **Nhóm R (Right)**: Các thuộc tính chỉ xuất hiện ở vế phải của các phụ thuộc hàm.
   * **Định lý**: Nhóm R *không bao giờ* nằm trong bất kỳ khóa dự tuyển nào.
3. **Nhóm LR (Left-Right)**: Các thuộc tính xuất hiện ở cả hai vế trái và phải.
   * Nhóm LR có thể thuộc khóa hoặc không.
* **Quy trình tìm khóa**:
  * Tính bao đóng $L^+$. Nếu $L^+ = U$, thì $L$ là **khóa dự tuyển duy nhất**.
  * Nếu $L^+ \\neq U$, ta thử kết hợp $L$ với các tập con của $LR$ (theo thứ tự số lượng phần tử tăng dần).
  * Tập kết hợp nào có bao đóng bằng $U$ và đạt tính tối tiểu (không chứa khóa nào khác nhỏ hơn) sẽ là một **khóa dự tuyển**.`
      },
      {
        title: "3. Tìm Phủ tối thiểu (Minimal Cover / Canonical Cover)",
        content: `Phủ tối thiểu của tập phụ thuộc hàm $F$ là tập $G$ tương đương với $F$ nhưng không chứa thông tin dư thừa.
* **Quy trình 3 bước**:
  1. **Bước 1**: Đưa vế phải về đơn thuộc tính. Phân rã tất cả các FD dạng $X \\rightarrow \{A_1, A_2\}$ thành $X \\rightarrow A_1$ và $X \\rightarrow A_2$.
  2. **Bước 2**: Loại bỏ thuộc tính dư thừa ở vế trái (Left-Reduction). Với mỗi FD $X \\rightarrow A$, xét từng $B \\in X$. Nếu $A \\in (X \\setminus \{B\})^+_F$ thì loại bỏ $B$ khỏi vế trái của FD đó.
  3. **Bước 3**: Loại bỏ các phụ thuộc hàm dư thừa. Xét từng FD $X \\rightarrow A$ trong tập hiện tại. Nếu $A \\in X^+_{F \\setminus \{X \\rightarrow A\}}$ thì loại bỏ hoàn toàn FD $X \\rightarrow A$.`
      }
    ]
  },
  {
    id: 4,
    title: "Dạng chuẩn & Phân rã dữ liệu",
    subtitle: "Chuẩn hóa dữ liệu chống dư thừa, thuật toán Chase và bảo toàn phụ thuộc hàm",
    icon: "Layers",
    sections: [
      {
        title: "1. So sánh Dạng chuẩn 3NF và BCNF",
        content: `Một quan hệ đạt dạng chuẩn giúp giảm thiểu dư thừa dữ liệu và loại bỏ các dị thường thêm, xóa, sửa.
* **Dạng chuẩn 3 (3NF)**: Một lược đồ quan hệ $R$ đạt chuẩn 3NF nếu với mọi phụ thuộc hàm loại $X \\rightarrow A$ trong $F^+$ (với $A \\notin X$), một trong hai điều kiện sau xảy ra:
  1. $X$ là một siêu khóa của $R$.
  2. $A$ là thuộc tính khóa (Prime Attribute - nằm trong một khóa dự tuyển nào đó).
* **Dạng chuẩn Boyce-Codd (BCNF)**: Một lược đồ quan hệ $R$ đạt chuẩn BCNF nếu với mọi phụ thuộc hàm loại $X \\rightarrow A$ trong $F^+$ (với $A \\notin X$), điều kiện sau xảy ra:
  * $X$ bắt buộc phải là một siêu khóa của $R$.
* **So sánh**: BCNF nghiêm ngặt hơn 3NF. Ranh giới nằm ở điều kiện số 2 của 3NF. Nếu vế phải $A$ là thuộc tính khóa nhưng vế trái $X$ không phải siêu khóa, lược đồ đạt 3NF nhưng **vi phạm BCNF**.`
      },
      {
        title: "2. Kiểm tra Kết nối không mất mát thông tin (Lossless Join - Chase)",
        content: `Phép phân rã lược đồ $R$ thành các lược đồ $R_1, R_2, ..., R_k$ là Lossless Join nếu dữ liệu sau khi kết nối tự nhiên các bảng con trùng khớp hoàn toàn với bảng gốc (không sinh ra bộ giả).
* **Thuật toán ma trận Chase**:
  * Tạo ma trận gồm $k$ dòng (ứng với $R_i$) và $n$ cột (ứng với các thuộc tính $A_j$).
  * Điền $a_j$ vào ô $(i, j)$ nếu $A_j \\in R_i$, ngược lại điền $b_{ij}$.
  * Lặp lại việc áp dụng các phụ thuộc hàm $X \\rightarrow Y$ trong $F$: Nếu các dòng có cùng giá trị trên các cột thuộc $X$, ta đồng nhất giá trị trên các cột thuộc $Y$ của các dòng đó (ưu tiên giữ lại $a_j$ thay vì $b_{ij}$).
  * Nếu sau các bước biến đổi, có ít nhất một dòng trong ma trận chứa toàn bộ ký hiệu dạng $a$ ($a_1, a_2, ..., a_n$), phép phân rã đạt **Lossless Join**. Ngược lại là Lossy Join.`
      },
      {
        title: "3. Kiểm tra Bảo toàn phụ thuộc hàm (Dependency Preservation)",
        content: `Một phép phân rã lược đồ $R$ với tập FDs $F$ thành $R_1, R_2, ..., R_k$ bảo toàn phụ thuộc hàm nếu tập hợp các phụ thuộc hàm chiếu trên các lược đồ con tương đương logic với $F$:
  $$(F_1 \\cup F_2 \\cup ... \\cup F_k)^+ = F^+$$
* **Thuật toán kiểm tra cho từng FD $X \\rightarrow Y$ trong $F$**:
  * Khởi tạo $result = X$.
  * Lặp qua từng lược đồ con $R_i$: tính $t = (result \\cap R_i)^+$ dưới tập $F$, sau đó cập nhật $result = result \\cup (t \\cap R_i)$.
  * Nếu sau khi lặp lại đến khi hội tụ, $Y \\subseteq result$, thì phụ thuộc hàm $X \\rightarrow Y$ được bảo toàn.
  * Nếu mọi phụ thuộc hàm trong $F$ đều được bảo toàn thì phép phân rã bảo toàn phụ thuộc hàm.`
      }
    ]
  }
];
