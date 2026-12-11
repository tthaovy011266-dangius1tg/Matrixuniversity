// Tô sáng mục menu của trang đang mở
const current = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav a").forEach(a => {
  if (a.getAttribute("href") === current) {
    a.classList.add("active");
    a.setAttribute("aria-current", "page");
  }
});

// Nút ☰ trên điện thoại
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
if (toggle && nav) {
  toggle.setAttribute("aria-expanded", "false");
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Đóng menu khi bấm vào một liên kết hoặc bấm ra ngoài trên điện thoại
  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Bộ lọc nhanh cho trang Kho lưu trữ (nếu có)
const filterButtons = document.querySelectorAll("[data-filter]");
const repoSearch = document.querySelector("#repo-search");

function applyRepoFilter() {
  const activeBtn = document.querySelector("[data-filter].active");
  const category = activeBtn ? activeBtn.getAttribute("data-filter") : "all";
  const keyword = (repoSearch ? repoSearch.value : "").trim().toLowerCase();

  document.querySelectorAll(".repo-section").forEach(sec => {
    const secCat = sec.getAttribute("data-category");
    const catMatch = category === "all" || category === secCat;
    let visibleCards = 0;

    sec.querySelectorAll(".link-card").forEach(card => {
      const text = card.textContent.toLowerCase();
      const match = catMatch && (!keyword || text.includes(keyword));
      card.classList.toggle("hidden", !match);
      if (match) visibleCards++;
    });

    sec.classList.toggle("hidden", visibleCards === 0);
  });
}

if (filterButtons.length > 0) {
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      applyRepoFilter();
    });
  });
}

if (repoSearch) {
  repoSearch.addEventListener("input", applyRepoFilter);
}
