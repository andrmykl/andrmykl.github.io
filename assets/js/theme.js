// Matte dark theme initialization for Suggestion A (design/v2a-slate-editorial).

let setThemeSetting = () => {
  localStorage.setItem("theme", "dark");
  document.documentElement.setAttribute("data-theme-setting", "dark");
  document.documentElement.setAttribute("data-theme", "dark");
};

let initTheme = () => {
  setThemeSetting();
};
