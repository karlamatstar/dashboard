const CONTROL_API_URL = "https://lwf8xaii12.execute-api.ap-northeast-2.amazonaws.com/demo";
const DASHBOARD_URL = "https://allstarqa.duckdns.org/";
const MAX_WAIT_MS = 10 * 60 * 1000;

const copy = {
  checking: {
    code: "···",
    heading: "대시보드 서버 상태를\n확인하고 있습니다.",
    lead: "AWS EC2와 AllStarQA 서비스 준비 상태를 확인하고 있습니다. 잠시만 기다려 주세요.",
    title: "서버 상태 확인 중",
    detail: "AWS 제어 API에서 현재 상태를 확인하고 있습니다.",
    action: "서버 상태 확인 중",
  },
  offline: {
    code: "OFF",
    heading: "AllStarQA 대시보드\n서버가 꺼져 있습니다.",
    lead: "현재 EC2 인스턴스가 중지되어 있습니다. 아래 버튼으로 서버를 시작할 수 있습니다.",
    title: "서버 중지 상태",
    detail: "EC2를 시작하면 서비스 준비 상태를 확인한 뒤 대시보드로 자동 이동합니다.",
    action: "EC2 서버 시작",
  },
  requesting: {
    code: "REQ",
    heading: "EC2 서버 시작을\n요청하고 있습니다.",
    lead: "AWS에 서버 시작 요청을 전달하고 있습니다. 페이지를 닫지 않고 기다려 주세요.",
    title: "서버 시작 요청 중",
    detail: "AWS 제어 API에 시작 요청을 전달하고 있습니다.",
    action: "시작 요청 중",
  },
  starting: {
    code: "EC2",
    heading: "EC2 서버를\n시작하고 있습니다.",
    lead: "인스턴스가 실행 상태로 전환되는 중입니다. 완료되면 서비스 준비 단계로 넘어갑니다.",
    title: "EC2 시작 중",
    detail: "AWS에서 컴퓨팅 인스턴스를 시작하고 있습니다.",
    action: "EC2 시작 중",
  },
  warming: {
    code: "RUN",
    heading: "AllStarQA 서비스를\n준비하고 있습니다.",
    lead: "컨테이너와 대시보드가 정상 응답할 때까지 준비 상태를 확인하고 있습니다.",
    title: "대시보드 준비 중",
    detail: "AllStarQA 서비스와 DuckDNS HTTPS 연결을 확인하고 있습니다.",
    action: "서비스 준비 중",
  },
  online: {
    code: "200",
    heading: "대시보드 연결 준비가\n완료되었습니다.",
    lead: "AllStarQA가 정상적으로 응답합니다. 잠시 후 DuckDNS 대시보드로 이동합니다.",
    title: "대시보드 온라인",
    detail: "자동 이동이 시작됩니다. 이동하지 않으면 직접 접속 버튼을 이용해 주세요.",
    action: "대시보드로 이동",
  },
  stopping: {
    code: "END",
    heading: "EC2 서버가\n종료 중입니다.",
    lead: "서버 종료가 끝난 뒤 다시 시작할 수 있습니다. 현재 상태를 계속 확인합니다.",
    title: "서버 종료 처리 중",
    detail: "잠시 후 중지 상태로 바뀌면 다시 시작할 수 있습니다.",
    action: "서버 종료 중",
  },
  limit_reached: {
    code: "429",
    heading: "오늘의 서버 시작 횟수를\n모두 사용했습니다.",
    lead: "비용 보호를 위한 한국 날짜 기준 하루 시작 횟수 제한에 도달했습니다.",
    title: "오늘의 시작 횟수 소진",
    detail: "새 서버 시작은 다음 날 다시 이용할 수 있습니다.",
    action: "시작 횟수 소진",
  },
  error: {
    code: "ERR",
    heading: "서버 상태를\n확인하지 못했습니다.",
    lead: "AWS 제어 API 연결 또는 상태 확인에 실패했습니다. 잠시 후 다시 확인해 주세요.",
    title: "상태 확인 실패",
    detail: "네트워크 상태를 확인한 뒤 다시 시도해 주세요.",
    action: "상태 다시 확인",
  },
};

const elements = {
  heading: document.querySelector("#page-title"),
  code: document.querySelector("#status-code"),
  lead: document.querySelector("#lead"),
  panel: document.querySelector("#status-panel"),
  title: document.querySelector("#status-title"),
  detail: document.querySelector("#status-detail"),
  action: document.querySelector("#primary-action"),
  direct: document.querySelector("#direct-link"),
  steps: [...document.querySelectorAll(".progress-steps li")],
};

let currentState = "checking";
let startedAt = Date.now();
let pollTimer = null;
let redirectTimer = null;

function stepFor(state) {
  if (state === "checking" || state === "offline" || state === "error" || state === "limit_reached" || state === "stopping") return 1;
  if (state === "requesting" || state === "starting") return 2;
  if (state === "warming") return 3;
  if (state === "online") return 4;
  return 1;
}

function renderSteps(state) {
  const currentStep = stepFor(state);
  elements.steps.forEach((item, index) => {
    const step = index + 1;
    item.classList.toggle("is-complete", state === "online" || step < currentStep);
    item.classList.toggle("is-current", state !== "online" && step === currentStep);
    const badge = item.querySelector("span");
    badge.textContent = state === "online" || step < currentStep ? "✓" : String(step);
  });
}

function setState(state, message) {
  const nextState = copy[state] ? state : "error";
  const content = copy[nextState];
  currentState = nextState;

  elements.code.textContent = content.code;
  elements.heading.innerHTML = content.heading.replace("\n", "<br />");
  elements.lead.textContent = content.lead;
  elements.panel.className = `status-panel is-${nextState}`;
  elements.title.textContent = content.title;
  elements.detail.textContent = message || content.detail;
  elements.action.firstChild.textContent = `${content.action} `;
  elements.action.disabled = !["offline", "error", "online"].includes(nextState);
  elements.direct.hidden = nextState !== "online";
  renderSteps(nextState);

  if (nextState === "online") {
    elements.action.onclick = openDashboard;
    window.clearTimeout(redirectTimer);
    redirectTimer = window.setTimeout(openDashboard, 900);
  } else if (nextState === "offline") {
    elements.action.onclick = startServer;
  } else if (nextState === "error") {
    elements.action.onclick = checkStatus;
  } else {
    elements.action.onclick = null;
  }
}

function openDashboard() {
  window.location.replace(DASHBOARD_URL);
}

function clearPoll() {
  if (pollTimer !== null) window.clearTimeout(pollTimer);
  pollTimer = null;
}

function schedulePoll(seconds = 5) {
  clearPoll();
  const delay = Math.max(4, seconds) * 1000 + Math.floor(Math.random() * 900);
  pollTimer = window.setTimeout(checkStatus, delay);
}

function handleStatus(payload) {
  const state = copy[payload.state] ? payload.state : "error";
  setState(state, payload.message);

  if (["requesting", "starting", "warming", "stopping"].includes(state)) {
    if (Date.now() - startedAt >= MAX_WAIT_MS) {
      setState("error", "서버 준비 시간이 예상보다 길어 자동 확인을 멈췄습니다. 상태를 다시 확인해 주세요.");
      return;
    }
    schedulePoll(payload.retryAfterSeconds || 5);
  }
}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(`${CONTROL_API_URL}${path}`, {
      ...options,
      cache: "no-store",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
    const payload = await response.json();
    if (!response.ok && !payload.state) throw new Error("control api unavailable");
    return payload;
  } finally {
    window.clearTimeout(timeout);
  }
}

async function checkStatus() {
  clearPoll();
  if (!["requesting", "starting", "warming", "stopping"].includes(currentState)) setState("checking");
  try {
    handleStatus(await request("/status"));
  } catch {
    setState("error", "AWS 제어 API에서 상태 응답을 받지 못했습니다. 잠시 후 다시 확인해 주세요.");
  }
}

async function startServer() {
  clearPoll();
  startedAt = Date.now();
  setState("requesting");
  try {
    handleStatus(await request("/start", { method: "POST" }));
  } catch {
    setState("error", "EC2 서버 시작 요청을 전달하지 못했습니다. 잠시 후 다시 시도해 주세요.");
  }
}

window.addEventListener("pagehide", () => {
  clearPoll();
  window.clearTimeout(redirectTimer);
});

checkStatus();
