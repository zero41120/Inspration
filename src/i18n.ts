import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const en_US = {
  title: "Inspiration",
  heading: "Worth keeping.",
  description: "A personal collection of websites, assets, and ideas for the next thing you make.",
  switchLanguage: "繁體中文",
  search: "Search names, summaries, or tags…",
  all: "Everything",
  find: "Search",
  category: "Category",
  tags: "Tag",
  allTags: "All tags",
  websites: "Websites",
  "ui-frameworks": "UI frameworks",
  "ux-design": "UX design",
  fonts: "Fonts",
  assets: "Assets",
  "creative-tools": "Creative tools",
  results_one: "{{count}} reference",
  results_other: "{{count}} references",
  collectionNote: "Collected through conversation",
  visit: "Visit site",
  free: "Free",
  notes: "Details",
  close: "Close",
  provisionalSummary: "Provisional · reviewed partial output",
  saved: "Saved {{date}}",
  "pending-permission": "Screenshot awaiting Chrome permission",
  failed: "Screenshot unavailable",
  captured: "Screenshot captured",
  emptyCollection: "Your collection starts here.",
  addInChat: "Send a URL in the agent conversation to save your first reference.",
  noResults: "No matching references.",
  adjustFilters: "Try another search or clear the filters.",
  clearFilters: "Clear filters",
};
const zh_TW = {
  title: "靈感收藏",
  heading: "值得收藏的靈感。",
  description: "收藏網站、素材與創意，留給下一次創作。",
  switchLanguage: "English",
  search: "搜尋名稱、摘要或標籤…",
  all: "全部",
  find: "搜尋",
  category: "分類",
  tags: "標籤",
  allTags: "所有標籤",
  websites: "網站",
  "ui-frameworks": "UI 框架",
  "ux-design": "UX 設計",
  fonts: "字型",
  assets: "素材",
  "creative-tools": "創作工具",
  results: "{{count}} 筆收藏",
  collectionNote: "透過對話收藏",
  visit: "前往網站",
  free: "免費",
  notes: "詳細資訊",
  close: "關閉",
  provisionalSummary: "暫存摘要・已核對部分輸出",
  saved: "收藏於 {{date}}",
  "pending-permission": "等待 Chrome 截圖授權",
  failed: "暫無截圖",
  captured: "已擷取截圖",
  emptyCollection: "從這裡開始收藏靈感。",
  addInChat: "在代理對話中提供網址，即可新增第一筆收藏。",
  noResults: "沒有符合的收藏。",
  adjustFilters: "試試其他關鍵字，或清除篩選條件。",
  clearFilters: "清除篩選",
};

const languageKey = "inspiration.language";

function savedLanguage() {
  try {
    return localStorage.getItem(languageKey) === "zh_TW" ? "zh_TW" : "en_US";
  } catch {
    return "en_US";
  }
}

i18n.use(initReactI18next).init({
  resources: { en_US: { translation: en_US }, zh_TW: { translation: zh_TW } },
  lng: savedLanguage(),
  fallbackLng: "en_US",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (language) => {
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // Language switching still works when browser storage is unavailable.
  }
});

export default i18n;
