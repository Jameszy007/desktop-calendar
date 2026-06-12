const monthTitle = document.querySelector("#monthTitle");
const todayLabel = document.querySelector("#todayLabel");
const calendarGrid = document.querySelector("#calendarGrid");
const eventForm = document.querySelector("#eventForm");
const eventTitle = document.querySelector("#eventTitle");
const eventDate = document.querySelector("#eventDate");
const eventTime = document.querySelector("#eventTime");
const eventSource = document.querySelector("#eventSource");
const agendaList = document.querySelector("#agendaList");
const clearEvents = document.querySelector("#clearEvents");
const desktopModeButton = document.querySelector("#desktopModeButton");
const widgetModeButton = document.querySelector("#widgetModeButton");

const storageKey = "desktop-calendar-events";
const sourceLabels = {
  local: "本地",
  teams: "Teams",
  google: "Google Meet",
  outlook: "Outlook"
};

const holidayCalendar = {
  "2026-01-01": [{ name: "元旦", note: "放假第 1 天 / 共 3 天", type: "holiday" }],
  "2026-01-02": [{ name: "元旦假期", note: "放假第 2 天 / 共 3 天", type: "holiday" }],
  "2026-01-03": [{ name: "元旦假期", note: "放假第 3 天 / 共 3 天", type: "holiday" }],
  "2026-01-04": [{ name: "调休上班", note: "元旦调休", type: "workday" }],
  "2026-02-14": [{ name: "调休上班", note: "春节调休", type: "workday" }],
  "2026-02-15": [{ name: "春节假期", note: "放假第 1 天 / 共 9 天", type: "holiday" }],
  "2026-02-16": [{ name: "春节假期", note: "放假第 2 天 / 共 9 天", type: "holiday" }],
  "2026-02-17": [{ name: "春节", note: "放假第 3 天 / 共 9 天", type: "holiday" }],
  "2026-02-18": [{ name: "春节假期", note: "放假第 4 天 / 共 9 天", type: "holiday" }],
  "2026-02-19": [{ name: "春节假期", note: "放假第 5 天 / 共 9 天", type: "holiday" }],
  "2026-02-20": [{ name: "春节假期", note: "放假第 6 天 / 共 9 天", type: "holiday" }],
  "2026-02-21": [{ name: "春节假期", note: "放假第 7 天 / 共 9 天", type: "holiday" }],
  "2026-02-22": [{ name: "春节假期", note: "放假第 8 天 / 共 9 天", type: "holiday" }],
  "2026-02-23": [{ name: "春节假期", note: "放假第 9 天 / 共 9 天", type: "holiday" }],
  "2026-02-28": [{ name: "调休上班", note: "春节调休", type: "workday" }],
  "2026-04-04": [{ name: "清明节", note: "放假第 1 天 / 共 3 天", type: "holiday" }],
  "2026-04-05": [{ name: "清明假期", note: "放假第 2 天 / 共 3 天", type: "holiday" }],
  "2026-04-06": [{ name: "清明假期", note: "放假第 3 天 / 共 3 天", type: "holiday" }],
  "2026-05-01": [{ name: "劳动节", note: "放假第 1 天 / 共 5 天", type: "holiday" }],
  "2026-05-02": [{ name: "劳动节假期", note: "放假第 2 天 / 共 5 天", type: "holiday" }],
  "2026-05-03": [{ name: "劳动节假期", note: "放假第 3 天 / 共 5 天", type: "holiday" }],
  "2026-05-04": [{ name: "劳动节假期", note: "放假第 4 天 / 共 5 天", type: "holiday" }],
  "2026-05-05": [{ name: "劳动节假期", note: "放假第 5 天 / 共 5 天", type: "holiday" }],
  "2026-05-09": [{ name: "调休上班", note: "劳动节调休", type: "workday" }],
  "2026-06-19": [{ name: "端午节", note: "放假第 1 天 / 共 3 天", type: "holiday" }],
  "2026-06-20": [{ name: "端午假期", note: "放假第 2 天 / 共 3 天", type: "holiday" }],
  "2026-06-21": [{ name: "端午假期", note: "放假第 3 天 / 共 3 天", type: "holiday" }],
  "2026-09-20": [{ name: "调休上班", note: "国庆节调休", type: "workday" }],
  "2026-09-25": [{ name: "中秋节", note: "放假第 1 天 / 共 3 天", type: "holiday" }],
  "2026-09-26": [{ name: "中秋假期", note: "放假第 2 天 / 共 3 天", type: "holiday" }],
  "2026-09-27": [{ name: "中秋假期", note: "放假第 3 天 / 共 3 天", type: "holiday" }],
  "2026-10-01": [{ name: "国庆节", note: "放假第 1 天 / 共 7 天", type: "holiday" }],
  "2026-10-02": [{ name: "国庆节假期", note: "放假第 2 天 / 共 7 天", type: "holiday" }],
  "2026-10-03": [{ name: "国庆节假期", note: "放假第 3 天 / 共 7 天", type: "holiday" }],
  "2026-10-04": [{ name: "国庆节假期", note: "放假第 4 天 / 共 7 天", type: "holiday" }],
  "2026-10-05": [{ name: "国庆节假期", note: "放假第 5 天 / 共 7 天", type: "holiday" }],
  "2026-10-06": [{ name: "国庆节假期", note: "放假第 6 天 / 共 7 天", type: "holiday" }],
  "2026-10-07": [{ name: "国庆节假期", note: "放假第 7 天 / 共 7 天", type: "holiday" }],
  "2026-10-10": [{ name: "调休上班", note: "国庆节调休", type: "workday" }]
};

let visibleDate = new Date();
let selectedDate = toDateKey(new Date());
let events = loadEvents();
let desktopModeEnabled = false;
let widgetModeEnabled = false;

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadEvents() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? [];
  } catch {
    return [];
  }
}

function saveEvents() {
  localStorage.setItem(storageKey, JSON.stringify(events));
}

function getMonthDays(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const start = new Date(firstDay);
  start.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const current = new Date(start);
    current.setDate(start.getDate() + index);
    return current;
  });
}

function applyMode(mode) {
  document.body.classList.remove("mode-normal", "mode-widget", "mode-fullscreen");
  document.body.classList.add(`mode-${mode}`);
  desktopModeEnabled = mode === "fullscreen";
  widgetModeEnabled = mode === "widget";
  syncModeButtons();
  requestAnimationFrame(() => {
    renderCalendar();
    renderAgenda();
  });
}

function renderCalendar() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long"
  });

  todayLabel.textContent = `今天 ${new Intl.DateTimeFormat("zh-CN", {
    weekday: "long",
    month: "short",
    day: "numeric"
  }).format(now)}`;
  monthTitle.textContent = formatter.format(visibleDate);
  calendarGrid.innerHTML = "";

  getMonthDays(visibleDate).forEach((day) => {
    const dateKey = toDateKey(day);
    const dayEvents = events
      .filter((event) => event.date === dateKey)
      .sort((a, b) => a.time.localeCompare(b.time));
    const dayHolidays = holidayCalendar[dateKey] ?? [];

    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "day-cell";
    if (day.getMonth() !== visibleDate.getMonth()) cell.classList.add("outside");
    if (dateKey === toDateKey(now)) cell.classList.add("today");
    if (dateKey === selectedDate) cell.classList.add("selected");

    cell.innerHTML = `<span class="day-number">${day.getDate()}</span>`;
    if (dayHolidays.length > 0) {
      const dots = document.createElement("span");
      dots.className = "day-dots";
      dayHolidays.forEach((holiday) => {
        const dot = document.createElement("span");
        dot.className = `day-dot ${holiday.type}`;
        dot.title = holiday.name;
        dots.appendChild(dot);
      });
      cell.appendChild(dots);
    }

    dayEvents.slice(0, 3).forEach((event) => {
      const pill = document.createElement("span");
      pill.className = "event-pill";
      pill.textContent = `${event.time} ${event.title}`;
      cell.appendChild(pill);
    });

    cell.addEventListener("click", () => {
      selectedDate = dateKey;
      eventDate.value = dateKey;
      renderCalendar();
      renderAgenda();
    });

    calendarGrid.appendChild(cell);
  });
}

function renderAgenda() {
  const dayHolidays = holidayCalendar[selectedDate] ?? [];
  const dayEvents = events
    .filter((event) => event.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  agendaList.innerHTML = "";

  if (dayHolidays.length === 0 && dayEvents.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "这一天没有节假日或安排。";
    agendaList.appendChild(empty);
    return;
  }

  dayHolidays.forEach((holiday) => {
    const item = document.createElement("article");
    item.className = `agenda-item holiday-item ${holiday.type}`;
    item.innerHTML = `
      <span class="agenda-time">${holiday.type === "workday" ? "上班" : "节日"}</span>
      <div>
        <p class="agenda-title">${holiday.name}</p>
        <p class="agenda-source">${holiday.note}</p>
      </div>
    `;
    agendaList.appendChild(item);
  });

  dayEvents.forEach((event) => {
    const item = document.createElement("article");
    item.className = "agenda-item";
    item.innerHTML = `
      <span class="agenda-time">${event.time}</span>
      <div>
        <p class="agenda-title">${event.title}</p>
        <p class="agenda-source">${sourceLabels[event.source] ?? "本地"}</p>
      </div>
    `;
    agendaList.appendChild(item);
  });
}

function syncModeButtons() {
  desktopModeButton.textContent = desktopModeEnabled ? "退出全屏" : "全屏桌面";
  widgetModeButton.textContent = widgetModeEnabled ? "退出小组件" : "小组件";
}

document.querySelector("#previousMonth").addEventListener("click", () => {
  visibleDate = new Date(visibleDate.getFullYear(), visibleDate.getMonth() - 1, 1);
  renderCalendar();
});

document.querySelector("#nextMonth").addEventListener("click", () => {
  visibleDate = new Date(visibleDate.getFullYear(), visibleDate.getMonth() + 1, 1);
  renderCalendar();
});

eventForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const newEvent = {
    id: crypto.randomUUID(),
    title: eventTitle.value.trim(),
    date: eventDate.value,
    time: eventTime.value,
    source: eventSource.value
  };

  if (!newEvent.title || !newEvent.date || !newEvent.time) return;

  events.push(newEvent);
  selectedDate = newEvent.date;
  visibleDate = new Date(`${newEvent.date}T12:00:00`);
  saveEvents();
  eventForm.reset();
  eventDate.value = selectedDate;
  eventTime.value = "09:00";
  renderCalendar();
  renderAgenda();
});

clearEvents.addEventListener("click", () => {
  events = events.filter((event) => event.date !== selectedDate);
  saveEvents();
  renderCalendar();
  renderAgenda();
});

document.querySelector("#minimizeButton").addEventListener("click", () => {
  window.desktopCalendar.minimize();
});

document.querySelector("#maximizeButton").addEventListener("click", () => {
  window.desktopCalendar.toggleMaximize();
});

document.querySelector("#closeButton").addEventListener("click", () => {
  window.desktopCalendar.close();
});

desktopModeButton.addEventListener("click", async () => {
  desktopModeButton.disabled = true;
  try {
    const enabled = await window.desktopCalendar.toggleDesktopMode();
    applyMode(enabled ? "fullscreen" : "normal");
  } catch (error) {
    alert(`全屏模式失败：${error.message}`);
  } finally {
    desktopModeButton.disabled = false;
  }
});

widgetModeButton.addEventListener("click", async () => {
  widgetModeButton.disabled = true;
  try {
    const enabled = await window.desktopCalendar.toggleWidgetMode();
    applyMode(enabled ? "widget" : "normal");
  } catch (error) {
    alert(`小组件模式失败：${error.message}`);
  } finally {
    widgetModeButton.disabled = false;
  }
});

document.addEventListener("keydown", async (event) => {
  if (event.key !== "Escape" || !desktopModeEnabled) return;
  const enabled = await window.desktopCalendar.toggleDesktopMode();
  applyMode(enabled ? "fullscreen" : "normal");
});

window.desktopCalendar.onModeChange(applyMode);
window.desktopCalendar.onWindowResized(() => {
  requestAnimationFrame(renderCalendar);
});

eventDate.value = selectedDate;
applyMode("normal");
