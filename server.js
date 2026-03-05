const express = require("express");
const path = require("path");
const https = require("https");

const app = express();
const PORT = Number(process.env.PORT) || 5050;

// Proxy endpoint to try and strip X-Frame-Options
app.get("/proxy", (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) return res.status(400).send("URL is required");

  const options = {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
  };

  https.get(targetUrl, options, (proxyRes) => {
    // Forward headers except security ones
    Object.keys(proxyRes.headers).forEach(key => {
      if (!["x-frame-options", "content-security-policy", "content-length"].includes(key.toLowerCase())) {
        res.setHeader(key, proxyRes.headers[key]);
      }
    });
    
    // Explicitly allow embedding
    res.setHeader("X-Frame-Options", "ALLOWALL");
    res.setHeader("Access-Control-Allow-Origin", "*");

    proxyRes.pipe(res);
  }).on("error", (e) => {
    res.status(500).send("Proxy Error: " + e.message);
  });
});

app.use(express.static(__dirname));

function htmlPage(title, body) {
  return [
    "<!doctype html>",
    '<html lang="zh-CN">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>" + title + "</title>",
    "<style>",
    "html,body{height:100%;margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:#fff;color:#111827}",
    "a{color:#0b5cff;text-decoration:none} a:hover{text-decoration:underline}",
    ".wrap{height:100%;display:flex;flex-direction:column}",
    ".top{padding:12px 16px;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;justify-content:space-between;background:#fff}",
    ".badge{font-size:12px;color:#6b7280}",
    ".content{flex:1;padding:16px}",
    ".hint{display:flex;align-items:flex-start;gap:10px;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:6px;padding:12px;color:#374151}",
    ".hint i{width:18px;height:18px;border-radius:999px;background:#0b5cff;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;flex:none}",
    ".grid{margin-top:14px;display:grid;grid-template-columns:repeat(3,minmax(160px,1fr));gap:10px}",
    ".btn{display:flex;align-items:center;justify-content:center;border:1px solid #e5e7eb;border-radius:4px;background:#fff;padding:10px 12px;font-size:13px;color:#111827;cursor:pointer}",
    ".btn:hover{border-color:#0b5cff;color:#0b5cff}",
    ".rowtitle{margin-top:18px;color:#6b7280;font-size:12px}",
    ".history{margin-top:8px;display:grid;grid-template-columns:repeat(4,minmax(160px,1fr));gap:10px}",
    "@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(160px,1fr))}.history{grid-template-columns:repeat(2,minmax(160px,1fr))}}",
    "</style>",
    "</head>",
    "<body>",
    '<div class="wrap">',
    body,
    "</div>",
    "</body>",
    "</html>"
  ].join("");
}

app.get("/embedded/home", function (req, res) {
  const body = [
    '<div class="top">',
    "<div><strong>操作区</strong> <span class=\"badge\">（请参考左侧指导书指引进行实操）</span></div>",
    "<div class=\"badge\">华为云 · 中国区</div>",
    "</div>",
    '<div class="content">',
    '<div class="hint"><i>i</i><div><div><strong>本区域为操作区</strong></div><div style="margin-top:4px; font-size:12px; color:#4b5563;">左侧指导书中的链接会在此处打开为“嵌入浏览器页签”，用于完成控制台购买与资源操作。</div></div></div>',
    '<div class="rowtitle">相关云产品控制台快速入口</div>',
    '<div class="grid">',
    '<div class="btn" onclick="tryOpenTab(\'Dify 一键部署\', \'https://console.huaweicloud.com/unibuy-flexus/?region=cn-north-4#/buy/flexusMix/iqa-new\'); return false;">Dify 一键部署</div>',
    '<div class="btn" onclick="tryOpenTab(\'云服务器 ECS\', \'https://console.huaweicloud.com/ecs/?region=cn-north-4#/ecs/manager/vmList\'); return false;">云服务器 ECS</div>',
    '<div class="btn" onclick="tryOpenTab(\'资源编排服务 RFS\', \'https://console.huaweicloud.com/rf/\'); return false;">资源编排服务 RFS</div>',
    "</div>",
    '<div class="rowtitle">历史记录</div>',
    '<div class="history">',
    '<div class="btn" style="color:#6b7280" onclick="tryOpenTab(\'方案概览\', \'https://www.huaweicloud.com/solution/implementations/building-a-dify-llm-application-development-platform.html\'); return false;">方案概览</div>',
    '<div class="btn" style="color:#6b7280" onclick="tryOpenTab(\'一键部署\', \'https://console.huaweicloud.com/unibuy-flexus/?region=cn-north-4#/buy/flexusMix/iqa-new\'); return false;">一键部署</div>',
    '<div class="btn" style="color:#6b7280" onclick="tryOpenTab(\'ECS 控制台\', \'https://console.huaweicloud.com/ecs/?region=cn-north-4#/ecs/manager/vmList\'); return false;">ECS 控制台</div>',
    '<div class="btn" style="color:#6b7280" onclick="tryOpenTab(\'RFS 控制台\', \'https://console.huaweicloud.com/rf/\'); return false;">RFS 控制台</div>',
    "</div>",
    "<script>",
    "function tryOpenTab(title, url) {",
    "  // 方案1：最直接的父窗口函数调用",
    "  try {",
    "    if (window.top && typeof window.top.openTab === 'function') {",
    "      window.top.openTab(title, url);",
    "      return;",
    "    }",
    "  } catch (e) { console.warn('Parent function call failed:', e); }",
    "",
    "  // 方案2：消息通信备份",
    "  if (window.top !== window) {",
    "    window.top.postMessage({ type: 'openTab', title: title, url: url }, '*');",
    "  } else {",
    "    window.location.href = url;",
    "  }",
    "}",
    "</script>",
    "</div>"
  ].join("");
  res.type("html").send(htmlPage("操作区", body));
});

app.get("/", function (req, res) {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/api/health", function (req, res) {
  res.json({ status: "ok" });
});

app.listen(PORT, function () {
  console.log("Huawei Cloud Dify solution demo is running on http://localhost:" + PORT);
});
