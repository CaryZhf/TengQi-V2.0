import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const css = fs.readFileSync(path.join(dir, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(dir, "app.js"), "utf8");

console.log(JSON.stringify({
  htmlLength: html.length,
  cssLength: css.length,
  jsLength: js.length,
  titleOk: html.includes("腾旗科技 AI 落地服务"),
  hasCanvas: html.includes("engineCanvas"),
  hasDashboard: html.includes("腾旗 AI OS"),
  hasThreeNav: html.includes(">首页<") && html.includes(">产品与服务<") && html.includes(">业务咨询<"),
  hasBusinessWheel: html.includes("business-section"),
  hasCaseStudies: html.includes("case-showcase"),
  hasWechatContact: html.includes("wechat-card"),
  hasResponsive: css.includes("@media (max-width: 760px)"),
  hasAnimation: js.includes("requestAnimationFrame"),
}, null, 2));
