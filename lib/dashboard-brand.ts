import { readFileSync } from "node:fs";

export const dashboardLogo = "/brandbook/assets/romava-logo-horizontal.svg";
export const dashboardSymbol = "/brandbook/assets/romava-symbol.svg";
const dashboardStyles = readFileSync("public/dashboard-brand.css", "utf8");

const palette: Record<string, string> = {
  "#2855f5": "#0f1433", "#254fe9": "#0f1433", "#234fea": "#0f1433",
  "#2451f4": "#0f1433", "#244df0": "#0f1433", "#2254f6": "#0f1433",
  "#26324a": "#0f1433", "#20242d": "#0f1433", "#1e2636": "#0f1433",
  "#526078": "#4b5565", "#58677e": "#4b5565", "#788397": "#4b5565",
  "#f7f8fa": "#f4f5f7", "#f4f6fa": "#f4f5f7", "#fafbfe": "#ffffff",
  "#dce2ef": "#d8dde5", "#e1e6ef": "#d8dde5", "#dce3ef": "#d8dde5",
  "#dce3f0": "#d8dde5", "#dde4f0": "#d8dde5", "#e1e6f0": "#d8dde5",
  "#e0e5ee": "#d8dde5", "#e7e9ef": "#d8dde5", "#d8dfec": "#d8dde5",
  "#94aaff": "#818a9c", "#e4e8f0": "#d8dde5", "#edf0f6": "#e9edf4",
  "#e9eeff": "#e9edf4", "#e8edff": "#e9edf4", "#f5f7ff": "#f4f5f7",
  "#eef2ff": "#e9edf4", "#edf2ff": "#f4f5f7", "#e5ebff": "#f4f5f7",
  "#f7f8fd": "#f4f5f7", "#fff4cf": "#f4f5f7", "#9cacff": "#cbd5e6",
};

export function applyDashboardBrand(html: string) {
  return html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, style =>
    style.replace(/#[a-f0-9]{6}\b/gi, color => palette[color.toLowerCase()] ?? color),
  )
    .replaceAll("/brand/romava-logo-focus.svg", dashboardLogo)
    .replaceAll("/brand/romava-symbol-focus.svg", dashboardSymbol)
    .replace("</head>", () => "<style>" + dashboardStyles + "</style></head>");
}
