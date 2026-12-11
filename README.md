# Website: Matrix Universe

Website tĩnh gồm **7 trang**, viết bằng **HTML + CSS + một chút JavaScript**. Không cần cài framework, không cần máy chủ. Công thức ma trận được hiển thị bằng **MathJax**, còn video thì nhúng từ **YouTube** hoặc **Google Drive**.

| # | Trang | Tên file |
|---|---|---|
| 1 | Trang chủ | `index.html` |
| 2 | Các loại ma trận | `cac-loai-ma-tran.html` |
| 3 | Phép toán ma trận | `phep-toan.html` |
| 4 | Ứng dụng trong kinh tế | `ung-dung-kinh-te.html` |
| 5 | Phòng thí nghiệm quy hoạch | `phong-thi-nghiem.html` |
| 6 | Kho lưu trữ | `kho-luu-tru.html` |
| 7 | Tổng kết và lời cảm ơn | `tong-ket.html` |

---

## 1. Cấu trúc thư mục

```
web-ma-tran/
├── README.md                    ← file hướng dẫn này
├── index.html                   ← 1. Trang chủ
├── cac-loai-ma-tran.html        ← 2. Các loại ma trận
├── phep-toan.html               ← 3. Phép toán ma trận
├── ung-dung-kinh-te.html        ← 4. Ứng dụng trong kinh tế
├── phong-thi-nghiem.html        ← 5. Phòng thí nghiệm quy hoạch
├── kho-luu-tru.html             ← 6. Kho lưu trữ
├── tong-ket.html                ← 7. Tổng kết & lời cảm ơn
│
├── css/
│   └── style.css                ← giao diện dùng chung cho cả 7 trang
│
├── js/
│   └── main.js                  ← tô sáng menu trang đang mở, nút menu trên điện thoại
│
└── assets/
    ├── images/
    │   ├── banner.jpg           ← ảnh banner trang chủ (khoảng 1600×500 px)
    │   ├── thanh-vien-1.jpg     ← ảnh thành viên 1 (ảnh vuông, ví dụ 400×400 px)
    │   ├── thanh-vien-2.jpg     ← ảnh thành viên 2
    │   └── favicon.png          ← biểu tượng trên tab trình duyệt (không bắt buộc)
    ├── videos/                  ← chỉ dùng nếu để video ngay trong máy (file .mp4)
    └── files/
        ├── excel/               ← các file .xlsx (bài tính ma trận, input–output…)
        └── tai-lieu/            ← các file .pdf, .docx (slide, báo cáo, giáo trình)
```

> **Quy tắc đặt tên file:** viết thường, không dấu, không có khoảng trắng, nối các chữ bằng dấu gạch ngang `-`.
> Ví dụ: `thanh-vien-1.jpg` ✔ còn `Thành viên 1.JPG` ✘ (khi đưa lên mạng sẽ hay bị lỗi không hiện ảnh).

---

## 2. Chuẩn bị (bước 0)

1. Cài **Visual Studio Code**: https://code.visualstudio.com
2. Trong VS Code, mở tab *Extensions* (Ctrl+Shift+X), tìm và cài **Live Server** (tác giả Ritwick Dey).
3. Tạo thư mục `web-ma-tran` cùng các thư mục con như mục 1. Sau đó vào VS Code chọn *File → Open Folder…* và mở thư mục này.
4. Chuẩn bị nội dung trước:
   - Video: tải lên YouTube (chọn chế độ *Không công khai/Unlisted* nếu không muốn ai cũng tìm thấy), rồi chép link.
   - Ảnh: banner và ảnh 2 thành viên.
   - Tài liệu: các file Excel, PDF.

---

## 3. Các bước làm

### Bước 1. Tạo khung chung cho mọi trang

Trang nào cũng có **cùng phần đầu (menu)** và **cùng phần chân (footer)**, chỉ khác nhau phần `<main>`. Làm xong `index.html` thì chỉ cần **sao chép file đó** cho 6 trang còn lại rồi thay phần `<main>`.

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Trang chủ | Ma trận & Ứng dụng</title>
  <link rel="icon" href="assets/images/favicon.png">
  <link rel="stylesheet" href="css/style.css">

  <!-- MathJax: hiển thị công thức ma trận viết bằng LaTeX -->
  <script>
    window.MathJax = { tex: { inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']] } };
  </script>
  <script defer src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
</head>
<body>

  <!-- ===== MENU (giống hệt nhau ở cả 7 trang) ===== -->
  <header class="site-header">
    <a class="logo" href="index.html">MA TRẬN</a>
    <button class="menu-toggle" aria-label="Mở menu">☰</button>
    <nav class="nav">
      <a href="index.html">Trang chủ</a>
      <a href="cac-loai-ma-tran.html">Các loại ma trận</a>
      <a href="phep-toan.html">Phép toán</a>
      <a href="ung-dung-kinh-te.html">Ứng dụng kinh tế</a>
      <a href="phong-thi-nghiem.html">Phòng thí nghiệm</a>
      <a href="kho-luu-tru.html">Kho lưu trữ</a>
      <a href="tong-ket.html">Tổng kết</a>
    </nav>
  </header>

  <main class="container">
    <!-- NỘI DUNG RIÊNG CỦA TỪNG TRANG ĐẶT Ở ĐÂY -->
  </main>

  <!-- ===== CHÂN TRANG ===== -->
  <footer class="site-footer">
    <p>© 2026 · Nhóm thực hiện · Trường Đại học Luật TP.HCM</p>
  </footer>

  <script src="js/main.js"></script>
</body>
</html>
```

Ở mỗi trang, nhớ đổi dòng `<title>` cho khớp với tên trang.

---

### Bước 2. Viết file `css/style.css`

```css
/* ===== Màu sắc & phông chữ dùng chung ===== */
:root {
  --primary: #1e3a8a;      /* xanh đậm */
  --accent:  #f59e0b;      /* vàng cam */
  --bg:      #f8fafc;
  --card:    #ffffff;
  --text:    #1f2937;
  --muted:   #6b7280;
  --radius:  12px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Segoe UI", Arial, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
img { max-width: 100%; display: block; }
a { color: var(--primary); }

/* ===== Menu ===== */
.site-header { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between;
  padding: 12px 24px; background: var(--primary); }
.logo { color: #fff; font-weight: 700; font-size: 1.2rem; text-decoration: none; }
.nav { display: flex; gap: 18px; flex-wrap: wrap; }
.nav a { color: #e0e7ff; text-decoration: none; padding: 4px 0; border-bottom: 2px solid transparent; }
.nav a:hover, .nav a.active { color: #fff; border-bottom-color: var(--accent); }
.menu-toggle { display: none; background: none; border: 0; color: #fff; font-size: 1.6rem; cursor: pointer; }

/* ===== Bố cục chung ===== */
.container { max-width: 1100px; margin: 0 auto; padding: 32px 20px; }
section { margin-bottom: 48px; }
h1 { font-size: 2rem; color: var(--primary); margin-bottom: 12px; }
h2 { font-size: 1.5rem; color: var(--primary); margin-bottom: 16px; border-left: 5px solid var(--accent); padding-left: 10px; }
h3 { font-size: 1.15rem; margin-bottom: 8px; }
p  { margin-bottom: 12px; }

/* ===== Lưới các ô (card) ===== */
.grid   { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
.grid-2 { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); }
.card { background: var(--card); border-radius: var(--radius); padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,.06); }

/* ===== Banner trang chủ ===== */
.banner { min-height: 360px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center;
  color: #fff; padding: 40px 20px;
  background: linear-gradient(rgba(30,58,138,.75), rgba(30,58,138,.75)), url("../assets/images/banner.jpg") center/cover; }
.banner h1 { color: #fff; font-size: 2.6rem; }

/* ===== Ô video tỉ lệ 16:9 ===== */
.video-box { position: relative; width: 100%; aspect-ratio: 16 / 9; background: #e5e7eb; border-radius: var(--radius); overflow: hidden; }
.video-box iframe, .video-box video { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.video-box .placeholder { position: absolute; inset: 0; display: grid; place-items: center; color: var(--muted); }

/* ===== Ô thành viên ===== */
.member { text-align: center; }
.member img, .member .avatar-empty { width: 180px; height: 180px; object-fit: cover; border-radius: 50%; margin: 0 auto 12px; background: #e5e7eb; }
.member .source { font-size: .85rem; color: var(--muted); font-style: italic; }

/* ===== Ma trận ===== */
.matrix-card { overflow-x: auto; }            /* ma trận lớn tự cuộn ngang trên điện thoại */
.note { font-size: .95rem; color: var(--muted); }

/* ===== Ô liên kết trong kho lưu trữ ===== */
.link-card { display: block; text-decoration: none; color: inherit; transition: transform .15s; }
.link-card:hover { transform: translateY(-4px); }
.link-card .icon { font-size: 2rem; }

/* ===== Chân trang ===== */
.site-footer { text-align: center; padding: 20px; background: var(--primary); color: #c7d2fe; font-size: .9rem; }

/* ===== Điện thoại ===== */
@media (max-width: 760px) {
  .menu-toggle { display: block; }
  .nav { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; gap: 0; background: var(--primary); padding: 8px 24px; }
  .nav.open { display: flex; }
  .nav a { padding: 10px 0; }
  .banner h1 { font-size: 1.8rem; }
}
```

---

### Bước 3. Viết file `js/main.js`

```js
// Tô sáng mục menu của trang đang mở
const current = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav a").forEach(a => {
  if (a.getAttribute("href") === current) a.classList.add("active");
});

// Nút ☰ trên điện thoại
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
toggle?.addEventListener("click", () => nav.classList.toggle("open"));
```

---

### Bước 4. Cách nhúng một ô video (dùng cho mọi trang)

**Trường hợp A: video trên YouTube** (nên dùng cách này)

1. Mở video trên YouTube, bấm **Chia sẻ → Nhúng**, rồi chép phần link nằm trong `src="..."`. Link có dạng `https://www.youtube.com/embed/MÃ_VIDEO`.
2. Dán link đó vào khung sau:

```html
<div class="video-box">
  <iframe src="https://www.youtube.com/embed/MÃ_VIDEO" title="Tên video" allowfullscreen></iframe>
</div>
```

**Trường hợp B: video trên Google Drive.** Chia sẻ file ở chế độ *Bất kỳ ai có đường liên kết*, sau đó đổi đuôi link từ `/view` thành `/preview`:

```html
<div class="video-box">
  <iframe src="https://drive.google.com/file/d/ID_FILE/preview" allow="autoplay" allowfullscreen></iframe>
</div>
```

**Trường hợp C: file .mp4 để trong thư mục `assets/videos/`.** Cách này chỉ hợp với file nhỏ, vì GitHub giới hạn mỗi file 100 MB.

```html
<div class="video-box">
  <video src="assets/videos/gioi-thieu.mp4" controls></video>
</div>
```

**Khi chưa có video**, đặt ô trống giữ chỗ trước:

```html
<div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
```

---

### Bước 5. Trang 1: Trang chủ (`index.html`)

Thay phần `<main class="container">…</main>` trong khung ở Bước 1. Vì banner cần tràn hết chiều ngang, hãy đặt banner **phía trên** thẻ `<main>`:

```html
<!-- Banner: đặt ngay sau </header> -->
<section class="banner">
  <h1>MA TRẬN VÀ ỨNG DỤNG TRONG KINH TẾ</h1>
  <p>Từ khái niệm cơ bản đến mô hình cân bằng thị trường và Input–Output</p>
</section>

<main class="container">

  <!-- Giới thiệu -->
  <section>
    <h2>Giới thiệu</h2>
    <p>Website trình bày các khái niệm về ma trận, các phép toán trên ma trận
       và ứng dụng của ma trận trong việc giải các bài toán kinh tế…</p>
  </section>

  <!-- Video giới thiệu -->
  <section>
    <h2>Video giới thiệu</h2>
    <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
  </section>

  <!-- Nhóm thực hiện: 2 ô -->
  <section>
    <h2>Nhóm thực hiện</h2>
    <div class="grid-2">
      <div class="card member">
        <img src="assets/images/thanh-vien-1.jpg" alt="Ảnh thành viên 1">
        <h3>Họ và tên: ……………</h3>
        <p>MSSV: ……………</p>
        <p class="source">Nguồn ảnh: </p>
      </div>
      <div class="card member">
        <img src="assets/images/thanh-vien-2.jpg" alt="Ảnh thành viên 2">
        <h3>Họ và tên: ……………</h3>
        <p>MSSV: ……………</p>
        <p class="source">Nguồn ảnh: </p>
      </div>
    </div>
  </section>

</main>
```

> Khi chưa có ảnh thành viên, thay thẻ `<img …>` bằng `<div class="avatar-empty"></div>` để hiện một ô tròn màu xám.

---

### Bước 6. Trang 2: Các loại ma trận (`cac-loai-ma-tran.html`)

Công thức được viết bằng LaTeX đặt giữa `\[ … \]`, và MathJax (đã gắn ở Bước 1) sẽ tự hiển thị thành ma trận.

```html
<main class="container">
  <h1>Các loại ma trận</h1>

  <!-- ===== Dạng tổng quát ===== -->
  <section>
    <h2>Ma trận dạng tổng quát</h2>
    <div class="grid-2">
      <div class="card matrix-card">
        <h3>Ma trận cỡ 3 × 4</h3>
        \[
        A = \begin{pmatrix}
        a_{11} & a_{12} & a_{13} & a_{14} \\
        a_{21} & a_{22} & a_{23} & a_{24} \\
        a_{31} & a_{32} & a_{33} & a_{34}
        \end{pmatrix}
        \]
        <p class="note">3 hàng, 4 cột. \(a_{ij}\) là phần tử nằm ở hàng i, cột j.</p>
      </div>
      <div class="card matrix-card">
        <h3>Ma trận cỡ 5 × 5</h3>
        \[
        B = \begin{pmatrix}
        b_{11} & b_{12} & b_{13} & b_{14} & b_{15} \\
        b_{21} & b_{22} & b_{23} & b_{24} & b_{25} \\
        b_{31} & b_{32} & b_{33} & b_{34} & b_{35} \\
        b_{41} & b_{42} & b_{43} & b_{44} & b_{45} \\
        b_{51} & b_{52} & b_{53} & b_{54} & b_{55}
        \end{pmatrix}
        \]
        <p class="note">Số hàng bằng số cột nên đây là ma trận vuông cấp 5.</p>
      </div>
    </div>
  </section>

  <!-- ===== 6 dạng đặc biệt ===== -->
  <section>
    <h2>Các dạng ma trận đặc biệt</h2>
    <div class="grid">

      <div class="card matrix-card">
        <h3>1. Ma trận hàng</h3>
        <p class="note">Chỉ có 1 hàng (cỡ 1 × n).</p>
        \[ \begin{pmatrix} 2 & -1 & 5 & 0 \end{pmatrix} \]
      </div>

      <div class="card matrix-card">
        <h3>2. Ma trận cột</h3>
        <p class="note">Chỉ có 1 cột (cỡ m × 1).</p>
        \[ \begin{pmatrix} 3 \\ 7 \\ -2 \end{pmatrix} \]
      </div>

      <div class="card matrix-card">
        <h3>3. Ma trận vuông</h3>
        <p class="note">Số hàng = số cột (cấp n).</p>
        \[ \begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 9 \end{pmatrix} \]
      </div>

      <div class="card matrix-card">
        <h3>4. Ma trận không</h3>
        <p class="note">Mọi phần tử đều bằng 0. Ký hiệu O.</p>
        \[ O = \begin{pmatrix} 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix} \]
      </div>

      <div class="card matrix-card">
        <h3>5. Ma trận đơn vị</h3>
        <p class="note">Là ma trận vuông, các phần tử trên đường chéo chính bằng 1, các phần tử còn lại bằng 0. Ký hiệu I.</p>
        \[ I_3 = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix} \]
      </div>

      <div class="card matrix-card">
        <h3>6. Ma trận đường chéo</h3>
        <p class="note">Là ma trận vuông, mọi phần tử nằm ngoài đường chéo chính đều bằng 0.</p>
        \[ D = \begin{pmatrix} 2 & 0 & 0 \\ 0 & -5 & 0 \\ 0 & 0 & 7 \end{pmatrix} \]
      </div>

    </div>
  </section>
</main>
```

---

### Bước 7. Trang 3: Phép toán ma trận (`phep-toan.html`)

Có **7 ô video**, mỗi phép toán một ô. Ô nào cũng theo đúng mẫu dưới đây, chỉ cần đổi tên phép toán, công thức và link video.

```html
<main class="container">
  <h1>Phép toán ma trận</h1>
  <div class="grid-2">

    <div class="card">
      <h3>1. Cộng hai ma trận</h3>
      <p class="note">Hai ma trận phải cùng cỡ. \( (A+B)_{ij} = a_{ij} + b_{ij} \)</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>2. Trừ hai ma trận</h3>
      <p class="note">\( (A-B)_{ij} = a_{ij} - b_{ij} \)</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>3. Nhân ma trận với một số</h3>
      <p class="note">\( (kA)_{ij} = k \cdot a_{ij} \)</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>4. Nhân hai ma trận</h3>
      <p class="note">Điều kiện: số cột của A bằng số hàng của B. \( (AB)_{ij} = \sum_k a_{ik} b_{kj} \)</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>5. Ma trận chuyển vị</h3>
      <p class="note">Đổi hàng thành cột: \( (A^T)_{ij} = a_{ji} \)</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>6. Định thức</h3>
      <p class="note">Chỉ tính được với ma trận vuông. Ví dụ cấp 2: \( \det A = ad - bc \)</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>7. Ma trận nghịch đảo</h3>
      <p class="note">Tồn tại khi \( \det A \neq 0 \). Khi đó \( A^{-1} = \frac{1}{\det A}\, C^T \), với C là ma trận phần bù đại số.</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

  </div>
</main>
```

---

### Bước 8. Trang 4: Ứng dụng trong kinh tế (`ung-dung-kinh-te.html`)

```html
<main class="container">
  <h1>Ứng dụng trong kinh tế</h1>
  <div class="grid">

    <div class="card">
      <h3>1. Giải hệ phương trình tuyến tính</h3>
      <p class="note">Viết hệ dưới dạng \( AX = B \), suy ra \( X = A^{-1}B \) (hoặc dùng quy tắc Cramer).</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>2. Mô hình cân bằng thị trường</h3>
      <p class="note">Cho cung bằng cầu \( Q_s = Q_d \) ở từng mặt hàng để tìm giá và lượng cân bằng.</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

    <div class="card">
      <h3>3. Mô hình Input–Output (Leontief)</h3>
      <p class="note">\( X = (I - A)^{-1} D \). Trong đó A là ma trận hệ số kỹ thuật, D là cầu cuối cùng.</p>
      <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
    </div>

  </div>
</main>
```

---

### Bước 9. Trang 5: Phòng thí nghiệm quy hoạch (`phong-thi-nghiem.html`)

Trang này có 1 ô video, nội dung tùy nhóm chọn. Gợi ý: một bài **quy hoạch tuyến tính**, như tối đa hóa lợi nhuận hoặc tối thiểu hóa chi phí, giải bằng **Excel Solver**.

```html
<main class="container">
  <h1>Phòng thí nghiệm quy hoạch</h1>
  <section>
    <p>Mô tả bài toán: …………… (ví dụ: doanh nghiệp sản xuất 2 sản phẩm, tìm phương án cho lợi nhuận lớn nhất).</p>
    <div class="video-box"><div class="placeholder">🎬 Video đang cập nhật</div></div>
  </section>
</main>
```

---

### Bước 10. Trang 6: Kho lưu trữ (`kho-luu-tru.html`)

Trang này gồm 3 nhóm ô liên kết. Mỗi ô là một thẻ `<a>`, và thuộc tính `download` giúp người xem tải file về máy.

```html
<main class="container">
  <h1>Kho lưu trữ</h1>

  <section>
    <h2>📊 File Excel</h2>
    <div class="grid">
      <a class="card link-card" href="assets/files/excel/phep-toan-ma-tran.xlsx" download>
        <div class="icon">📊</div><h3>Bảng tính phép toán ma trận</h3><p class="note">.xlsx</p>
      </a>
      <a class="card link-card" href="assets/files/excel/input-output.xlsx" download>
        <div class="icon">📊</div><h3>Mô hình Input–Output</h3><p class="note">.xlsx</p>
      </a>
    </div>
  </section>

  <section>
    <h2>📄 Tài liệu</h2>
    <div class="grid">
      <a class="card link-card" href="assets/files/tai-lieu/bao-cao.pdf" target="_blank">
        <div class="icon">📄</div><h3>Báo cáo nhóm</h3><p class="note">.pdf</p>
      </a>
      <a class="card link-card" href="assets/files/tai-lieu/slide.pdf" target="_blank">
        <div class="icon">📑</div><h3>Slide thuyết trình</h3><p class="note">.pdf</p>
      </a>
    </div>
  </section>

  <section>
    <h2>🎬 Danh sách video</h2>
    <div class="grid">
      <a class="card link-card" href="https://www.youtube.com/playlist?list=MÃ_PLAYLIST" target="_blank">
        <div class="icon">▶️</div><h3>Toàn bộ video (YouTube playlist)</h3>
      </a>
      <a class="card link-card" href="phep-toan.html">
        <div class="icon">🧮</div><h3>Video phép toán ma trận</h3>
      </a>
      <a class="card link-card" href="ung-dung-kinh-te.html">
        <div class="icon">📈</div><h3>Video ứng dụng kinh tế</h3>
      </a>
    </div>
  </section>
</main>
```

---

### Bước 11. Trang 7: Tổng kết và lời cảm ơn (`tong-ket.html`)

```html
<main class="container">
  <h1>Tổng kết</h1>
  <section class="card">
    <h2>Những nội dung đã trình bày</h2>
    <ul style="padding-left:20px">
      <li>Khái niệm và các loại ma trận</li>
      <li>7 phép toán cơ bản trên ma trận</li>
      <li>Ứng dụng: hệ phương trình, cân bằng thị trường, mô hình Input–Output</li>
      <li>Thực hành quy hoạch</li>
    </ul>
  </section>

  <section class="card">
    <h2>Lời cảm ơn</h2>
    <p>Nhóm xin chân thành cảm ơn Thầy/Cô …………… đã hướng dẫn và tạo điều kiện để nhóm hoàn thành đề tài…</p>
  </section>

  <section class="card">
    <h2>Tài liệu tham khảo</h2>
    <ol style="padding-left:20px">
      <li>……………</li>
    </ol>
  </section>
</main>
```

---

### Bước 12. Chạy thử trên máy

1. Trong VS Code, bấm chuột phải vào `index.html` rồi chọn **Open with Live Server**.
2. Trình duyệt sẽ tự mở trang `http://127.0.0.1:5500/index.html`.
3. Kiểm tra lần lượt các mục:
   - [ ] Bấm qua đủ 7 mục trên menu, không trang nào bị lỗi.
   - [ ] Công thức ma trận hiển thị đẹp, không còn chữ `\begin{pmatrix}`. Nếu vẫn thấy chữ này, kiểm tra lại kết nối mạng, vì MathJax tải từ Internet.
   - [ ] Ảnh banner và ảnh thành viên hiện đúng.
   - [ ] Video phát được.
   - [ ] Các ô trong Kho lưu trữ mở hoặc tải được file.
   - [ ] Thu nhỏ cửa sổ trình duyệt (hoặc bấm F12 rồi chọn biểu tượng điện thoại) để xem trên điện thoại: menu chuyển thành nút ☰.

---

### Bước 13. Đưa website lên mạng (miễn phí)

**Cách 1: Netlify Drop** (nhanh nhất, không cần tài khoản GitHub)
1. Vào https://app.netlify.com/drop
2. Kéo thả **cả thư mục** `web-ma-tran` vào trang.
3. Chờ vài giây là có link dạng `https://ten-ngau-nhien.netlify.app`. Có thể đổi tên link trong phần *Site settings*.

**Cách 2: GitHub Pages**
1. Tạo tài khoản GitHub, rồi tạo repository mới (ví dụ `web-ma-tran`) ở chế độ **Public**.
2. Bấm **Add file → Upload files**, kéo toàn bộ *nội dung bên trong* thư mục vào, rồi bấm **Commit changes**.
3. Vào **Settings → Pages**, phần *Source* chọn **Deploy from a branch**, branch `main`, thư mục `/ (root)`, rồi bấm **Save**.
4. Sau 1–2 phút, website có địa chỉ `https://ten-tai-khoan.github.io/web-ma-tran/`.

> ⚠ File `index.html` phải nằm **ngay trong thư mục gốc**, không nằm trong thư mục con. Nếu không, khi mở link sẽ gặp lỗi 404.

---

## 4. Lỗi hay gặp

| Hiện tượng | Nguyên nhân | Cách sửa |
|---|---|---|
| Ảnh không hiện | Sai tên hoặc sai đường dẫn file, sai chữ hoa/thường (`.JPG` khác `.jpg`) | Đổi tên file theo đúng quy tắc ở mục 1 |
| Video báo "Video không khả dụng" | Dán link `watch?v=` thay vì link `embed/` | Lấy link trong *Chia sẻ → Nhúng* (Bước 4) |
| Video Google Drive không phát | File chưa chia sẻ công khai, hoặc vẫn dùng đuôi `/view` | Chia sẻ "Bất kỳ ai có đường liên kết", đổi đuôi thành `/preview` |
| Công thức hiện nguyên văn `\[ … \]` | Thiếu đoạn script MathJax trong `<head>` | Chép lại phần `<head>` ở Bước 1 |
| Menu không đổi màu khi đang ở trang đó | Thiếu dòng `<script src="js/main.js">` | Thêm dòng này ngay trước `</body>` |
| Giao diện trơn, không có màu | Sai đường dẫn tới `css/style.css` | Kiểm tra thư mục `css` có nằm cùng cấp với các file `.html` không |

---

## 5. Danh sách việc cần làm

- [ ] Tạo thư mục theo mục 1
- [ ] Viết `style.css` và `main.js`
- [ ] Làm `index.html`, rồi sao chép thành 6 trang còn lại
- [ ] Điền nội dung từng trang (Bước 5 đến Bước 11)
- [ ] Gắn 1 + 7 + 3 + 1 = **12 video**
- [ ] Bỏ ảnh banner và ảnh 2 thành viên vào; điền họ tên, MSSV, nguồn ảnh
- [ ] Bỏ file Excel và tài liệu vào `assets/files/`
- [ ] Chạy thử bằng Live Server (Bước 12)
- [ ] Đưa lên Netlify hoặc GitHub Pages (Bước 13)
