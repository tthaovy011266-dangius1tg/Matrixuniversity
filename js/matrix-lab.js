/**
 * matrix-lab.js
 * Các công cụ tính toán và mô phỏng tương tác cho website "Ma trận & Ứng dụng trong Kinh tế":
 * 1. Khám phá & nhận diện các loại ma trận (cac-loai-ma-tran.html)
 * 2. Máy tính 7 phép toán ma trận (phep-toan.html)
 * 3. 3 mô hình ứng dụng kinh tế (ung-dung-kinh-te.html)
 * 4. Phòng thí nghiệm quy hoạch tuyến tính 2 biến + đồ thị (phong-thi-nghiem.html)
 * 5. Trắc nghiệm ôn tập nhanh (tong-ket.html)
 */

(function () {
  "use strict";

  const EPS = 1e-8;

  /* ================= TIỆN ÍCH CHUNG ================= */

  function cleanZero(val) {
    return Math.abs(val) < EPS ? 0 : val;
  }

  function fmt(val, digits = 4) {
    const v = cleanZero(Number(val));
    if (!Number.isFinite(v)) return "NaN";
    if (Math.abs(v - Math.round(v)) < 1e-7) {
      return String(Math.round(v));
    }
    return Number(v.toFixed(digits)).toString();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderHtmlMatrix(M, label = "") {
    const rows = M.length;
    const cols = rows > 0 ? M[0].length : 0;
    let html = `<span class="html-matrix-wrap">`;
    if (label) {
      html += `<strong>${escapeHtml(label)} =</strong>`;
    }
    html += `<span class="html-matrix" style="grid-template-columns: repeat(${cols}, minmax(34px, auto));">`;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        html += `<span>${fmt(M[i][j])}</span>`;
      }
    }
    html += `</span></span>`;
    return html;
  }

  function buildEditableGrid(container, rows, cols, initialValues) {
    container.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "matrix-grid";
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const input = document.createElement("input");
        input.type = "number";
        input.step = "any";
        input.className = "matrix-cell";
        input.dataset.r = String(i);
        input.dataset.c = String(j);
        input.setAttribute("aria-label", `Phần tử hàng ${i + 1} cột ${j + 1}`);
        const val =
          initialValues && initialValues[i] && initialValues[i][j] !== undefined
            ? initialValues[i][j]
            : i === j
              ? 1
              : 0;
        input.value = String(val);
        grid.appendChild(input);
      }
    }
    container.appendChild(grid);
  }

  function readGrid(container, rows, cols) {
    const M = Array.from({ length: rows }, () => Array(cols).fill(0));
    container.querySelectorAll(".matrix-cell").forEach(inp => {
      const r = Number(inp.dataset.r);
      const c = Number(inp.dataset.c);
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        const parsed = parseFloat(inp.value);
        M[r][c] = Number.isFinite(parsed) ? parsed : 0;
      }
    });
    return M;
  }

  /* ================= ĐẠI SỐ TUYẾN TÍNH ================= */

  function cloneMatrix(M) {
    return M.map(row => row.slice());
  }

  function addMat(A, B, sign = 1) {
    return A.map((row, i) => row.map((v, j) => cleanZero(v + sign * B[i][j])));
  }

  function scaleMat(A, k) {
    return A.map(row => row.map(v => cleanZero(v * k)));
  }

  function mulMat(A, B) {
    const m = A.length;
    const p = A[0].length;
    const n = B[0].length;
    const C = Array.from({ length: m }, () => Array(n).fill(0));
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        let sum = 0;
        for (let k = 0; k < p; k++) {
          sum += A[i][k] * B[k][j];
        }
        C[i][j] = cleanZero(sum);
      }
    }
    return C;
  }

  function transposeMat(A) {
    const m = A.length;
    const n = A[0].length;
    const T = Array.from({ length: n }, () => Array(m).fill(0));
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        T[j][i] = cleanZero(A[i][j]);
      }
    }
    return T;
  }

  function minorMat(A, skipRow, skipCol) {
    return A.filter((_, r) => r !== skipRow).map(row => row.filter((_, c) => c !== skipCol));
  }

  function detMat(A) {
    const n = A.length;
    if (n === 0) return 1;
    if (n === 1) return cleanZero(A[0][0]);
    if (n === 2) return cleanZero(A[0][0] * A[1][1] - A[0][1] * A[1][0]);

    // Khử Gauss có chọn trụ từng phần để ổn định với cấp lớn hơn
    const M = cloneMatrix(A);
    let det = 1;
    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      let maxVal = Math.abs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > maxVal) {
          maxVal = Math.abs(M[r][col]);
          pivotRow = r;
        }
      }
      if (maxVal < EPS) return 0;
      if (pivotRow !== col) {
        const tmp = M[col];
        M[col] = M[pivotRow];
        M[pivotRow] = tmp;
        det = -det;
      }
      const pivot = M[col][col];
      det *= pivot;
      for (let r = col + 1; r < n; r++) {
        const factor = M[r][col] / pivot;
        for (let c = col; c < n; c++) {
          M[r][c] -= factor * M[col][c];
        }
      }
    }
    return cleanZero(det);
  }

  function adjugateMat(A) {
    const n = A.length;
    if (n === 1) return [[1]];
    const C = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const sign = (i + j) % 2 === 0 ? 1 : -1;
        C[j][i] = cleanZero(sign * detMat(minorMat(A, i, j)));
      }
    }
    return C;
  }

  function invMat(A) {
    const n = A.length;
    const d = detMat(A);
    if (Math.abs(d) < EPS) return null;

    // Gauss-Jordan
    const aug = A.map((row, i) => [
      ...row.slice(),
      ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    ]);

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(aug[r][col]) > Math.abs(aug[pivotRow][col])) {
          pivotRow = r;
        }
      }
      if (Math.abs(aug[pivotRow][col]) < EPS) return null;
      if (pivotRow !== col) {
        const tmp = aug[col];
        aug[col] = aug[pivotRow];
        aug[pivotRow] = tmp;
      }
      const pivot = aug[col][col];
      for (let c = 0; c < 2 * n; c++) {
        aug[col][c] /= pivot;
      }
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = aug[r][col];
        for (let c = 0; c < 2 * n; c++) {
          aug[r][c] -= factor * aug[col][c];
        }
      }
    }

    return aug.map(row => row.slice(n).map(cleanZero));
  }

  function rankOfMatrix(A) {
    const m = A.length;
    const n = A[0].length;
    const M = cloneMatrix(A);
    let rank = 0;
    for (let col = 0; col < n && rank < m; col++) {
      let pivotRow = rank;
      for (let r = rank + 1; r < m; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) {
          pivotRow = r;
        }
      }
      if (Math.abs(M[pivotRow][col]) < EPS) continue;
      const tmp = M[rank];
      M[rank] = M[pivotRow];
      M[pivotRow] = tmp;
      const pivot = M[rank][col];
      for (let c = col; c < n; c++) M[rank][c] /= pivot;
      for (let r = 0; r < m; r++) {
        if (r === rank) continue;
        const factor = M[r][col];
        for (let c = col; c < n; c++) M[r][c] -= factor * M[rank][c];
      }
      rank++;
    }
    return rank;
  }

  function identityMat(n) {
    return Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    );
  }

  /* =======================================================================
     1. TRANG CÁC LOẠI MA TRẬN: KHÁM PHÁ & PHÂN LOẠI MA TRẬN
     ======================================================================= */
  function initMatrixExplorer() {
    const root = document.getElementById("matrix-explorer");
    if (!root) return;

    const rowsSelect = document.getElementById("exp-rows");
    const colsSelect = document.getElementById("exp-cols");
    const gridWrap = document.getElementById("exp-grid");
    const resultBox = document.getElementById("exp-result");

    let currentMat = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ];

    function analyze() {
      const m = Number(rowsSelect.value);
      const n = Number(colsSelect.value);
      const A = readGrid(gridWrap, m, n);
      currentMat = A;

      const badges = [];
      badges.push(`<span class="badge badge-info">Cỡ ${m} × ${n}</span>`);

      if (m === 1) badges.push(`<span class="badge badge-ok">Ma trận hàng</span>`);
      if (n === 1) badges.push(`<span class="badge badge-ok">Ma trận cột</span>`);

      const isZero = A.every(row => row.every(v => Math.abs(v) < EPS));
      if (isZero) badges.push(`<span class="badge badge-accent">Ma trận không (O)</span>`);

      let squareDetails = "";
      if (m === n) {
        badges.push(`<span class="badge badge-ok">Ma trận vuông cấp ${n}</span>`);

        let isDiag = true;
        let isIdentity = true;
        let isUpper = true;
        let isLower = true;
        let isSym = true;
        let trace = 0;

        for (let i = 0; i < n; i++) {
          trace += A[i][i];
          for (let j = 0; j < n; j++) {
            const v = A[i][j];
            if (i !== j && Math.abs(v) >= EPS) isDiag = false;
            if ((i === j && Math.abs(v - 1) >= EPS) || (i !== j && Math.abs(v) >= EPS)) {
              isIdentity = false;
            }
            if (i > j && Math.abs(v) >= EPS) isUpper = false;
            if (i < j && Math.abs(v) >= EPS) isLower = false;
            if (Math.abs(v - A[j][i]) >= EPS) isSym = false;
          }
        }

        if (isIdentity) badges.push(`<span class="badge badge-accent">Ma trận đơn vị (I_${n})</span>`);
        if (isDiag) badges.push(`<span class="badge badge-info">Ma trận đường chéo</span>`);
        if (isUpper && !isDiag) badges.push(`<span class="badge badge-info">Tam giác trên</span>`);
        if (isLower && !isDiag) badges.push(`<span class="badge badge-info">Tam giác dưới</span>`);
        if (isSym) badges.push(`<span class="badge badge-ok">Ma trận đối xứng (A = Aᵀ)</span>`);

        const det = detMat(A);
        squareDetails = `<p style="margin-top:10px;margin-bottom:0">
          <strong>Vết ma trận (Tổng đường chéo chính):</strong> tr(A) = <strong>${fmt(trace)}</strong>
          &nbsp;|&nbsp;
          <strong>Định thức:</strong> det(A) = <strong>${fmt(det)}</strong>
          ${Math.abs(det) >= EPS ? " (Ma trận khả nghịch)" : " (Ma trận suy biến, không khả nghịch)"}
        </p>`;
      } else {
        squareDetails = `<p class="note" style="margin-top:8px;margin-bottom:0">Vì số hàng (${m}) khác số cột (${n}) nên đây là ma trận chữ nhật, không có định thức.</p>`;
      }

      resultBox.innerHTML = `
        <div class="badge-list">${badges.join("")}</div>
        <div>${renderHtmlMatrix(A, "A")}</div>
        ${squareDetails}
      `;
    }

    function rebuild(seed) {
      const m = Number(rowsSelect.value);
      const n = Number(colsSelect.value);
      buildEditableGrid(gridWrap, m, n, seed);
      gridWrap.querySelectorAll(".matrix-cell").forEach(inp => {
        inp.addEventListener("input", analyze);
      });
      analyze();
    }

    rowsSelect.addEventListener("change", () => rebuild(currentMat));
    colsSelect.addEventListener("change", () => rebuild(currentMat));

    const presets = {
      row: { r: 1, c: 4, data: [[2, -1, 5, 0]] },
      col: { r: 3, c: 1, data: [[3], [7], [-2]] },
      square: { r: 3, c: 3, data: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] },
      zero: { r: 2, c: 3, data: [[0, 0, 0], [0, 0, 0]] },
      identity: { r: 3, c: 3, data: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
      diagonal: { r: 3, c: 3, data: [[2, 0, 0], [0, -5, 0], [0, 0, 7]] },
      upper: { r: 3, c: 3, data: [[3, 4, -1], [0, 5, 2], [0, 0, 6]] },
      symmetric: { r: 3, c: 3, data: [[2, 3, -1], [3, 4, 5], [-1, 5, 6]] }
    };

    root.querySelectorAll("[data-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = presets[btn.dataset.preset];
        if (!p) return;
        rowsSelect.value = String(p.r);
        colsSelect.value = String(p.c);
        rebuild(p.data);
      });
    });

    rebuild(currentMat);
  }

  /* =======================================================================
     2. TRANG PHÉP TOÁN: MÁY TÍNH 7 PHÉP TOÁN MA TRẬN
     ======================================================================= */
  function initMatrixCalculator() {
    const root = document.getElementById("matrix-calculator");
    if (!root) return;

    const aRows = document.getElementById("calc-a-rows");
    const aCols = document.getElementById("calc-a-cols");
    const bRows = document.getElementById("calc-b-rows");
    const bCols = document.getElementById("calc-b-cols");
    const aGrid = document.getElementById("calc-a-grid");
    const bGrid = document.getElementById("calc-b-grid");
    const scalarInput = document.getElementById("calc-scalar");
    const resultBox = document.getElementById("calc-result");

    let seedA = [
      [2, 1, 0],
      [1, 3, 2],
      [0, 1, 2]
    ];
    let seedB = [
      [1, -2, 3],
      [0, 4, 1],
      [2, 1, -1]
    ];
    let lastResultMatrix = null;

    function rebuildA(data) {
      buildEditableGrid(aGrid, Number(aRows.value), Number(aCols.value), data);
    }

    function rebuildB(data) {
      buildEditableGrid(bGrid, Number(bRows.value), Number(bCols.value), data);
    }

    aRows.addEventListener("change", () => rebuildA(readGrid(aGrid, Number(aRows.value) || 1, Number(aCols.value) || 1)));
    aCols.addEventListener("change", () => rebuildA(readGrid(aGrid, Number(aRows.value) || 1, Number(aCols.value) || 1)));
    bRows.addEventListener("change", () => rebuildB(readGrid(bGrid, Number(bRows.value) || 1, Number(bCols.value) || 1)));
    bCols.addEventListener("change", () => rebuildB(readGrid(bGrid, Number(bRows.value) || 1, Number(bCols.value) || 1)));

    document.getElementById("calc-sample")?.addEventListener("click", () => {
      aRows.value = "3";
      aCols.value = "3";
      bRows.value = "3";
      bCols.value = "3";
      scalarInput.value = "2";
      rebuildA(seedA);
      rebuildB(seedB);
      showResult("Đã nạp ma trận mẫu 3 × 3 cho A và B. Hãy chọn một phép toán ở trên.", "ok", null);
    });

    document.getElementById("calc-random")?.addEventListener("click", () => {
      const mA = Number(aRows.value);
      const nA = Number(aCols.value);
      const mB = Number(bRows.value);
      const nB = Number(bCols.value);
      const rand = (r, c) =>
        Array.from({ length: r }, () =>
          Array.from({ length: c }, () => Math.floor(Math.random() * 11) - 4)
        );
      rebuildA(rand(mA, nA));
      rebuildB(rand(mB, nB));
      showResult("Đã tạo ngẫu nhiên các phần tử nguyên cho A và B.", "ok", null);
    });

    function showResult(html, status = "ok", matrixToStore = null) {
      lastResultMatrix = matrixToStore;
      resultBox.className = `result-box ${status}`;
      let copyBtn = "";
      if (matrixToStore) {
        copyBtn = `<div style="margin-top:12px"><button type="button" class="btn btn-outline btn-sm" id="calc-copy-to-a">↳ Chuyển ma trận kết quả sang A</button></div>`;
      }
      resultBox.innerHTML = html + copyBtn;
      const btn = document.getElementById("calc-copy-to-a");
      if (btn && lastResultMatrix) {
        btn.addEventListener("click", () => {
          aRows.value = String(lastResultMatrix.length);
          aCols.value = String(lastResultMatrix[0].length);
          rebuildA(lastResultMatrix);
        });
      }
    }

    root.querySelectorAll("[data-op]").forEach(btn => {
      btn.addEventListener("click", () => {
        const op = btn.dataset.op;
        const mA = Number(aRows.value);
        const nA = Number(aCols.value);
        const mB = Number(bRows.value);
        const nB = Number(bCols.value);
        const A = readGrid(aGrid, mA, nA);
        const B = readGrid(bGrid, mB, nB);
        const k = parseFloat(scalarInput.value) || 0;

        if (op === "add" || op === "sub") {
          if (mA !== mB || nA !== nB) {
            showResult(
              `<strong>Không thực hiện được:</strong> Phép ${op === "add" ? "cộng" : "trừ"} yêu cầu A (${mA}×${nA}) và B (${mB}×${nB}) phải có <strong>cùng cỡ</strong>.`,
              "err"
            );
            return;
          }
          const R = addMat(A, B, op === "add" ? 1 : -1);
          const symbol = op === "add" ? "+" : "−";
          showResult(
            `<p><strong>Phép ${op === "add" ? "cộng" : "trừ"} hai ma trận cùng cỡ ${mA} × ${nA}:</strong></p>
             <div>${renderHtmlMatrix(A, "A")} ${symbol} ${renderHtmlMatrix(B, "B")} = ${renderHtmlMatrix(R)}</div>`,
            "ok",
            R
          );
        } else if (op === "scale") {
          const R = scaleMat(A, k);
          showResult(
            `<p><strong>Nhân số thực k = ${fmt(k)} với ma trận A:</strong></p>
             <div>${fmt(k)} · ${renderHtmlMatrix(A, "A")} = ${renderHtmlMatrix(R, "kA")}</div>`,
            "ok",
            R
          );
        } else if (op === "mul") {
          if (nA !== mB) {
            showResult(
              `<strong>Không nhân được A × B:</strong> Số cột của A (${nA}) phải bằng số hàng của B (${mB}).`,
              "err"
            );
            return;
          }
          const R = mulMat(A, B);
          const sampleTerms = [];
          for (let t = 0; t < nA; t++) {
            sampleTerms.push(`(${fmt(A[0][t])})·(${fmt(B[t][0])})`);
          }
          showResult(
            `<p><strong>Nhân hai ma trận (${mA}×${nA}) · (${mB}×${nB}) = cỡ ${mA}×${nB}:</strong></p>
             <div>${renderHtmlMatrix(A, "A")} × ${renderHtmlMatrix(B, "B")} = ${renderHtmlMatrix(R, "AB")}</div>
             <p class="note" style="margin-top:10px;margin-bottom:0">Ví dụ phần tử đầu tiên (AB)₁₁ = ${sampleTerms.join(" + ")} = <strong>${fmt(R[0][0])}</strong>.</p>`,
            "ok",
            R
          );
        } else if (op === "trans") {
          const T = transposeMat(A);
          showResult(
            `<p><strong>Ma trận chuyển vị Aᵀ (đổi cỡ ${mA}×${nA} thành ${nA}×${mA}):</strong></p>
             <div>${renderHtmlMatrix(A, "A")} → ${renderHtmlMatrix(T, "Aᵀ")}</div>`,
            "ok",
            T
          );
        } else if (op === "det") {
          if (mA !== nA) {
            showResult(
              `<strong>Không tính được định thức:</strong> A đang có cỡ ${mA}×${nA}. Định thức chỉ xác định với <strong>ma trận vuông</strong>.`,
              "err"
            );
            return;
          }
          const d = detMat(A);
          let formulaNote = "";
          if (nA === 2) {
            formulaNote = `<p class="note" style="margin-top:8px;margin-bottom:0">Công thức cấp 2: det(A) = (${fmt(A[0][0])})·(${fmt(A[1][1])}) − (${fmt(A[0][1])})·(${fmt(A[1][0])}) = <strong>${fmt(d)}</strong>.</p>`;
          } else if (nA === 3) {
            formulaNote = `<p class="note" style="margin-top:8px;margin-bottom:0">Tính theo quy tắc Sarrus hoặc khai triển Laplace cho ma trận vuông cấp 3.</p>`;
          }
          showResult(
            `<p><strong>Định thức của ma trận vuông A cấp ${nA}:</strong></p>
             <div>${renderHtmlMatrix(A, "A")} &nbsp;⇒&nbsp; <strong>det(A) = ${fmt(d)}</strong></div>
             ${formulaNote}
             <p style="margin-top:8px;margin-bottom:0">${Math.abs(d) >= EPS ? "✔ det(A) ≠ 0 nên ma trận A khả nghịch." : "⚠ det(A) = 0 nên ma trận A không có ma trận nghịch đảo."}</p>`,
            Math.abs(d) >= EPS ? "ok" : "warn"
          );
        } else if (op === "inv") {
          if (mA !== nA) {
            showResult(
              `<strong>Không tìm được nghịch đảo:</strong> A (${mA}×${nA}) không phải ma trận vuông.`,
              "err"
            );
            return;
          }
          const d = detMat(A);
          if (Math.abs(d) < EPS) {
            showResult(
              `<strong>Không tồn tại A⁻¹:</strong> Định thức det(A) = 0 nên ma trận A suy biến.`,
              "warn"
            );
            return;
          }
          const inv = invMat(A);
          const adj = nA <= 4 ? adjugateMat(A) : null;
          const checkI = mulMat(A, inv);
          showResult(
            `<p><strong>Ma trận nghịch đảo A⁻¹ (với det(A) = ${fmt(d)} ≠ 0):</strong></p>
             ${adj ? `<div style="margin-bottom:8px">${renderHtmlMatrix(adj, "Cᵀ (phụ hợp)")}</div>` : ""}
             <div>${renderHtmlMatrix(inv, "A⁻¹")}</div>
             <div style="margin-top:10px" class="note">Kiểm tra: A · A⁻¹ = ${renderHtmlMatrix(checkI)}</div>`,
            "ok",
            inv
          );
        }
      });
    });

    rebuildA(seedA);
    rebuildB(seedB);
  }

  /* =======================================================================
     3. TRANG ỨNG DỤNG KINH TẾ: HỆ PT, CÂN BẰNG THỊ TRƯỜNG, INPUT–OUTPUT
     ======================================================================= */
  function initEconLab() {
    const root = document.getElementById("econ-lab");
    if (!root) return;

    // Chuyển tab
    const tabBtns = root.querySelectorAll("[data-econ-tab]");
    const tabPanels = root.querySelectorAll("[data-econ-panel]");
    tabBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.econTab;
        tabBtns.forEach(b => b.classList.toggle("active", b === btn));
        tabPanels.forEach(p => p.classList.toggle("active", p.dataset.econPanel === target));
      });
    });

    /* --- Tab 1: Giải hệ phương trình AX = B --- */
    const linSize = document.getElementById("lin-size");
    const linAGrid = document.getElementById("lin-a-grid");
    const linBGrid = document.getElementById("lin-b-grid");
    const linResult = document.getElementById("lin-result");

    function loadLinSample(n) {
      if (n === 2) {
        buildEditableGrid(linAGrid, 2, 2, [
          [2, 1],
          [1, -3]
        ]);
        buildEditableGrid(linBGrid, 2, 1, [[5], [-1]]);
      } else {
        buildEditableGrid(linAGrid, 3, 3, [
          [2, 1, -1],
          [1, 3, 2],
          [3, -1, 1]
        ]);
        buildEditableGrid(linBGrid, 3, 1, [[4], [13], [8]]);
      }
    }

    function solveLinearSystem() {
      const n = Number(linSize.value);
      const A = readGrid(linAGrid, n, n);
      const B = readGrid(linBGrid, n, 1);
      const D = detMat(A);

      if (Math.abs(D) >= EPS) {
        const inv = invMat(A);
        const X = mulMat(inv, B);
        const cramerCols = [];
        for (let col = 0; col < n; col++) {
          const Ai = cloneMatrix(A);
          for (let r = 0; r < n; r++) Ai[r][col] = B[r][0];
          const Di = detMat(Ai);
          cramerCols.push(`D<sub>${col + 1}</sub> = ${fmt(Di)} ⇒ x<sub>${col + 1}</sub> = ${fmt(Di)} / ${fmt(D)} = <strong>${fmt(X[col][0])}</strong>`);
        }
        linResult.className = "result-box ok";
        linResult.innerHTML = `
          <p><strong>Hệ có nghiệm duy nhất (det(A) = ${fmt(D)} ≠ 0):</strong></p>
          <div style="margin-bottom:10px">${renderHtmlMatrix(inv, "A⁻¹")} &nbsp;·&nbsp; ${renderHtmlMatrix(B, "B")} = ${renderHtmlMatrix(X, "X")}</div>
          <p style="margin-bottom:4px"><strong>Theo quy tắc Cramer:</strong></p>
          <ul style="padding-left:20px;margin:0">${cramerCols.map(c => `<li>${c}</li>`).join("")}</ul>
        `;
      } else {
        const aug = A.map((row, i) => [...row, B[i][0]]);
        const rA = rankOfMatrix(A);
        const rAug = rankOfMatrix(aug);
        linResult.className = "result-box warn";
        if (rA < rAug) {
          linResult.innerHTML = `<p><strong>Hệ phương trình vô nghiệm</strong> vì det(A) = 0 và hạng r(A) = ${rA} &lt; r(A|B) = ${rAug}.</p>`;
        } else {
          linResult.innerHTML = `<p><strong>Hệ có vô số nghiệm</strong> vì det(A) = 0 và hạng r(A) = r(A|B) = ${rA} &lt; ${n}.</p>`;
        }
      }
    }

    linSize.addEventListener("change", () => loadLinSample(Number(linSize.value)));
    document.getElementById("lin-sample")?.addEventListener("click", () => {
      loadLinSample(Number(linSize.value));
      solveLinearSystem();
    });
    document.getElementById("lin-solve")?.addEventListener("click", solveLinearSystem);
    loadLinSample(Number(linSize.value));
    solveLinearSystem();

    /* --- Tab 2: Mô hình cân bằng thị trường --- */
    const mktMode = document.getElementById("mkt-mode");
    const mkt1Panel = document.getElementById("mkt-1-panel");
    const mkt2Panel = document.getElementById("mkt-2-panel");

    mktMode.addEventListener("change", () => {
      const one = mktMode.value === "1";
      mkt1Panel.classList.toggle("hidden", !one);
      mkt2Panel.classList.toggle("hidden", one);
      if (one) solveMarket1();
      else solveMarket2();
    });

    function drawMarket1Chart(a, b, c, d, pStar, qStar) {
      const canvas = document.getElementById("mkt1-canvas");
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const padL = 56;
      const padR = 24;
      const padT = 24;
      const padB = 42;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const pMax = Math.max(pStar * 1.8, a / Math.max(b, 0.1) * 1.1, 10);
      const qMax = Math.max(qStar * 1.8, a * 1.1, 10);

      const toX = q => padL + (q / qMax) * plotW;
      const toY = p => padT + plotH - (p / pMax) * plotH;

      // Lưới
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const y = padT + (plotH * i) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(W - padR, y);
        ctx.stroke();

        const x = padL + (plotW * i) / 4;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, H - padB);
        ctx.stroke();
      }

      // Trục tọa độ
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, H - padB);
      ctx.lineTo(W - padR, H - padB);
      ctx.stroke();

      // Đường cầu: Q = a - bP (vẽ trong vùng đồ thị đã clip)
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, plotW, plotH);
      ctx.clip();

      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(toX(a), toY(0));
      ctx.lineTo(toX(a - b * pMax), toY(pMax));
      ctx.stroke();

      // Đường cung: Q = -c + dP
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(toX(-c), toY(0));
      ctx.lineTo(toX(-c + d * pMax), toY(pMax));
      ctx.stroke();
      ctx.restore();

      // Điểm cân bằng
      if (pStar > 0 && qStar > 0) {
        const ex = toX(qStar);
        const ey = toY(pStar);
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ex, H - padB);
        ctx.lineTo(ex, ey);
        ctx.lineTo(padL, ey);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(`E(${fmt(qStar, 2)}, ${fmt(pStar, 2)})`, ex + 8, ey - 8);
      }

      // Nhãn trục & chú thích
      ctx.fillStyle = "#334155";
      ctx.font = "12px sans-serif";
      ctx.fillText("P (Giá)", 10, padT + 6);
      ctx.fillText("Q (Sản lượng)", W - padR - 72, H - 12);

      ctx.fillStyle = "#1e3a8a";
      ctx.fillText("Cầu (Qd)", W - 110, padT + 16);
      ctx.fillStyle = "#d97706";
      ctx.fillText("Cung (Qs)", W - 110, padT + 34);
    }

    function solveMarket1() {
      const a = parseFloat(document.getElementById("mkt1-a").value) || 0;
      const b = parseFloat(document.getElementById("mkt1-b").value) || 0;
      const c = parseFloat(document.getElementById("mkt1-c").value) || 0;
      const d = parseFloat(document.getElementById("mkt1-d").value) || 0;
      const out = document.getElementById("mkt1-result");

      if (b <= 0 || d <= 0 || Math.abs(b + d) < EPS) {
        out.className = "result-box err";
        out.innerHTML = "<p>Vui lòng nhập hệ số độ dốc b &gt; 0 (hàm cầu nghịch biến) và d &gt; 0 (hàm cung đồng biến).</p>";
        return;
      }

      const pStar = (a + c) / (b + d);
      const qStar = a - b * pStar;
      const valid = pStar > 0 && qStar > 0;

      out.className = `result-box ${valid ? "ok" : "warn"}`;
      out.innerHTML = `
        <p><strong>Phương trình cân bằng:</strong> ${fmt(a)} − ${fmt(b)}P = ${fmt(-c)} + ${fmt(d)}P ⇒ (${fmt(b + d)})P = ${fmt(a + c)}</p>
        <p style="margin-bottom:0">
          <strong>Giá cân bằng P* = ${fmt(pStar)}</strong> &nbsp;|&nbsp;
          <strong>Sản lượng cân bằng Q* = ${fmt(qStar)}</strong>
          ${valid ? "" : " (⚠ Giá hoặc sản lượng không dương, thị trường không đạt điểm cân bằng kinh tế khả thi)"}
        </p>
      `;
      drawMarket1Chart(a, b, c, d, pStar, qStar);
    }

    function solveMarket2() {
      const readVal = id => parseFloat(document.getElementById(id).value) || 0;
      const a0 = readVal("m2-a0"), a1 = readVal("m2-a1"), a2 = readVal("m2-a2");
      const b0 = readVal("m2-b0"), b1 = readVal("m2-b1"), b2 = readVal("m2-b2");
      const c0 = readVal("m2-c0"), c1 = readVal("m2-c1"), c2 = readVal("m2-c2");
      const d0 = readVal("m2-d0"), d1 = readVal("m2-d1"), d2 = readVal("m2-d2");

      // Qd1 = Qs1 => (b1 - a1)P1 + (b2 - a2)P2 = a0 - b0
      // Qd2 = Qs2 => (d1 - c1)P1 + (d2 - c2)P2 = c0 - d0
      const A = [
        [b1 - a1, b2 - a2],
        [d1 - c1, d2 - c2]
      ];
      const B = [[a0 - b0], [c0 - d0]];
      const det = detMat(A);
      const out = document.getElementById("mkt2-result");

      if (Math.abs(det) < EPS) {
        out.className = "result-box warn";
        out.innerHTML = "<p>Hệ phương trình cân bằng 2 mặt hàng có det(A) = 0, không tìm được nghiệm duy nhất.</p>";
        return;
      }

      const P = mulMat(invMat(A), B);
      const p1 = P[0][0];
      const p2 = P[1][0];
      const q1 = a0 + a1 * p1 + a2 * p2;
      const q2 = c0 + c1 * p1 + c2 * p2;

      let relation = "Độc lập";
      if (a2 > 0 && c1 > 0) relation = "Hai hàng hóa thay thế nhau (a₂ &gt; 0, c₁ &gt; 0)";
      else if (a2 < 0 && c1 < 0) relation = "Hai hàng hóa bổ sung nhau (a₂ &lt; 0, c₁ &lt; 0)";

      out.className = `result-box ${p1 > 0 && p2 > 0 && q1 > 0 && q2 > 0 ? "ok" : "warn"}`;
      out.innerHTML = `
        <p><strong>Hệ ma trận cân bằng A·P = B:</strong></p>
        <div style="margin-bottom:10px">${renderHtmlMatrix(A, "A")} · ${renderHtmlMatrix([["P₁"], ["P₂"]])} = ${renderHtmlMatrix(B, "B")}</div>
        <p><strong>Kết quả:</strong> P₁* = <strong>${fmt(p1)}</strong>, Q₁* = <strong>${fmt(q1)}</strong> &nbsp;|&nbsp; P₂* = <strong>${fmt(p2)}</strong>, Q₂* = <strong>${fmt(q2)}</strong></p>
        <p class="note" style="margin-bottom:0">Nhận xét quan hệ cầu: ${relation}.</p>
      `;
    }

    document.getElementById("mkt1-solve")?.addEventListener("click", solveMarket1);
    document.getElementById("mkt2-solve")?.addEventListener("click", solveMarket2);
    solveMarket1();

    /* --- Tab 3: Mô hình Input–Output (Leontief) --- */
    const ioSize = document.getElementById("io-size");
    const ioAGrid = document.getElementById("io-a-grid");
    const ioDGrid = document.getElementById("io-d-grid");
    const ioResult = document.getElementById("io-result");

    function loadIOSample(n) {
      if (n === 2) {
        buildEditableGrid(ioAGrid, 2, 2, [
          [0.2, 0.3],
          [0.4, 0.1]
        ]);
        buildEditableGrid(ioDGrid, 2, 1, [[120], [180]]);
      } else {
        buildEditableGrid(ioAGrid, 3, 3, [
          [0.2, 0.3, 0.2],
          [0.4, 0.1, 0.2],
          [0.1, 0.3, 0.2]
        ]);
        buildEditableGrid(ioDGrid, 3, 1, [[100], [150], [80]]);
      }
    }

    function solveLeontief() {
      const n = Number(ioSize.value);
      const A = readGrid(ioAGrid, n, n);
      const D = readGrid(ioDGrid, n, 1);

      const hasNegative = A.some(r => r.some(v => v < 0)) || D.some(r => r[0] < 0);
      if (hasNegative) {
        ioResult.className = "result-box err";
        ioResult.innerHTML = "<p>Các hệ số kỹ thuật a<sub>ij</sub> và cầu cuối cùng D<sub>i</sub> phải không âm (≥ 0).</p>";
        return;
      }

      const I = identityMat(n);
      const IminusA = addMat(I, A, -1);
      const det = detMat(IminusA);

      if (Math.abs(det) < EPS) {
        ioResult.className = "result-box err";
        ioResult.innerHTML = "<p>Ma trận (I − A) suy biến (det = 0), mô hình không có nghiệm duy nhất.</p>";
        return;
      }

      const leontiefInv = invMat(IminusA);
      const productive = leontiefInv.every(r => r.every(v => v >= -EPS));
      const X = mulMat(leontiefInv, D);
      const AX = mulMat(A, X);

      const sectorNames = n === 2 ? ["Ngành 1 (Nông nghiệp)", "Ngành 2 (Công nghiệp)"] : ["Ngành 1 (Nông nghiệp)", "Ngành 2 (Công nghiệp)", "Ngành 3 (Dịch vụ)"];
      const colSums = Array.from({ length: n }, (_, j) =>
        A.reduce((acc, row) => acc + row[j], 0)
      );

      ioResult.className = `result-box ${productive ? "ok" : "warn"}`;
      ioResult.innerHTML = `
        <p><strong>1. Ma trận Leontief (I − A) và nghịch đảo (I − A)⁻¹:</strong></p>
        <div style="margin-bottom:10px">${renderHtmlMatrix(IminusA, "I − A")} &nbsp;⇒&nbsp; ${renderHtmlMatrix(leontiefInv, "(I − A)⁻¹")}</div>
        <p class="note">Tổng theo cột của A: [${colSums.map(v => fmt(v)).join(", ")}]. ${productive ? "✔ Điều kiện Hawkins–Simon được thỏa mãn: (I − A)⁻¹ ≥ 0." : "⚠ Ma trận nghịch đảo có phần tử âm, nền kinh tế không có khả năng sản xuất sinh lời."}</p>
        <p><strong>2. Tổng sản lượng cần thiết X = (I − A)⁻¹ D:</strong></p>
        <table class="data-table">
          <thead>
            <tr><th>Ngành</th><th>Cầu trung gian (AX)</th><th>Cầu cuối cùng (D)</th><th>Tổng sản lượng (X)</th></tr>
          </thead>
          <tbody>
            ${sectorNames
              .map(
                (name, i) => `
              <tr>
                <td>${name}</td>
                <td>${fmt(AX[i][0])}</td>
                <td>${fmt(D[i][0])}</td>
                <td><strong>${fmt(X[i][0])}</strong></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      `;
    }

    ioSize.addEventListener("change", () => loadIOSample(Number(ioSize.value)));
    document.getElementById("io-sample")?.addEventListener("click", () => {
      loadIOSample(Number(ioSize.value));
      solveLeontief();
    });
    document.getElementById("io-solve")?.addEventListener("click", solveLeontief);
    loadIOSample(Number(ioSize.value));
    solveLeontief();
  }

  /* =======================================================================
     4. PHÒNG THÍ NGHIỆM QUY HOẠCH TUYẾN TÍNH (2 BIẾN + ĐỒ THỊ CANVAS)
     ======================================================================= */
  function initLPLab() {
    const root = document.getElementById("lp-lab");
    if (!root) return;

    const senseEl = document.getElementById("lp-sense");
    const c1El = document.getElementById("lp-c1");
    const c2El = document.getElementById("lp-c2");
    const listEl = document.getElementById("lp-constraints");
    const nonnegEl = document.getElementById("lp-nonneg");
    const resultEl = document.getElementById("lp-result");
    const canvas = document.getElementById("lp-canvas");

    let constraints = [
      { a1: 2, a2: 1, op: "<=", b: 100 },
      { a1: 1, a2: 1, op: "<=", b: 80 },
      { a1: 1, a2: 0, op: "<=", b: 40 }
    ];

    function renderConstraints() {
      listEl.innerHTML = "";
      constraints.forEach((con, idx) => {
        const row = document.createElement("div");
        row.className = "constraint-row";
        row.innerHTML = `
          <span>Ràng buộc ${idx + 1}:</span>
          <input type="number" step="any" class="number-input short lp-a1" value="${con.a1}" aria-label="Hệ số x1 ràng buộc ${idx + 1}">
          <span>x₁ +</span>
          <input type="number" step="any" class="number-input short lp-a2" value="${con.a2}" aria-label="Hệ số x2 ràng buộc ${idx + 1}">
          <span>x₂</span>
          <select class="select-input lp-op" aria-label="Dấu ràng buộc ${idx + 1}">
            <option value="<=" ${con.op === "<=" ? "selected" : ""}>≤</option>
            <option value=">=" ${con.op === ">=" ? "selected" : ""}>≥</option>
            <option value="=" ${con.op === "=" ? "selected" : ""}>=</option>
          </select>
          <input type="number" step="any" class="number-input short lp-b" value="${con.b}" aria-label="Vế phải ràng buộc ${idx + 1}">
          <button type="button" class="btn btn-outline btn-sm lp-del" ${constraints.length <= 1 ? "disabled" : ""}>Xóa</button>
        `;
        row.querySelector(".lp-a1").addEventListener("input", e => (con.a1 = parseFloat(e.target.value) || 0));
        row.querySelector(".lp-a2").addEventListener("input", e => (con.a2 = parseFloat(e.target.value) || 0));
        row.querySelector(".lp-op").addEventListener("change", e => (con.op = e.target.value));
        row.querySelector(".lp-b").addEventListener("input", e => (con.b = parseFloat(e.target.value) || 0));
        row.querySelector(".lp-del").addEventListener("click", () => {
          constraints.splice(idx, 1);
          renderConstraints();
          solveLP();
        });
        listEl.appendChild(row);
      });
    }

    function buildHalfPlanes(cons, includeNonneg) {
      const planes = [];
      cons.forEach(c => {
        if (c.op === "<=") {
          planes.push({ a: c.a1, b: c.a2, rhs: c.b, label: `${fmt(c.a1)}x₁ + ${fmt(c.a2)}x₂ = ${fmt(c.b)}` });
        } else if (c.op === ">=") {
          planes.push({ a: -c.a1, b: -c.a2, rhs: -c.b, label: `${fmt(c.a1)}x₁ + ${fmt(c.a2)}x₂ = ${fmt(c.b)}` });
        } else {
          planes.push({ a: c.a1, b: c.a2, rhs: c.b, label: `${fmt(c.a1)}x₁ + ${fmt(c.a2)}x₂ = ${fmt(c.b)}` });
          planes.push({ a: -c.a1, b: -c.a2, rhs: -c.b, label: null });
        }
      });
      if (includeNonneg) {
        planes.push({ a: -1, b: 0, rhs: 0, label: "x₁ = 0" });
        planes.push({ a: 0, b: -1, rhs: 0, label: "x₂ = 0" });
      }
      return planes;
    }

    function isFeasiblePoint(x, y, planes) {
      return planes.every(p => p.a * x + p.b * y <= p.rhs + 1e-6);
    }

    function computeIntersections(planes) {
      const pts = [];
      for (let i = 0; i < planes.length; i++) {
        for (let j = i + 1; j < planes.length; j++) {
          const p1 = planes[i];
          const p2 = planes[j];
          const det = p1.a * p2.b - p2.a * p1.b;
          if (Math.abs(det) < EPS) continue;
          const x = (p1.rhs * p2.b - p2.rhs * p1.b) / det;
          const y = (p1.a * p2.rhs - p2.a * p1.rhs) / det;
          if (!isFeasiblePoint(x, y, planes)) continue;
          const dup = pts.some(pt => Math.hypot(pt.x - x, pt.y - y) < 1e-5);
          if (!dup) pts.push({ x: cleanZero(x), y: cleanZero(y) });
        }
      }
      // Dự phòng nếu miền nghiệm chỉ là 1 đường biên không có giao điểm
      if (pts.length === 0) {
        for (const p of planes) {
          const norm2 = p.a * p.a + p.b * p.b;
          if (norm2 < EPS) continue;
          const x = (p.a * p.rhs) / norm2;
          const y = (p.b * p.rhs) / norm2;
          if (isFeasiblePoint(x, y, planes)) {
            pts.push({ x: cleanZero(x), y: cleanZero(y) });
          }
        }
      }
      return pts;
    }

    function hasUnboundedImprovingRay(planes, c1, c2, sense) {
      const candidateDirs = [
        [1, 0], [-1, 0], [0, 1], [0, -1]
      ];
      planes.forEach(p => {
        const len = Math.hypot(p.a, p.b);
        if (len < EPS) return;
        candidateDirs.push([-p.b / len, p.a / len]);
        candidateDirs.push([p.b / len, -p.a / len]);
        candidateDirs.push([-p.a / len, -p.b / len]);
      });

      for (const [dx, dy] of candidateDirs) {
        const validRecession = planes.every(p => p.a * dx + p.b * dy <= 1e-7);
        if (!validRecession) continue;
        const slope = c1 * dx + c2 * dy;
        if ((sense === "max" && slope > 1e-6) || (sense === "min" && slope < -1e-6)) {
          return true;
        }
      }
      return false;
    }

    function drawLPPlot(planes, vertices, bestVertices, c1, c2, zOpt, sense) {
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Xác định khung nhìn hợp lý
      let maxCoord = 10;
      vertices.forEach(v => {
        maxCoord = Math.max(maxCoord, Math.abs(v.x) * 1.25, Math.abs(v.y) * 1.25);
      });
      planes.forEach(p => {
        if (Math.abs(p.a) > EPS && Math.abs(p.rhs / p.a) < 1e4) {
          maxCoord = Math.max(maxCoord, Math.abs(p.rhs / p.a) * 1.15);
        }
        if (Math.abs(p.b) > EPS && Math.abs(p.rhs / p.b) < 1e4) {
          maxCoord = Math.max(maxCoord, Math.abs(p.rhs / p.b) * 1.15);
        }
      });
      maxCoord = Math.min(Math.max(maxCoord, 10), 10000);

      const minX = nonnegEl.checked ? 0 : -maxCoord * 0.25;
      const minY = nonnegEl.checked ? 0 : -maxCoord * 0.25;
      const maxX = maxCoord;
      const maxY = maxCoord;

      const padL = 52;
      const padR = 24;
      const padT = 24;
      const padB = 42;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const toX = x => padL + ((x - minX) / (maxX - minX)) * plotW;
      const toY = y => padT + plotH - ((y - minY) / (maxY - minY)) * plotH;

      // Lưới
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const gx = minX + ((maxX - minX) * i) / 5;
        const gy = minY + ((maxY - minY) * i) / 5;
        ctx.beginPath();
        ctx.moveTo(toX(gx), padT);
        ctx.lineTo(toX(gx), H - padB);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(padL, toY(gy));
        ctx.lineTo(W - padR, toY(gy));
        ctx.stroke();
      }

      // Tô miền nghiệm (cắt theo khung nhìn để luôn tô đúng kể cả miền vô hạn)
      const clipPlanes = [
        ...planes,
        { a: 1, b: 0, rhs: maxX },
        { a: -1, b: 0, rhs: -minX },
        { a: 0, b: 1, rhs: maxY },
        { a: 0, b: -1, rhs: -minY }
      ];
      const polyPts = computeIntersections(clipPlanes);
      if (polyPts.length >= 3) {
        const cx = polyPts.reduce((s, p) => s + p.x, 0) / polyPts.length;
        const cy = polyPts.reduce((s, p) => s + p.y, 0) / polyPts.length;
        polyPts.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));

        ctx.fillStyle = "rgba(30, 58, 138, 0.16)";
        ctx.beginPath();
        ctx.moveTo(toX(polyPts[0].x), toY(polyPts[0].y));
        for (let i = 1; i < polyPts.length; i++) {
          ctx.lineTo(toX(polyPts[i].x), toY(polyPts[i].y));
        }
        ctx.closePath();
        ctx.fill();
      }

      // Vẽ trục tọa độ
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toX(0), padT);
      ctx.lineTo(toX(0), H - padB);
      ctx.moveTo(padL, toY(0));
      ctx.lineTo(W - padR, toY(0));
      ctx.stroke();

      // Vẽ các đường biên ràng buộc
      const colors = ["#2563eb", "#0d9488", "#9333ea", "#ea580c", "#dc2626"];
      let colorIdx = 0;
      planes.forEach(p => {
        if (!p.label || p.label === "x₁ = 0" || p.label === "x₂ = 0") return;
        ctx.strokeStyle = colors[colorIdx % colors.length];
        ctx.lineWidth = 2;
        colorIdx++;

        let x1, y1, x2, y2;
        if (Math.abs(p.b) > EPS) {
          x1 = minX;
          y1 = (p.rhs - p.a * x1) / p.b;
          x2 = maxX;
          y2 = (p.rhs - p.a * x2) / p.b;
        } else if (Math.abs(p.a) > EPS) {
          x1 = p.rhs / p.a;
          y1 = minY;
          x2 = x1;
          y2 = maxY;
        } else {
          return;
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(padL, padT, plotW, plotH);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(toX(x1), toY(y1));
        ctx.lineTo(toX(x2), toY(y2));
        ctx.stroke();
        ctx.restore();
      });

      // Vẽ đường mức hàm mục tiêu qua điểm tối ưu
      if (bestVertices.length > 0 && zOpt !== null && (Math.abs(c1) > EPS || Math.abs(c2) > EPS)) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(padL, padT, plotW, plotH);
        ctx.clip();
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        let x1, y1, x2, y2;
        if (Math.abs(c2) > EPS) {
          x1 = minX;
          y1 = (zOpt - c1 * x1) / c2;
          x2 = maxX;
          y2 = (zOpt - c1 * x2) / c2;
        } else {
          x1 = zOpt / c1;
          y1 = minY;
          x2 = x1;
          y2 = maxY;
        }
        ctx.beginPath();
        ctx.moveTo(toX(x1), toY(y1));
        ctx.lineTo(toX(x2), toY(y2));
        ctx.stroke();
        ctx.restore();
      }

      // Vẽ các đỉnh miền nghiệm
      vertices.forEach(v => {
        const isBest = bestVertices.some(bv => Math.hypot(bv.x - v.x, bv.y - v.y) < 1e-5);
        const px = toX(v.x);
        const py = toY(v.y);
        if (px < padL - 5 || px > W - padR + 5 || py < padT - 5 || py > H - padB + 5) return;
        ctx.fillStyle = isBest ? "#f59e0b" : "#1e3a8a";
        ctx.beginPath();
        ctx.arc(px, py, isBest ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        if (isBest) {
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 12px sans-serif";
          ctx.fillText(`Tối ưu (${fmt(v.x, 2)}, ${fmt(v.y, 2)})`, Math.min(px + 10, W - 135), Math.max(py - 10, padT + 14));
        }
      });

      // Nhãn trục
      ctx.fillStyle = "#334155";
      ctx.font = "12px sans-serif";
      ctx.fillText("x₂", 18, padT + 8);
      ctx.fillText("x₁", W - padR - 14, H - 14);
      ctx.fillText(`0`, toX(0) - 14, toY(0) + 14);
      ctx.fillText(fmt(maxX, 1), W - padR - 26, toY(0) + 14);
      ctx.fillText(fmt(maxY, 1), toX(0) - 34, padT + 10);
    }

    function solveLP() {
      const sense = senseEl.value;
      const c1 = parseFloat(c1El.value) || 0;
      const c2 = parseFloat(c2El.value) || 0;
      const planes = buildHalfPlanes(constraints, nonnegEl.checked);
      const vertices = computeIntersections(planes);

      if (vertices.length === 0) {
        resultEl.className = "result-box err";
        resultEl.innerHTML = "<p><strong>Miền nghiệm rỗng (Infeasible):</strong> Không có điểm (x₁, x₂) nào đồng thời thỏa mãn tất cả các ràng buộc.</p>";
        drawLPPlot(planes, [], [], c1, c2, null, sense);
        return;
      }

      const unbounded = hasUnboundedImprovingRay(planes, c1, c2, sense);
      if (unbounded) {
        resultEl.className = "result-box warn";
        resultEl.innerHTML = `<p><strong>Bài toán không bị chặn (Unbounded):</strong> Hàm mục tiêu Z = ${fmt(c1)}x₁ + ${fmt(c2)}x₂ có thể tiến ra ${sense === "max" ? "+∞" : "−∞"} trên miền ràng buộc hiện tại.</p>`;
        drawLPPlot(planes, vertices, [], c1, c2, null, sense);
        return;
      }

      const evaluated = vertices.map(v => ({
        ...v,
        z: cleanZero(c1 * v.x + c2 * v.y)
      }));

      let bestZ = evaluated[0].z;
      evaluated.forEach(v => {
        if (sense === "max" ? v.z > bestZ : v.z < bestZ) bestZ = v.z;
      });
      const bestVertices = evaluated.filter(v => Math.abs(v.z - bestZ) < 1e-6);

      resultEl.className = "result-box ok";
      resultEl.innerHTML = `
        <p><strong>Phương án tối ưu (${sense === "max" ? "Tối đa hóa" : "Tối thiểu hóa"} Z):</strong></p>
        <p>
          <strong>x₁* = ${fmt(bestVertices[0].x)}</strong> &nbsp;|&nbsp;
          <strong>x₂* = ${fmt(bestVertices[0].y)}</strong> &nbsp;|&nbsp;
          <strong>Z* = ${fmt(bestZ)}</strong>
          ${bestVertices.length > 1 ? ` <span class="badge badge-accent">Có vô số phương án tối ưu dọc cạnh nối ${bestVertices.length} đỉnh</span>` : ""}
        </p>
        <table class="data-table">
          <thead>
            <tr><th>Đỉnh cực biên</th><th>x₁</th><th>x₂</th><th>Giá trị Z = ${fmt(c1)}x₁ + ${fmt(c2)}x₂</th></tr>
          </thead>
          <tbody>
            ${evaluated
              .map((v, idx) => {
                const isBest = Math.abs(v.z - bestZ) < 1e-6;
                return `<tr class="${isBest ? "highlight-row" : ""}">
                  <td>Đỉnh ${idx + 1}${isBest ? " ★" : ""}</td>
                  <td>${fmt(v.x)}</td>
                  <td>${fmt(v.y)}</td>
                  <td>${fmt(v.z)}</td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      `;
      drawLPPlot(planes, vertices, bestVertices, c1, c2, bestZ, sense);
    }

    document.getElementById("lp-add-constraint")?.addEventListener("click", () => {
      if (constraints.length >= 6) return;
      constraints.push({ a1: 1, a2: 1, op: "<=", b: 50 });
      renderConstraints();
    });

    document.getElementById("lp-solve")?.addEventListener("click", solveLP);
    nonnegEl.addEventListener("change", solveLP);

    root.querySelectorAll("[data-lp-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.lpPreset === "profit") {
          senseEl.value = "max";
          c1El.value = "40";
          c2El.value = "30";
          nonnegEl.checked = true;
          constraints = [
            { a1: 2, a2: 1, op: "<=", b: 100 },
            { a1: 1, a2: 1, op: "<=", b: 80 },
            { a1: 1, a2: 0, op: "<=", b: 40 }
          ];
        } else {
          senseEl.value = "min";
          c1El.value = "3";
          c2El.value = "5";
          nonnegEl.checked = true;
          constraints = [
            { a1: 2, a2: 1, op: ">=", b: 12 },
            { a1: 1, a2: 2, op: ">=", b: 10 },
            { a1: 1, a2: 1, op: ">=", b: 8 }
          ];
        }
        renderConstraints();
        solveLP();
      });
    });

    renderConstraints();
    solveLP();
  }

  /* =======================================================================
     5. TRANG TỔNG KẾT: TRẮC NGHIỆM ÔN TẬP NHANH
     ======================================================================= */
  function initQuiz() {
    const container = document.getElementById("quiz-container");
    if (!container) return;

    const questions = [
      {
        q: "Điều kiện để thực hiện phép nhân hai ma trận A · B là gì?",
        options: [
          "Hai ma trận phải có cùng số hàng và cùng số cột",
          "Số cột của A bằng số hàng của B",
          "Số hàng của A bằng số cột của B",
          "Cả A và B đều phải là ma trận vuông"
        ],
        answer: 1,
        explain: "Nếu A có cỡ m × p và B có cỡ p × n thì tích AB xác định và có cỡ m × n."
      },
      {
        q: "Ma trận vuông A có ma trận nghịch đảo A⁻¹ khi và chỉ khi nào?",
        options: [
          "det(A) = 0",
          "Mọi phần tử của A đều dương",
          "det(A) ≠ 0",
          "A là ma trận đối xứng"
        ],
        answer: 2,
        explain: "Ma trận vuông khả nghịch khi và chỉ khi định thức của nó khác 0 (det(A) ≠ 0)."
      },
      {
        q: "Trong mô hình cân bằng thị trường cho 1 mặt hàng, điểm cân bằng xảy ra khi:",
        options: [
          "Lượng cung bằng lượng cầu (Qs = Qd)",
          "Giá bằng 0 (P = 0)",
          "Lượng cung lớn hơn lượng cầu",
          "Độ dốc đường cung bằng 0"
        ],
        answer: 0,
        explain: "Thị trường cân bằng tại mức giá P* làm cho lượng cung Qs bằng lượng cầu Qd."
      },
      {
        q: "Trong mô hình Input–Output của Leontief, công thức tìm vectơ tổng sản lượng X là:",
        options: [
          "X = (I + A) · D",
          "X = (I − A)⁻¹ · D",
          "X = A⁻¹ · D",
          "X = (A − I) · D"
        ],
        answer: 1,
        explain: "Từ phương trình cân đối X = AX + D ⇒ (I − A)X = D ⇒ X = (I − A)⁻¹D."
      },
      {
        q: "Trong bài toán quy hoạch tuyến tính 2 biến có miền nghiệm đóng và bị chặn, phương án tối ưu luôn đạt được tại:",
        options: [
          "Tâm của miền nghiệm",
          "Một điểm bất kỳ nằm ngoài miền nghiệm",
          "Ít nhất một điểm cực biên (đỉnh) của miền nghiệm",
          "Gốc tọa độ (0, 0)"
        ],
        answer: 2,
        explain: "Theo định lý cơ bản của quy hoạch tuyến tính, giá trị tối ưu luôn đạt được tại ít nhất một đỉnh của miền nghiệm."
      }
    ];

    const listEl = document.createElement("div");
    listEl.className = "quiz-list";

    questions.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "quiz-item";
      card.innerHTML = `
        <p style="margin-bottom:6px"><strong>Câu ${idx + 1}:</strong> ${escapeHtml(item.q)}</p>
        <div class="quiz-options">
          ${item.options
            .map(
              (opt, optIdx) => `
            <label class="quiz-option">
              <input type="radio" name="q_${idx}" value="${optIdx}">
              <span>${escapeHtml(opt)}</span>
            </label>`
            )
            .join("")}
        </div>
        <div class="quiz-feedback hidden"></div>
      `;
      listEl.appendChild(card);
    });

    const actions = document.createElement("div");
    actions.className = "control-row";
    actions.style.marginTop = "18px";
    actions.innerHTML = `
      <button type="button" class="btn btn-primary" id="quiz-submit">Chấm điểm</button>
      <button type="button" class="btn btn-outline" id="quiz-reset">Làm lại</button>
      <span id="quiz-score" style="font-weight:700;color:var(--primary)"></span>
    `;

    container.appendChild(listEl);
    container.appendChild(actions);

    document.getElementById("quiz-submit").addEventListener("click", () => {
      let score = 0;
      listEl.querySelectorAll(".quiz-item").forEach((card, idx) => {
        const selected = card.querySelector(`input[name="q_${idx}"]:checked`);
        const feedback = card.querySelector(".quiz-feedback");
        const labels = card.querySelectorAll(".quiz-option");
        labels.forEach(l => l.classList.remove("correct", "wrong"));

        const ans = questions[idx].answer;
        labels[ans].classList.add("correct");

        if (selected && Number(selected.value) === ans) {
          score++;
          feedback.textContent = `✔ Chính xác! ${questions[idx].explain}`;
          feedback.style.color = "var(--ok-text)";
        } else {
          if (selected) {
            labels[Number(selected.value)].classList.add("wrong");
          }
          feedback.textContent = `✘ Chưa đúng. ${questions[idx].explain}`;
          feedback.style.color = "var(--err-text)";
        }
        feedback.classList.remove("hidden");
      });
      document.getElementById("quiz-score").textContent = `Kết quả: ${score} / ${questions.length} câu đúng`;
    });

    document.getElementById("quiz-reset").addEventListener("click", () => {
      listEl.querySelectorAll("input[type='radio']").forEach(r => (r.checked = false));
      listEl.querySelectorAll(".quiz-option").forEach(l => l.classList.remove("correct", "wrong"));
      listEl.querySelectorAll(".quiz-feedback").forEach(f => f.classList.add("hidden"));
      document.getElementById("quiz-score").textContent = "";
    });
  }

  /* ================= KHỞI TẠO KHI TẢI TRANG ================= */
  document.addEventListener("DOMContentLoaded", () => {
    initMatrixExplorer();
    initMatrixCalculator();
    initEconLab();
    initLPLab();
    initQuiz();
  });
})();
