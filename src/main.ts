import "./styles.css";
import * as Astronomy from "astronomy-engine";
// @ts-ignore
import { Kollavarsham } from "kollavarsham";
import { getCurrentWindow, PhysicalPosition } from "@tauri-apps/api/window";
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";

const KOZHIKODE_OBSERVER = new Astronomy.Observer(11.2588, 75.7804, 10);

const GREG_MONTHS_ML = [
  "ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ", "മേയ്", "ജൂൺ",
  "ജൂലൈ", "ഓഗസ്റ്റ്", "സെപ്റ്റംബർ", "ഒക്ടോബർ", "നവംബർ", "ഡിസംബർ",
];

const GREG_MONTHS_EN = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];

const WEEKDAYS_EN = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

const RAHU_KALAM = [
  "04:30 – 06:00 PM",
  "07:30 – 09:00 AM",
  "03:00 – 04:30 PM",
  "12:00 – 01:30 PM",
  "01:30 – 03:00 PM",
  "10:30 – 12:00 PM",
  "09:00 – 10:30 AM",
];

const GULIKA_KALAM = [
  "03:00 – 04:30 PM",
  "01:30 – 03:00 PM",
  "12:00 – 01:30 PM",
  "10:30 – 12:00 PM",
  "09:00 – 10:30 AM",
  "07:30 – 09:00 AM",
  "06:00 – 07:30 AM",
];

const YAMAKANDA_KALAM = [
  "12:00 – 01:30 PM",
  "10:30 – 12:00 PM",
  "09:00 – 10:30 AM",
  "07:30 – 09:00 AM",
  "06:00 – 07:30 AM",
  "03:00 – 04:30 PM",
  "01:30 – 03:00 PM",
];

const ML_MONTH_MAP: Record<string, string> = {
  Chingam: "ചിങ്ങം",
  Kanni: "കന്നി",
  Thulam: "തുലാം",
  Vrischikam: "വൃശ്ചികം",
  Vrishchikam: "വൃശ്ചികം",
  Dhanu: "ധനു",
  Makaram: "മകരം",
  Kumbham: "കുംഭം",
  Meenam: "മീനം",
  Medam: "മേടം",
  Edavam: "ഇടവം",
  Mithunam: "മിഥുനം",
  Karkidakam: "കർക്കടകം",
  Karkitakam: "കർക്കടകം",
};

const NAKSHATRA_LIST_ML = [
  "അശ്വതി", "ഭരണി", "കാർത്തിക", "രോഹിണി", "മകയിരം", "തിരുവാതിര",
  "പുണർതം", "പൂയം", "ആയില്യം", "മകം", "പൂരം", "ഉത്രം",
  "അത്തം", "ചിത്തിര", "ചോതി", "വിശാഖം", "അനിഴം", "തൃക്കേട്ട",
  "മൂലം", "പൂരാടം", "ഉത്രാടം", "തിരുവോണം", "അവിട്ടം", "ചതയം",
  "പൂരുരുട്ടാതി", "ഉത്രട്ടാതി", "രേവതി",
];

const THITHI_NAMES_ML = [
  "പ്രതിപദം", "ദ്വിതീയ", "തൃതീയ", "ചതുർത്ഥി", "പഞ്ചമി",
  "ഷഷ്ഠി", "സപ്തമി", "അഷ്ടമി", "നവമി", "ദശമി",
  "ഏകാദശി", "ദ്വാദശി", "ത്രയോദശി", "ചതുർദ്ദശി", "പൗർണമി",
  "പ്രതിപദം", "ദ്വിതീയ", "തൃതീയ", "ചതുർത്ഥി", "പഞ്ചമി",
  "ഷഷ്ഠി", "സപ്തമി", "അഷ്ടമി", "നവമി", "ദശമി",
  "ഏകാദശി", "ദ്വാദശി", "ത്രയോദശി", "ചതുർദ്ദശി", "അമാവാസി",
];

interface SpecialDayInfo {
  stamp?: string;
  topTag?: string;
  isBankHoliday?: boolean;
  isPublicHoliday?: boolean;
}

const SPECIAL_DAYS: Record<string, SpecialDayInfo> = {
  "01-01": { stamp: "പുതുവത്സരം" },
  "01-02": { stamp: "മന്നം ജയന്തി", isBankHoliday: true, isPublicHoliday: true },
  "01-14": { topTag: "മകരവിളക്ക്" },
  "01-15": { stamp: "തൈപ്പൊങ്കൽ" },
  "01-26": { stamp: "റിപ്പബ്ലിക് ദിനം", isBankHoliday: true, isPublicHoliday: true },
  "05-01": { stamp: "തൊഴിലാളി ദിനം", isBankHoliday: true, isPublicHoliday: true },
  "08-15": { stamp: "സ്വാതന്ത്ര്യദിനം", isBankHoliday: true, isPublicHoliday: true },
  "10-02": { stamp: "ഗാന്ധി ജയന്തി", isBankHoliday: true, isPublicHoliday: true },
  "11-01": { stamp: "കേരളപ്പിറവി" },
  "12-25": { stamp: "ക്രിസ്മസ്", isBankHoliday: true, isPublicHoliday: true },
};

const kv = new Kollavarsham({
  system: "SuryaSiddhanta",
  latitude: 11.2588,
  longitude: 75.7804,
});

const today = new Date();
let currentYear = today.getFullYear();
let currentMonth = today.getMonth();
let selectedDateKey = "";

// --- High-Precision Drik Ganitha Engine via astronomy-engine ---
function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

// Chitra Paksha (Lahiri) Ayanamsa in degrees
function getLahiriAyanamsa(date: Date): number {
  const astroTime = Astronomy.MakeTime(date);
  const yearsSinceJ2000 = astroTime.ut / 365.25;
  return 23.853056 + (50.290966 / 3600) * yearsSinceJ2000;
}

function getSiderealState(date: Date) {
  const ayanamsa = getLahiriAyanamsa(date);
  const sunTrop = Astronomy.SunPosition(date).elon;

  // Topocentric Moon position from Kozhikode (11.2588° N, 75.7804° E)
  const astroTime = Astronomy.MakeTime(date);
  const moonEq = Astronomy.Equator(
    Astronomy.Body.Moon,
    astroTime,
    KOZHIKODE_OBSERVER,
    true,
    true
  );
  const moonEcl = Astronomy.Ecliptic(moonEq.vec);
  const moonTrop = moonEcl.elon;

  const sunSid = norm360(sunTrop - ayanamsa);
  const moonSid = norm360(moonTrop - ayanamsa);
  const elongation = norm360(moonSid - sunSid);

  return { sunSid, moonSid, elongation };
}

function getKozhikodeSunrise(year: number, month: number, day: number): Date {
  // Search starting from 00:00 IST (18:30 UTC of previous day)
  const searchStart = new Date(Date.UTC(year, month, day - 1, 18, 30, 0));
  const rise = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    KOZHIKODE_OBSERVER,
    +1,
    searchStart,
    1
  );
  return rise ? rise.date : new Date(Date.UTC(year, month, day, 0, 50, 0));
}

// Binary search exact timestamp when angle crosses targetDeg
function findCrossingTime(
  startDate: Date,
  targetDeg: number,
  getAngle: (d: Date) => number
): Date {
  let lo = startDate.getTime();
  let hi = lo + 36 * 3600 * 1000; // max 36 hours ahead

  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const ang = getAngle(new Date(mid));
    const diff = norm360(targetDeg - ang);
    // If diff is small (< 180 deg), we haven't crossed targetDeg yet
    if (diff > 0 && diff < 180) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return new Date((lo + hi) / 2);
}

function formatNazhika(nazhikaTotal: number): string {
  const whole = Math.floor(nazhikaTotal);
  const frac = nazhikaTotal - whole;
  if (frac >= 0.875) return `${whole + 1}`;
  if (frac >= 0.625) return `${whole}¾`;
  if (frac >= 0.375) return `${whole}½`;
  if (frac >= 0.125) return `${whole}¼`;
  return `${whole}`;
}

function formatIst(date: Date, sunriseDate: Date): string {
  // Convert UTC timestamp to IST (UTC + 5:30)
  const istMs = date.getTime() + 5.5 * 3600 * 1000;
  const istDate = new Date(istMs);

  const riseIstDay = new Date(sunriseDate.getTime() + 5.5 * 3600 * 1000).getUTCDate();
  const endIstDay = istDate.getUTCDate();
  const nextDayTag = endIstDay !== riseIstDay ? " (Next day)" : "";

  let h = istDate.getUTCHours();
  const m = String(istDate.getUTCMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m} ${ampm}${nextDayTag}`;
}

function getDailyPanchangam(dateObj: Date) {
  const sunrise = getKozhikodeSunrise(
    dateObj.getFullYear(),
    dateObj.getMonth(),
    dateObj.getDate()
  );
  const nextSunrise = getKozhikodeSunrise(
    dateObj.getFullYear(),
    dateObj.getMonth(),
    dateObj.getDate() + 1
  );
  const dayDurationHrs = (nextSunrise.getTime() - sunrise.getTime()) / 3600000;
  const nazhikaPerHour = 60 / dayDurationHrs; // Exact local Dinamana scaling (60 Nazhika = 1 local solar day)

  const stateAtSunrise = getSiderealState(sunrise);

  // 1. Nakshatram
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(stateAtSunrise.moonSid / nakSpan);
  const nextNakDeg = norm360((nakIdx + 1) * nakSpan);
  const nakEndDate = findCrossingTime(
    sunrise,
    nextNakDeg,
    (d) => getSiderealState(d).moonSid
  );
  const nakHours = (nakEndDate.getTime() - sunrise.getTime()) / 3600000;
  const nakNazhika = nakHours * nazhikaPerHour;

  let starLine = `${NAKSHATRA_LIST_ML[nakIdx]} ${
    nakNazhika > 60 ? "60" : formatNazhika(nakNazhika)
  }`;
  let starModal = `${NAKSHATRA_LIST_ML[nakIdx]} (${
    nakNazhika > 60 ? "60" : formatNazhika(nakNazhika)
  } നാഴിക)`;
  let nakEndIst = formatIst(nakEndDate, sunrise);

  // Check if a second Nakshatram also ends before next sunrise (e.g., Jan 23: പൂയം 1¾ ആയില്യം 54½)
  if (nakNazhika < 60) {
    const secondNakIdx = (nakIdx + 1) % 27;
    const secondNakDeg = norm360((secondNakIdx + 1) * nakSpan);
    const secondNakEnd = findCrossingTime(
      nakEndDate,
      secondNakDeg,
      (d) => getSiderealState(d).moonSid
    );
    const secondNakNazhika =
      ((secondNakEnd.getTime() - sunrise.getTime()) / 3600000) * nazhikaPerHour;
    if (secondNakNazhika <= 60) {
      starLine = `${NAKSHATRA_LIST_ML[nakIdx]} ${formatNazhika(nakNazhika)} ${
        NAKSHATRA_LIST_ML[secondNakIdx]
      } ${formatNazhika(secondNakNazhika)}`;
      starModal += ` → ${NAKSHATRA_LIST_ML[secondNakIdx]} (${formatNazhika(
        secondNakNazhika
      )} നാഴിക)`;
    }
  }

  // 2. Thithi
  const thithiIdx = Math.floor(stateAtSunrise.elongation / 12);
  const nextThithiDeg = norm360((thithiIdx + 1) * 12);
  const thithiEndDate = findCrossingTime(
    sunrise,
    nextThithiDeg,
    (d) => getSiderealState(d).elongation
  );
  const thithiHours = (thithiEndDate.getTime() - sunrise.getTime()) / 3600000;
  const thithiNazhika = thithiHours * nazhikaPerHour;

  let thithiLine = `${THITHI_NAMES_ML[thithiIdx]} ${
    thithiNazhika > 60 ? "60" : formatNazhika(thithiNazhika)
  }`;
  let thithiModal = `${THITHI_NAMES_ML[thithiIdx]} (${
    thithiNazhika > 60 ? "60" : formatNazhika(thithiNazhika)
  } നാഴിക)`;
  let thithiEndIst = formatIst(thithiEndDate, sunrise);

  // Check if a second Thithi also ends before next sunrise
  let secondThithiIdx = -1;
  if (thithiNazhika < 60) {
    secondThithiIdx = (thithiIdx + 1) % 30;
    const secondThithiDeg = norm360((secondThithiIdx + 1) * 12);
    const secondThithiEnd = findCrossingTime(
      thithiEndDate,
      secondThithiDeg,
      (d) => getSiderealState(d).elongation
    );
    const secondThithiNazhika =
      ((secondThithiEnd.getTime() - sunrise.getTime()) / 3600000) *
      nazhikaPerHour;
    if (secondThithiNazhika <= 60) {
      thithiLine = `${THITHI_NAMES_ML[thithiIdx]} ${formatNazhika(
        thithiNazhika
      )} ${THITHI_NAMES_ML[secondThithiIdx]} ${formatNazhika(
        secondThithiNazhika
      )}`;
      thithiModal += ` → ${THITHI_NAMES_ML[secondThithiIdx]} (${formatNazhika(
        secondThithiNazhika
      )} നാഴിക)`;
    }
  }

  // 3. Vratham / Lunar Observances (checks active Thithi at sunrise or pradosha/ekadashi window)
  let observance = "";
  if (thithiIdx === 10 || thithiIdx === 25) observance = "ഏകാദശിവ്രതം";
  else if (
    thithiIdx === 12 ||
    thithiIdx === 27 ||
    secondThithiIdx === 12 ||
    secondThithiIdx === 27
  )
    observance = "പ്രദോഷവ്രതം";
  else if (thithiIdx === 29) observance = "● അമാവാസി";
  else if (thithiIdx === 14) observance = "○ പൗർണമി";
  else if (thithiIdx === 5 || thithiIdx === 20) observance = "ഷഷ്ഠിവ്രതം";

  return {
    starName: starLine,
    nakNazhikaStr: "",
    nakModalText: starModal,
    nakEndIst,
    thithiName: thithiLine,
    thithiNazhikaStr: "",
    thithiModalText: thithiModal,
    thithiEndIst,
    observance,
  };
}

interface ReminderItem {
  text: string;
  time: string;
  gcalEventId?: string;
  notifiedOn?: string;
}

function getReminders(): Record<string, ReminderItem[]> {
  try {
    return JSON.parse(localStorage.getItem("ml_cal_reminders_v2") || "{}");
  } catch {
    return {};
  }
}

function saveReminders(data: Record<string, ReminderItem[]>) {
  localStorage.setItem("ml_cal_reminders_v2", JSON.stringify(data));
}

const gcalInput = document.getElementById("gcal-webhook-input") as HTMLInputElement;
gcalInput.value = localStorage.getItem("ml_cal_gcal_url") || "";
gcalInput.addEventListener("change", () => {
  localStorage.setItem("ml_cal_gcal_url", gcalInput.value.trim());
});

async function syncReminderToGoogleCalendar(
  dateKey: string,
  item: ReminderItem,
  mlSubtitle: string
): Promise<string | undefined> {
  const webhookUrl = (localStorage.getItem("ml_cal_gcal_url") || "").trim();
  if (!webhookUrl) return undefined;

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "create",
        date: dateKey,
        time: item.time,
        title: `${item.text} (${mlSubtitle})`,
        description: `Malayalam Calendar • ${mlSubtitle}`,
      }),
    });
    const json = await res.json();
    return json.ok ? json.eventId : undefined;
  } catch (err) {
    console.warn("Google Calendar sync failed:", err);
    return undefined;
  }
}

async function deleteReminderFromGoogleCalendar(eventId?: string) {
  const webhookUrl = (localStorage.getItem("ml_cal_gcal_url") || "").trim();
  if (!webhookUrl || !eventId) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "delete", eventId }),
    });
  } catch (err) {
    console.warn("Google Calendar delete failed:", err);
  }
}

async function fireWindowsToast(title: string, body: string) {
  try {
    let granted = await isPermissionGranted();
    if (!granted) {
      const perm = await requestPermission();
      granted = perm === "granted";
    }
    if (granted) {
      sendNotification({ title, body });
    }
  } catch (err) {
    console.warn("Windows toast failed:", err);
  }
}

function startWindowsToastScheduler() {
  const checkDue = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const todayKey = `${yyyy}-${mm}-${dd}`;
    const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    const all = getReminders();
    const items = all[todayKey];
    if (!items || items.length === 0) return;

    let changed = false;
    const mlToday = kv.fromGregorianDate(now);
    const pToday = getDailyPanchangam(now);
    const subtitle = `${getMlMonth(mlToday)} ${mlToday.date} • ${pToday.starName}`;

    items.forEach((item) => {
      if (item.notifiedOn !== todayKey && currentHHMM >= item.time) {
        item.notifiedOn = todayKey;
        changed = true;
        fireWindowsToast(
          `മലയാളം കലണ്ടർ (${subtitle})`,
          `⏰ ${item.time} — ${item.text}`
        );
      }
    });

    if (changed) saveReminders(all);
  };

  checkDue();
  window.setInterval(checkDue, 30_000);
}

function getMlMonth(mlData: any): string {
  if (mlData.mlMasaName) return mlData.mlMasaName;
  const raw = mlData.masaName || "";
  return ML_MONTH_MAP[raw] || raw;
}

function renderCalendar(year: number, month: number) {
  const gridEl = document.getElementById("calendar-grid")!;
  gridEl.innerHTML = "";

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = firstDay.getDay();
  const totalDays = lastDay.getDate();

  const firstMl = kv.fromGregorianDate(firstDay);
  const lastMl = kv.fromGregorianDate(lastDay);

  const m1 = getMlMonth(firstMl);
  const m2 = getMlMonth(lastMl);

  document.getElementById("kv-year")!.textContent =
    firstMl.year === lastMl.year
      ? `${firstMl.year}`
      : `${firstMl.year} - ${lastMl.year}`;

  document.getElementById("ml-months-span")!.textContent =
    m1 === m2 ? m1 : `${m1} - ${m2}`;

  document.getElementById("greg-month-ml")!.textContent = GREG_MONTHS_ML[month];
  document.getElementById("greg-year")!.textContent = String(year);
  document.getElementById("greg-month-en")!.textContent = GREG_MONTHS_EN[month];

  const reminders = getReminders();

  // Leading empty cells (clean blank grid slots)
  for (let i = 0; i < startWeekday; i++) {
    const empty = document.createElement("div");
    empty.className = "day-cell empty";
    gridEl.appendChild(empty);
  }

  let saturdayCount = 0;

  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(year, month, d);
    const weekday = dateObj.getDay();
    if (weekday === 6) saturdayCount++;

    const mlData = kv.fromGregorianDate(dateObj);
    const panchangam = getDailyPanchangam(dateObj);

    const mm = String(month + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    const dateKey = `${year}-${mm}-${dd}`;
    const mmdd = `${mm}-${dd}`;

    const mlDayNum = mlData.date;
    const mlMonth = getMlMonth(mlData);
    const isVishu = mlMonth === "മേടം" && mlDayNum === 1;

    const special: SpecialDayInfo = { ...(SPECIAL_DAYS[mmdd] || {}) };
    if (isVishu) {
      special.stamp = "വിഷു";
      special.isBankHoliday = true;
      special.isPublicHoliday = true;
    } else if (mmdd === "04-14") {
      special.stamp = "അംബേദ്കർ ജയന്തി";
      special.isBankHoliday = true;
      special.isPublicHoliday = true;
    }

    const isSecondOrFourthSat =
      weekday === 6 && (saturdayCount === 2 || saturdayCount === 4);

    const cell = document.createElement("div");
    cell.className = "day-cell";
    if (weekday === 0) cell.classList.add("sunday");
    if (special.isPublicHoliday) cell.classList.add("holiday");
    if (isSecondOrFourthSat) cell.classList.add("second-fourth-sat");
    if (
      d === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    ) {
      cell.classList.add("today");
    }

    const hasReminders = (reminders[dateKey] || []).length > 0;

    // Top Strip
    let topStripHtml = "";
    if (special.isBankHoliday || isSecondOrFourthSat) {
      topStripHtml = `<div class="bank-holiday-bar">ബാങ്ക് അവധി</div>`;
    } else if (special.topTag || panchangam.observance) {
      topStripHtml = `<span class="vratham-tag">${
        special.topTag || panchangam.observance
      }</span>`;
    }

    // Center Translucent Overlay Stamp
    let stampText = "";
    let stampClasses = "center-stamp";
    if (mlDayNum === 1 && special.stamp) {
      stampText = `${mlMonth}<br/>${special.stamp}`;
      stampClasses += " ml-month-start dual-stamp";
    } else if (mlDayNum === 1) {
      stampText = mlMonth;
      stampClasses += " ml-month-start";
    } else if (special.stamp) {
      stampText = special.stamp;
    } else if (saturdayCount === 2 && weekday === 6) {
      stampText = "രണ്ടാം ശനി";
    } else if (saturdayCount === 4 && weekday === 6) {
      stampText = "നാലാം ശനി";
    }

    const stampHtml = stampText
      ? `<div class="${stampClasses}">${stampText}</div>`
      : "";

    const holidayLabel =
      special.stamp ||
      (isSecondOrFourthSat
        ? `${saturdayCount === 2 ? "രണ്ടാം" : "നാലാം"} ശനിയാഴ്ച (Bank Holiday)`
        : "");

    cell.innerHTML = `
      <div class="cell-top-strip">${topStripHtml}</div>
      <div class="center-num-wrap ${stampText ? "has-stamp" : ""}">
        <div class="greg-num">${d}</div>
        ${stampHtml}
      </div>
      ${hasReminders ? '<span class="reminder-dot" title="Saved reminder"></span>' : ""}
      <div class="cell-bottom">
        <span class="ml-day-num ${mlDayNum === 1 ? "is-first" : ""}">${mlDayNum}</span>
        <div class="panchangam-lines">
          <span class="ml-star">${panchangam.starName} ${panchangam.nakNazhikaStr}</span>
          <span class="ml-thithi">${panchangam.thithiName} ${panchangam.thithiNazhikaStr}</span>
        </div>
      </div>
    `;

    cell.addEventListener("click", () =>
      openDayModal(
        dateObj,
        dateKey,
        mlData,
        panchangam,
        holidayLabel || panchangam.observance
      )
    );

    gridEl.appendChild(cell);
  }

  // Trailing empty cells
  const totalCellsUsed = startWeekday + totalDays;
  const remainder = totalCellsUsed % 7;
  const trailingCount = remainder === 0 ? 0 : 7 - remainder;
  for (let i = 0; i < trailingCount; i++) {
    const empty = document.createElement("div");
    empty.className = "day-cell empty";
    gridEl.appendChild(empty);
  }
}

function openDayModal(
  dateObj: Date,
  dateKey: string,
  mlData: any,
  panchangam: ReturnType<typeof getDailyPanchangam>,
  specialNote?: string
) {
  selectedDateKey = dateKey;
  const modal = document.getElementById("day-modal")!;
  const wday = dateObj.getDay();

  const gregFormatted = `${String(dateObj.getDate()).padStart(2, "0")} ${
    GREG_MONTHS_EN[dateObj.getMonth()]
  } ${dateObj.getFullYear()}, ${WEEKDAYS_EN[wday]}`;

  document.getElementById("modal-greg-date")!.textContent = gregFormatted;
  document.getElementById("modal-ml-full")!.textContent = `കൊല്ലവർഷം ${
    mlData.year
  } • ${getMlMonth(mlData)} ${mlData.date}`;

  document.getElementById("modal-nakshatra")!.textContent =
    panchangam.nakModalText;
  document.getElementById("modal-nakshatra-end")!.textContent =
    `Ends at ${panchangam.nakEndIst} IST`;

  document.getElementById("modal-thithi")!.textContent =
    panchangam.thithiModalText;
  document.getElementById("modal-thithi-end")!.textContent =
    `Ends at ${panchangam.thithiEndIst} IST`;

  document.getElementById("modal-rahu")!.textContent = RAHU_KALAM[wday];
  document.getElementById("modal-gulika")!.textContent = GULIKA_KALAM[wday];
  document.getElementById("modal-yamakanda")!.textContent =
    YAMAKANDA_KALAM[wday];

  const holidayEl = document.getElementById("modal-holiday-banner")!;
  if (specialNote) {
    holidayEl.textContent = `വിശേഷദിനം: ${specialNote}`;
    holidayEl.classList.remove("hidden");
  } else {
    holidayEl.classList.add("hidden");
  }

  renderModalReminders();
  modal.classList.remove("hidden");
}

function renderModalReminders() {
  const listEl = document.getElementById("reminder-list")!;
  listEl.innerHTML = "";
  const all = getReminders();
  const items = all[selectedDateKey] || [];

  items.forEach((item, idx) => {
    const li = document.createElement("li");
    const syncBadge = item.gcalEventId ? " 📅" : "";
    li.innerHTML = `<span><strong>${item.time}</strong> — ${item.text}${syncBadge}</span><button class="del-rem" data-idx="${idx}">✕</button>`;
    li.querySelector("button")!.addEventListener("click", async () => {
      const removed = items.splice(idx, 1)[0];
      all[selectedDateKey] = items;
      saveReminders(all);
      renderModalReminders();
      renderCalendar(currentYear, currentMonth);
      await deleteReminderFromGoogleCalendar(removed?.gcalEventId);
    });
    listEl.appendChild(li);
  });
}

document.getElementById("add-reminder-btn")!.addEventListener("click", async () => {
  const input = document.getElementById("reminder-input") as HTMLInputElement;
  const timeInput = document.getElementById("reminder-time") as HTMLInputElement;
  const btn = document.getElementById("add-reminder-btn") as HTMLButtonElement;

  const val = input.value.trim();
  const timeVal = timeInput.value || "08:30";
  if (!val || !selectedDateKey) return;

  btn.disabled = true;
  btn.textContent = "Saving...";

  const [y, m, d] = selectedDateKey.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  const mlData = kv.fromGregorianDate(dateObj);
  const panchangam = getDailyPanchangam(dateObj);
  const mlSubtitle = `${getMlMonth(mlData)} ${mlData.date} • ${panchangam.starName}`;

  const newItem: ReminderItem = { text: val, time: timeVal };
  const eventId = await syncReminderToGoogleCalendar(selectedDateKey, newItem, mlSubtitle);
  if (eventId) newItem.gcalEventId = eventId;

  const all = getReminders();
  if (!all[selectedDateKey]) all[selectedDateKey] = [];
  all[selectedDateKey].push(newItem);
  saveReminders(all);

  input.value = "";
  btn.disabled = false;
  btn.textContent = "Save";
  renderModalReminders();
  renderCalendar(currentYear, currentMonth);
});

startWindowsToastScheduler();

document.getElementById("reminder-input")!.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    document.getElementById("add-reminder-btn")!.click();
  }
});

document.getElementById("close-modal")!.addEventListener("click", () => {
  document.getElementById("day-modal")!.classList.add("hidden");
});

document.getElementById("prev-month")!.addEventListener("click", () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar(currentYear, currentMonth);
});

document.getElementById("next-month")!.addEventListener("click", () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar(currentYear, currentMonth);
});

document.getElementById("today-btn")!.addEventListener("click", () => {
  currentYear = today.getFullYear();
  currentMonth = today.getMonth();
  renderCalendar(currentYear, currentMonth);
});

async function initWindowPositionPersistence() {
  try {
    const appWindow = getCurrentWindow();
    const saved = localStorage.getItem("ml_cal_window_pos");
    if (saved) {
      const { x, y } = JSON.parse(saved);
      if (typeof x === "number" && typeof y === "number") {
        await appWindow.setPosition(new PhysicalPosition(x, y));
      }
    }

    let saveTimer: number | undefined;
    await appWindow.onMoved(({ payload }) => {
      clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        localStorage.setItem(
          "ml_cal_window_pos",
          JSON.stringify({ x: payload.x, y: payload.y })
        );
      }, 300);
    });
  } catch (err) {
    console.warn("Window position persistence skipped:", err);
  }
}

initWindowPositionPersistence();
renderCalendar(currentYear, currentMonth);