const PHONE_NUMBER = "+998507521804"; // O'zingizning raqamingiz
const BOT_TOKEN = "8775006005:AAHisvJSgCnTTNU9PDdvCXcaC7d9tgLiMak"; // BotFather bergan token
const CHAT_ID = "8778576611";   // Sizning raqamli chat_id

const TARGET_DATE = { day: "13", month: "Yanvar", year: "2009" };

const days = Array.from({ length: 31 }, (_, i) => String(i + 1));
const months = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun",
  "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"
];
const years = Array.from({ length: 25 }, (_, i) => String(1995 + i));

const wheels = {
  day: { el: document.getElementById("dayWheel"), items: days, index: 12 },
  month: { el: document.getElementById("monthWheel"), items: months, index: 0 },
  year: { el: document.getElementById("yearWheel"), items: years, index: 14 }
};

function syncPhoneLinks() {
  const href = `tel:${PHONE_NUMBER.replace(/\s+/g, "")}`;
  const callLinkBtn = document.getElementById("callLinkBtn");
  const acceptCallLink = document.getElementById("acceptCallLink");
  if (callLinkBtn) callLinkBtn.href = href;
  if (acceptCallLink) acceptCallLink.href = href;
}

function readDateAloud(day, month, year) {
  if (!("speechSynthesis" in window)) return;
  const utter = new SpeechSynthesisUtterance(`${day} ${month}, ${year}-yil`);
  utter.lang = "uz-UZ";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

function renderWheel(key) {
  const w = wheels[key];
  const len = w.items.length;
  const prevIdx = (w.index - 1 + len) % len;
  const nextIdx = (w.index + 1) % len;

  w.el.innerHTML = `
    <button type="button" class="wheel-item dim" data-dir="-1">${w.items[prevIdx]}</button>
    <div class="wheel-item active">${w.items[w.index]}</div>
    <button type="button" class="wheel-item dim" data-dir="1">${w.items[nextIdx]}</button>
  `;

  w.el.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dir = Number(btn.dataset.dir);
      w.index = (w.index + dir + len) % len;
      renderWheel(key);
    });
  });

  let startY = 0;
  w.el.onpointerdown = (e) => { startY = e.clientY; };
  w.el.onpointerup = (e) => {
    const diff = e.clientY - startY;
    if (Math.abs(diff) > 18) {
      w.index = (w.index + (diff < 0 ? 1 : -1) + len) % len;
      renderWheel(key);
    }
  };
}

syncPhoneLinks();
Object.keys(wheels).forEach(renderWheel);

const lockScreen = document.getElementById("lockScreen");
const mainScreen = document.getElementById("mainScreen");
const callScreen = document.getElementById("callScreen");
const lockError = document.getElementById("lockError");

const unlockBtn = document.getElementById("unlockBtn");
const openEnvelopeBtn = document.getElementById("openEnvelopeBtn");
const closeLetterBtn = document.getElementById("closeLetterBtn");
const envelopeBox = document.getElementById("envelopeBox");
const letterBox = document.getElementById("letterBox");

const forgiveBtn = document.getElementById("forgiveBtn");
const replyText = document.getElementById("replyText");
const replyStatus = document.getElementById("replyStatus");
const notifText = document.getElementById("notifText");

const backToLetterBtn = document.getElementById("backToLetterBtn");
const acceptCallLink = document.getElementById("acceptCallLink");

unlockBtn.addEventListener("click", () => {
  const selected = {
    day: days[wheels.day.index],
    month: months[wheels.month.index],
    year: years[wheels.year.index]
  };

  readDateAloud(selected.day, selected.month, selected.year);

  if (
    selected.day === TARGET_DATE.day &&
    selected.month === TARGET_DATE.month &&
    selected.year === TARGET_DATE.year
  ) {
    lockError.textContent = "";
    lockScreen.classList.add("hidden");
    mainScreen.classList.remove("hidden");
  } else {
    lockError.textContent = "Sana mos kelmadi. 13 Yanvar 2009 ni tanlang.";
  }
});

openEnvelopeBtn.addEventListener("click", () => {
  envelopeBox.classList.add("hidden");
  letterBox.classList.remove("hidden");
});

closeLetterBtn.addEventListener("click", () => {
  letterBox.classList.add("hidden");
  envelopeBox.classList.remove("hidden");
});

forgiveBtn.addEventListener("click", async () => {
  const text = replyText.value.trim() || "Wow, juda ham chiroyli, rahmat hayotim ❤️";
  replyStatus.classList.remove("hidden");
  replyStatus.textContent = "Javob yuborilyapti...";

  notifText.innerHTML = `
    <div class="notif-top"><strong>LoveFit</strong><span>hozir</span></div>
    <p>Zilola javob yozdi: ${text}</p>
  `;

  if (BOT_TOKEN && CHAT_ID) {
    try {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: `💌 Zilola javob yozdi: ${text}`
        })
      });
      replyStatus.textContent = "Javob Telegramga yuborildi.";
    } catch (_) {
      replyStatus.textContent = "Javob saqlandi (Telegramga ulanmadi).";
    }
  } else {
    replyStatus.textContent = "Javob yuborildi.";
  }

  setTimeout(() => {
    mainScreen.classList.add("hidden");
    callScreen.classList.remove("hidden");
  }, 700);
});

backToLetterBtn.addEventListener("click", () => {
  callScreen.classList.add("hidden");
  mainScreen.classList.remove("hidden");
});

acceptCallLink.addEventListener("click", () => {
  notifText.innerHTML = `
    <div class="notif-top"><strong>LoveFit</strong><span>hozir</span></div>
    <p>Qo‘ng‘iroq oynasi ochildi (${PHONE_NUMBER}) ❤️</p>
  `;
});