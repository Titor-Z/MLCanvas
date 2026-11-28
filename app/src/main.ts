import { mount } from "svelte";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { invoke } from "@tauri-apps/api/core";
import "./styles.css";
import HomeApp from "./home/HomeApp.svelte";
import DesignApp from "./design/DesignApp.svelte";

// 启动期 JS 错误经 debug_log 命令落应用 stderr，供无控制台环境诊断
window.addEventListener("error", (e) => {
  invoke("debug_log", { msg: `[${location.pathname}] ${e.message || e.error}` }).catch(() => {});
});

// 按窗口路由：main = 主页小窗，design = 设计主窗；无 Tauri 环境回退主页。
// Windows 上 JS 侧 getCurrentWindow().label 与 URL hash 都不可靠，
// 以 Rust 侧通过调用方窗口读到的 label 为准，hash/query 仅作兜底。
const routeFromLocation = () => {
  if (location.hash === "#design") return true;
  if (new URLSearchParams(location.search).get("window") === "design") return true;
  try {
    return getCurrentWindow().label === "design";
  } catch {
    return false;
  }
};

(async () => {
  let isDesign = routeFromLocation();
  try {
    isDesign = (await invoke<string>("window_role")) === "design";
  } catch {
    // 命令不可用时保留 URL/label 兜底
  }
  mount(isDesign ? DesignApp : HomeApp, { target: document.getElementById("app")! });
})();
