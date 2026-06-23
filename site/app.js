const revealItems = document.querySelectorAll("[data-reveal]");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealItems.forEach((item) => revealObserver.observe(item));

function syncReveal() {
  revealItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
      item.classList.add("is-visible");
    }
  });
}

window.addEventListener("scroll", syncReveal, { passive: true });
window.addEventListener("hashchange", () => requestAnimationFrame(syncReveal));
requestAnimationFrame(syncReveal);

const pageSections = document.querySelectorAll("[data-page-section]");
const navLinks = document.querySelectorAll("[data-nav-page]");
let activePage = null;
const hashToPage = {
  home: "home",
  company: "home",
  gap: "home",
  "tengqi-answer": "home",
  products: "products",
  process: "products",
  consultation: "consultation",
};

function showPage(page, targetId = page, replace = false) {
  const pageChanged = activePage !== page;
  activePage = page;
  document.body.dataset.activePage = page;

  pageSections.forEach((section) => {
    section.hidden = section.dataset.pageSection !== page;
    if (!section.hidden && pageChanged) {
      section.querySelectorAll("[data-reveal]").forEach((item) => item.classList.add("is-visible"));
    }
  });
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.navPage === page);
  });

  const urlHash = `#${targetId}`;
  if (replace) history.replaceState({ page, targetId }, "", urlHash);
  else history.pushState({ page, targetId }, "", urlHash);

  requestAnimationFrame(() => {
    const target = document.getElementById(targetId);
    const behavior = replace || pageChanged ? "auto" : "smooth";
    if (targetId === page) {
      window.scrollTo({ top: 0, behavior });
    } else if (target && target.dataset.pageSection === page) {
      const offset = targetId === "tengqi-answer" ? 0 : 84;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
    syncReveal();
    setTimeout(syncReveal, 120);
  });
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href^='#']");
  if (!link) return;
  const targetId = link.getAttribute("href").slice(1);
  const page = link.dataset.navPage || hashToPage[targetId];
  if (!page) return;
  event.preventDefault();
  showPage(page, targetId);
});

window.addEventListener("popstate", () => {
  const targetId = location.hash.slice(1) || "home";
  showPage(hashToPage[targetId] || "home", targetId, true);
});

const initialTarget = location.hash.slice(1) || "home";
showPage(hashToPage[initialTarget] || "home", initialTarget, true);

const initializeBtn = document.getElementById("initializeBtn");
initializeBtn?.addEventListener("click", () => {
  document.body.classList.add("initialized");
  showPage("home", "company");
});

const profileData = {
  intro: {
    path: "当前路径 / Company Profile",
    title: "企业 AI 场景落地服务伙伴",
    lead: "腾旗科技围绕真实业务场景，提供从需求诊断、方案设计、系统部署到长期运维的一体化服务，让 AI 真正进入企业流程。",
    items: [
      ["场景诊断", "梳理流程、岗位痛点与提效机会，明确优先落地场景。"],
      ["系统交付", "围绕客服、销售、知识库、内容生产等场景搭建可用系统。"],
      ["长期运维", "持续监控、效果复盘、版本优化，保障业务稳定运行。"],
    ],
    showSign: true,
  },
  position: {
    path: "当前路径 / Service Positioning",
    title: "打造 AI 时代的企业级能力底座",
    lead: "以业务场景为起点，组合模型、Agent、知识库和系统集成，把 AI 从工具试用推进到稳定上线。",
    items: [
      ["需求诊断", "先判断哪些流程值得 AI 化，避免盲目试点。"],
      ["技术支撑", "统一模型接入、RAG、Agent 与系统集成能力。"],
      ["场景落地", "围绕客服、销售、内容、设计等业务形成可运行入口。"],
    ],
    showSign: false,
  },
  team: {
    path: "当前路径 / Delivery Team",
    title: "技术售后商务协同交付",
    lead: "商务明确边界，技术负责落地，售后负责长期稳定与客户体验，减少企业在多方协作中的沟通损耗。",
    items: [
      ["技术团队", "模型接入、网关架构、RAG / Agent 开发、系统集成与性能调优。"],
      ["售后运维", "服务响应、故障排查、调用监控、用量分析与持续优化。"],
      ["商务 BD", "需求沟通、方案报价、合同推进、客户成功与长期账户经营。"],
    ],
    showSign: false,
  },
  ops: {
    path: "当前路径 / Long-term Operations",
    title: "上线只是开始 持续运营才是落地",
    lead: "系统上线后，腾旗围绕使用数据、知识库质量、提示词策略和业务反馈持续优化，让 AI 能稳定服务业务。",
    items: [
      ["监控告警", "关注调用、成本、错误率与关键业务节点表现。"],
      ["版本优化", "根据真实使用反馈更新知识库、流程和提示词。"],
      ["复盘机制", "定期沉淀效果、问题和下一轮改造路径。"],
    ],
    showSign: false,
  },
};

function renderProfile(key) {
  const data = profileData[key] || profileData.intro;
  document.getElementById("profilePath").textContent = data.path;
  document.getElementById("profileTitle").textContent = data.title;
  document.getElementById("profileLead").textContent = data.lead;
  document.getElementById("profileGrid").innerHTML = data.items
    .map(([title, text]) => `<article><strong>${title}</strong><span>${text}</span></article>`)
    .join("");
  const companySign = document.querySelector(".company-sign");
  if (companySign) companySign.hidden = !data.showSign;
  document.querySelectorAll("[data-profile-tab]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.profileTab === key);
  });
}

document.querySelectorAll("[data-profile-tab]").forEach((button) => {
  button.addEventListener("click", () => renderProfile(button.dataset.profileTab));
});

renderProfile("intro");

const whyData = {
  core: ["关键判断", "不是多买几个工具 而是重做业务机制", "企业真正需要的不是一堆工具账号，而是清晰入口、可调用资料、可验收结果和持续运营。"],
  scene: ["场景散", "想做的场景很多 最先做哪个不清楚", "客服、销售、内容、知识库都可能提效，但如果没有优先级判断，试点会变多，结果会变散。"],
  workflow: ["流程旧", "员工会用工具 公司流程没有改变", "AI 停留在个人试用层面，无法进入需求、任务、验收和复盘流程，就很难形成组织生产力。"],
  data: ["数据难", "资料权限与安全边界没有理顺", "企业知识散落在文档、群聊和系统中，数据不敢放、不会管，AI 的可用效果自然上不来。"],
  ops: ["运营弱", "上线不是终点 持续维护才有效", "提示词、知识库、业务规则和使用反馈都需要持续优化，这也是很多项目从 Demo 到落地断开的地方。"],
};

let selectedWhy = "";

const whyCardMotionData = {
  scene: ["场景散", "想做的场景很多 最先做哪个不清楚", "客服、销售、内容、知识库都可能提效，但如果没有优先级判断，试点会变多，结果会变散。"],
  workflow: ["流程旧", "员工会用工具 公司流程没有改变", "AI 停留在个人试用层面，无法进入需求、任务、验收和复盘流程，就很难形成组织生产力。"],
  data: ["数据难", "资料权限与安全边界没有理顺", "企业知识散落在文档、群聊和系统中，数据不敢放、不会管，AI 的可用效果自然上不来。"],
  ops: ["运营弱", "上线不是终点 持续维护才有效", "提示词、知识库、业务规则和使用反馈都需要持续优化，这也是很多项目从 Demo 到落地断开的地方。"],
};

function ensureWhyFlyCard() {
  let card = document.querySelector(".why-fly-card");
  if (card) return card;
  card = document.createElement("article");
  card.className = "why-fly-card";
  card.setAttribute("aria-hidden", "true");
  card.innerHTML = "<span></span><h3></h3><p></p>";
  document.querySelector(".why-shell")?.append(card);
  return card;
}

function animateWhyCard(key, source) {
  const data = whyCardMotionData[key];
  const shell = document.querySelector(".why-shell");
  const detail = document.getElementById("whyDetail");
  if (!data || !shell || !detail || !source) return;

  const card = ensureWhyFlyCard();
  card.querySelector("span").textContent = data[0];
  card.querySelector("h3").textContent = data[1];
  card.querySelector("p").textContent = data[2];

  const shellRect = shell.getBoundingClientRect();
  const detailRect = detail.getBoundingClientRect();
  const sourceRect = source.getBoundingClientRect();
  const finalLeft = Math.max(18, detailRect.left - shellRect.left + 28);
  const finalTop = Math.max(18, detailRect.top - shellRect.top + 22);
  const fromX = sourceRect.left - shellRect.left - finalLeft;
  const fromY = sourceRect.top - shellRect.top - finalTop;

  card.style.left = `${finalLeft}px`;
  card.style.top = `${finalTop}px`;
  card.style.setProperty("--from-x", `${fromX}px`);
  card.style.setProperty("--from-y", `${fromY}px`);
  card.classList.remove("is-visible");
  void card.offsetWidth;
  card.classList.add("is-visible");
}

function showWhy(key, highlight = true) {
  const readableWhyData = {
    core: ["WHY NOW", "企业想用 AI 为什么落不了地", "企业真正需要的不是一堆工具账号，而是清晰入口、可调用资料、可验收结果和持续运营。"],
    scene: ["场景散", "想做的场景很多 最先做哪个不清楚", "客服、销售、内容、知识库都可能提效，但如果没有优先级判断，试点会变多，结果会变散。"],
    workflow: ["流程旧", "员工会用工具 公司流程没有改变", "AI 停留在个人试用层面，无法进入需求、任务、验收和复盘流程，就很难形成组织生产力。"],
    data: ["数据难", "资料权限与安全边界没有理顺", "企业知识散落在文档、群聊和系统中，数据不敢放、不会管，AI 的可用效果自然上不来。"],
    ops: ["运营弱", "上线不是终点 持续维护才有效", "提示词、知识库、业务规则和使用反馈都需要持续优化，这也是很多项目从 Demo 到落地断开的地方。"],
  };
  const cleanWhyData = {
    core: ["WHY NOW", "企业想用 AI 为什么落不了地", "企业真正需要的不是一堆工具账号，而是清晰入口、可调用资料、可验收结果和持续运营。"],
    scene: ["场景散", "想做的场景很多 最先做哪个不清楚", "客服、销售、内容、知识库都可能提效，但如果没有优先级判断，试点会变多，结果会变散。"],
    workflow: ["流程旧", "员工会用工具 公司流程没有改变", "AI 停留在个人试用层面，无法进入需求、任务、验收和复盘流程，就很难形成组织生产力。"],
    data: ["数据难", "资料权限与安全边界没有理顺", "企业知识散落在文档、群聊和系统中，数据不敢放、不会管，AI 的可用效果自然上不来。"],
    ops: ["运营弱", "上线不是终点 持续维护才有效", "提示词、知识库、业务规则和使用反馈都需要持续优化，这也是很多项目从 Demo 到落地断开的地方。"],
  };
  const data = cleanWhyData[key] || cleanWhyData.scene || readableWhyData[key] || whyData[key] || whyData.core;
  document.getElementById("whyKicker").textContent = data[0];
  document.getElementById("whyTitle").textContent = data[1];
  document.getElementById("whyText").textContent = data[2];
  const whyDetail = document.getElementById("whyDetail");
  whyDetail.hidden = false;
  whyDetail.classList.remove("is-changing");
  void whyDetail.offsetWidth;
  whyDetail.classList.add("is-changing");
  document.querySelectorAll("[data-why]").forEach((button) => {
    button.classList.toggle("active", highlight && button.dataset.why === key);
  });
}

document.querySelectorAll("[data-why]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedWhy = button.dataset.why;
    showWhy(selectedWhy);
    animateWhyCard(selectedWhy, button);
  });
  button.addEventListener("focus", () => {
    selectedWhy = button.dataset.why;
    showWhy(selectedWhy);
    animateWhyCard(selectedWhy, button);
  });
});

showWhy("scene", false);

const businessData = {
  value: ["腾旗价值", "让企业少走试错路", "用需求诊断、方案设计、系统交付和运维优化，把 AI 变成看得见的降本增效。"],
  diagnosis: ["需求诊断", "找到真正值得 AI 化的高频流程", "先判断哪些流程有重复性、数据基础和可验收指标，避免把 AI 做成一次性演示。"],
  solution: ["方案设计", "把模型、知识库、Agent 与业务规则组合起来", "围绕岗位流程设计系统入口，让 AI 能被团队真实使用，而不是停留在工具清单。"],
  delivery: ["系统交付", "接入现有工具，形成可使用的业务入口", "把 AI 能力接到现有系统、表格、客服、内容或管理流程中，交付可运行版本。"],
  ops: ["运维优化", "持续复盘数据、话术、流程和使用效果", "上线后持续跟踪效果、成本、用量与反馈，让 AI 系统不断贴近真实业务。"],
};

function showBusiness(key, source = "hover") {
  const data = businessData[key] || businessData.diagnosis;
  const detail = document.getElementById("businessDetail");
  const wheel = document.querySelector(".business-wheel");
  document.getElementById("businessKicker").textContent = data[0];
  document.getElementById("businessTitle").textContent = data[1];
  document.getElementById("businessText").textContent = data[2];
  detail?.classList.add("is-visible");
  wheel?.setAttribute("data-active-business", key);
  document.querySelectorAll("[data-business]").forEach((button) => {
    button.classList.toggle("active", button.dataset.business === key);
  });
  if (source === "click") {
    wheel?.classList.remove("business-clicked");
    void wheel?.offsetWidth;
    wheel?.classList.add("business-clicked");
  }
}

document.querySelectorAll("[data-business]").forEach((button) => {
  button.addEventListener("click", () => showBusiness(button.dataset.business, "click"));
  button.addEventListener("mouseenter", () => showBusiness(button.dataset.business, "hover"));
});

function showServicePanel(key) {
  document.querySelectorAll("[data-service-tab]").forEach((button) => {
    button.classList.toggle("active", button.dataset.serviceTab === key);
  });
  document.querySelectorAll(".service-panel .scope-card.active").forEach((card) => {
    card.classList.remove("active");
  });
  document.querySelectorAll("[data-service-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.servicePanel !== key;
  });
  const activeTab = document.querySelector(`[data-service-tab="${key}"]`);
  document.querySelector(".service-os")?.setAttribute("data-active-label", activeTab?.textContent.trim() || "");
}

document.querySelectorAll("[data-service-tab]").forEach((button) => {
  button.addEventListener("click", () => showServicePanel(button.dataset.serviceTab));
});

function ensureServiceDetail(panel) {
  if (!panel) return null;
  let detail = panel.querySelector(".service-detail-card");
  if (!detail) {
    detail = document.createElement("aside");
    detail.className = "service-detail-card";
    detail.innerHTML = "<span></span><h3></h3><p></p>";
    panel.prepend(detail);
  }
  return detail;
}

function activateServiceCard(card) {
  if (!card) return;
  const panel = card.closest("[data-service-panel]");
  const detail = ensureServiceDetail(panel);
  panel?.querySelectorAll(".scope-card").forEach((item) => item.classList.remove("active"));
  card.classList.add("active");
  if (!detail) return;
  detail.querySelector("span").textContent = card.querySelector("i")?.textContent || "";
  detail.querySelector("h3").textContent = card.querySelector("strong")?.textContent || "";
  detail.querySelector("p").textContent = card.querySelector("p")?.textContent || "";
}

document.querySelectorAll(".scope-card").forEach((card) => {
  card.addEventListener("mouseenter", () => activateServiceCard(card));
  card.addEventListener("mouseleave", () => card.classList.remove("active"));
  card.addEventListener("focus", () => activateServiceCard(card));
  card.addEventListener("blur", () => card.classList.remove("active"));
});

showServicePanel("scope");

const rootStyle = document.documentElement.style;
const dragState = {
  active: false,
  startX: 0,
  startY: 0,
  dx: 0,
  dy: 0,
};

function updatePointerVisuals(event) {
  if (document.body.dataset.activePage === "products") return;
  const nx = event.clientX / window.innerWidth - 0.5;
  const ny = event.clientY / window.innerHeight - 0.5;
  if (dragState.active) {
    dragState.dx = Math.max(-90, Math.min(90, event.clientX - dragState.startX));
    dragState.dy = Math.max(-70, Math.min(70, event.clientY - dragState.startY));
  }
  rootStyle.setProperty("--cursor-x", `${event.clientX}px`);
  rootStyle.setProperty("--cursor-y", `${event.clientY}px`);
  rootStyle.setProperty("--scene-x", `${nx * 22 + dragState.dx * 0.08}px`);
  rootStyle.setProperty("--scene-y", `${ny * 18 + dragState.dy * 0.08}px`);
  rootStyle.setProperty("--drag-energy", dragState.active ? "1" : "0");
  document.body.classList.add("pointer-active");
}

if (window.matchMedia("(pointer: fine) and (min-width: 900px)").matches) {
  let pointerFrame = 0;
  window.addEventListener(
    "pointermove",
    (event) => {
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        updatePointerVisuals(event);
      });
    },
    { passive: true }
  );
}

window.addEventListener("pointerdown", (event) => {
  dragState.active = true;
  dragState.startX = event.clientX;
  dragState.startY = event.clientY;
  dragState.dx = 0;
  dragState.dy = 0;
  document.body.classList.add("is-dragging", "pointer-active");
  updatePointerVisuals(event);
});

window.addEventListener("pointerup", () => {
  dragState.active = false;
  dragState.dx = 0;
  dragState.dy = 0;
  rootStyle.setProperty("--drag-energy", "0");
  document.body.classList.remove("is-dragging");
});

window.addEventListener("pointercancel", () => {
  dragState.active = false;
  dragState.dx = 0;
  dragState.dy = 0;
  rootStyle.setProperty("--drag-energy", "0");
  document.body.classList.remove("is-dragging");
});

const hoverTargets = document.querySelectorAll(
  "a, button, summary, .scope-card, .case-showcase, .qr-card, .finder-side button, .desktop-sidebar a"
);
hoverTargets.forEach((target) => {
  target.addEventListener("pointerenter", () => document.body.classList.add("cursor-hover"));
  target.addEventListener("pointerleave", () => document.body.classList.remove("cursor-hover"));
});

const clock = document.getElementById("siteClock");
function updateClock() {
  if (!clock) return;
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = now.toLocaleTimeString("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

updateClock();
setInterval(updateClock, 30000);

window.TengqiSite = {
  showPage,
  renderProfile,
  showWhy,
  showBusiness,
  showServicePanel,
};

const canvas = document.getElementById("engineCanvas");
const ctx = canvas.getContext("2d");
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
let width = 0;
let height = 0;
let dpr = 1;
let time = 0;
let particles = [];

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildParticles();
}

function buildParticles() {
  const count = width < 720 ? 38 : 72;
  particles = Array.from({ length: count }, (_, index) => ({
    angle: (Math.PI * 2 * index) / count,
    radius: Math.min(width, height) * (0.19 + Math.random() * 0.23),
    speed: 0.0015 + Math.random() * 0.0025,
    phase: Math.random() * Math.PI * 2,
    size: 1 + Math.random() * 2,
  }));
}

function drawSoftEngine() {
  const scroll = window.scrollY || 0;
  const heroProgress = Math.min(scroll / Math.max(height, 1), 1);
  const cx = width * 0.5 + pointer.x * 24;
  const cy = height * (0.54 - heroProgress * 0.12) + pointer.y * 18;
  const base = Math.min(width, height) * (width < 720 ? 0.31 : 0.34);
  const dragEnergy = document.body.classList.contains("is-dragging") ? 1 : 0;
  const energy = 1 + dragEnergy * 0.18;

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.globalAlpha = 1 - heroProgress * 0.15;

  const glow = ctx.createRadialGradient(cx, cy, base * 0.1, cx, cy, base * 1.25);
  glow.addColorStop(0, "rgba(96, 165, 250, 0.42)");
  glow.addColorStop(0.32, dragEnergy ? "rgba(34, 211, 238, 0.24)" : "rgba(59, 130, 246, 0.14)");
  glow.addColorStop(0.42, "rgba(168, 85, 247, 0.1)");
  glow.addColorStop(1, "rgba(10, 15, 28, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, base * 1.25 * energy, 0, Math.PI * 2);
  ctx.fill();

  for (let layer = 0; layer < 5; layer += 1) {
    const phase = time * (0.006 + layer * 0.0012) + layer * 1.7;
    const rotation = phase * 0.55;
    const r = base * (0.72 + layer * 0.05) * energy;
    const gradient = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    gradient.addColorStop(0, `rgba(96, 165, 250, ${0.14 - layer * 0.012 + dragEnergy * 0.02})`);
    gradient.addColorStop(0.45, `rgba(34, 211, 238, ${0.12 - layer * 0.008 + dragEnergy * 0.04})`);
    gradient.addColorStop(1, `rgba(168, 85, 247, ${0.1 - layer * 0.008})`);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    for (let i = 0; i <= 220; i += 1) {
      const a = (Math.PI * 2 * i) / 220 + rotation;
      const wobble =
        1 +
        Math.sin(a * 3 + phase) * 0.075 +
        Math.cos(a * 5 - phase * 1.4) * 0.045 +
        Math.sin(a * 2 + pointer.x) * 0.035;
      const x = cx + Math.cos(a) * r * wobble;
      const y = cy + Math.sin(a) * r * 0.76 * wobble;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(147, 197, 253, ${0.08 - layer * 0.01})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "screen";
  for (let band = 0; band < 3; band += 1) {
    const phase = time * (0.01 + band * 0.002) + band * 1.3;
    ctx.strokeStyle = band === 1 ? `rgba(34, 211, 238, ${0.18 + dragEnergy * 0.12})` : `rgba(147, 197, 253, ${0.12 + dragEnergy * 0.05})`;
    ctx.lineWidth = 12 - band * 2 + dragEnergy * 2;
    ctx.beginPath();
    for (let i = 0; i <= 160; i += 1) {
      const a = (Math.PI * 2 * i) / 160 + phase;
      const x = cx + Math.cos(a) * base * (0.76 + band * 0.08);
      const y = cy + Math.sin(a + Math.sin(phase) * 0.25) * base * (0.22 + band * 0.025);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "source-over";
  const particleCoords = [];
  particles.forEach((particle) => {
    particle.angle += particle.speed;
    const a = particle.angle + time * 0.002;
    const x = cx + Math.cos(a) * particle.radius * energy * (1 + Math.sin(time * 0.01 + particle.phase) * 0.05);
    const y = cy + Math.sin(a) * particle.radius * 0.54 * energy;
    const alpha = 0.16 + Math.sin(time * 0.025 + particle.phase) * 0.08 + dragEnergy * 0.08;
    particleCoords.push({ x, y, alpha });
    ctx.fillStyle = `rgba(191, 219, 254, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.arc(x, y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalCompositeOperation = "screen";
  ctx.lineWidth = 1;
  for (let index = 0; index < particleCoords.length; index += 2) {
    const current = particleCoords[index];
    const next = particleCoords[(index + 7) % particleCoords.length];
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.055 + dragEnergy * 0.075})`;
    ctx.beginPath();
    ctx.moveTo(current.x, current.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
  }

  if (dragEnergy) {
    ctx.globalCompositeOperation = "screen";
    for (let beam = 0; beam < 5; beam += 1) {
      const offset = (beam - 2) * base * 0.12;
      ctx.strokeStyle = "rgba(16, 163, 127, 0.11)";
      ctx.lineWidth = 9 - beam;
      ctx.beginPath();
      ctx.ellipse(cx + pointer.x * 46, cy + offset, base * (0.58 + beam * 0.04), base * 0.12, pointer.x * 0.18, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

window.addEventListener("pointerleave", () => {
  pointer.tx = 0;
  pointer.ty = 0;
  document.body.classList.remove("pointer-active", "is-dragging");
  dragState.active = false;
  dragState.dx = 0;
  dragState.dy = 0;
  rootStyle.setProperty("--scene-x", "0px");
  rootStyle.setProperty("--scene-y", "0px");
  rootStyle.setProperty("--drag-energy", "0");
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
drawSoftEngine();
