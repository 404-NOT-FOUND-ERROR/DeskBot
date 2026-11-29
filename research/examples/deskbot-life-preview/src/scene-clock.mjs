import { weather } from "./story-settings.mjs";

const lighting = {
  rain: ["#c5e2dc", "#697973", "#dfebda", 1.22, 1.45, 0.1],
  "after-rain": ["#f1f1cd", "#788a66", "#fff2d2", 1.75, 2.1, 0.12],
  clear: ["#fff3d1", "#87845d", "#fff0c1", 1.86, 2.45, 0.12],
  mist: ["#dce7e4", "#859998", "#e7ede1", 1.52, 1.35, 0.20],
  snow: ["#d6e6fa", "#7d8b9e", "#f6e9df", 1.60, 1.66, 0.18],
  "heavy-snow": ["#cedcf3", "#728698", "#e0e7ef", 1.50, 1.12, 0.28],
  dawn: ["#adc9cf", "#6b7770", "#ffd9b7", 1.51, 1.42, 0.61],
  dusk: ["#9dafda", "#6a5766", "#ffd4a1", 1.37, 1.16, 0.75],
  night: ["#7892c6", "#5f586c", "#c6d5ff", 1.29, 0.72, 1]
};

const phaseLabels = { dawn: "天刚亮", day: "", dusk: "暮色", night: "入夜" };
const phaseIcons = { dawn: "◓", dusk: "◒", night: "☾" };

export function sceneDayLabel(offset) {
  if (offset < -2) return -offset + " 天前";
  if (offset === -2) return "前天";
  if (offset === -1) return "昨天";
  if (offset === 0) return "今天";
  if (offset === 1) return "明天";
  return offset + " 天后";
}

export function journalDayLabel(offset) {
  return offset === -1 ? "昨日回看" : sceneDayLabel(offset) + "回看";
}

// Mirror the canonical world's local-time thresholds in the isolated preview.
export function scenePhase(time) {
  const [hour, minute] = time.split(":").map(Number);
  const clock = hour * 60 + minute;
  if (clock < 330 || clock >= 1140) return "night";
  if (clock < 420) return "dawn";
  if (clock >= 1050) return "dusk";
  return "day";
}

export function sceneLight(phase, condition) {
  return lighting[phase === "day" ? condition : phase];
}

export function describeScene(phase, condition) {
  const label = phaseLabels[phase];
  const current = weather[condition];
  return {
    label: label ? (condition === "clear" ? label : label + " · " + current.label) : current.label,
    icon: condition === "clear" ? phaseIcons[phase] ?? current.icon : current.icon
  };
}
