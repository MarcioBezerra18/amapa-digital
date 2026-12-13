import fs from "node:fs/promises";
import path from "node:path";

const outputDirectory = path.resolve("public");
const timeoutMilliseconds = 12000;
const concurrency = 5;

async function findHtmlFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await findHtmlFiles(entryPath));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(entryPath);
    }
  }
  return files;
}

async function extractExternalLinks(files) {
  const links = new Set();
  let siteHost;
  for (const file of files) {
    const html = await fs.readFile(file, "utf8");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i);
    if (!siteHost && canonical) siteHost = new URL(canonical[1]).host;
    for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>/gi)) {
      const href = match[2].replace(/&amp;/g, "&");
      try {
        const url = new URL(href);
        if (["http:", "https:"].includes(url.protocol) && url.host !== siteHost) {
          url.hash = "";
          links.add(url.href);
        }
      } catch {
        // Relative links and non-URL references are not external links.
      }
    }
  }
  return [...links].sort();
}

async function request(url, method) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMilliseconds);
  try {
    return await fetch(url, {
      method,
      headers: method === "GET" ? { Range: "bytes=0-0" } : undefined,
      redirect: "follow",
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function checkLink(url) {
  try {
    let response = await request(url, "HEAD");
    if ([401, 403, 405, 429, 501].includes(response.status)) {
      await response.body?.cancel();
      response = await request(url, "GET");
    }
    const status = response.status;
    await response.body?.cancel();
    return {
      url,
      status,
      result: status === 404 || status === 410 ? "broken" : status < 400 ? "reachable" : "inconclusive"
    };
  } catch (error) {
    return { url, result: "inconclusive", detail: error.name === "AbortError" ? "timeout" : error.message };
  }
}

try {
  await fs.access(outputDirectory);
} catch (error) {
  if (error.code === "ENOENT") {
    throw new Error("A pasta public/ não existe. Gere o site antes de verificar os links.");
  }
  throw error;
}

const htmlFiles = await findHtmlFiles(outputDirectory);
const links = await extractExternalLinks(htmlFiles);
if (!links.length) {
  throw new Error("Nenhum link externo foi encontrado nas páginas HTML de public/.");
}

const results = [];
for (let index = 0; index < links.length; index += concurrency) {
  const batch = links.slice(index, index + concurrency);
  results.push(...await Promise.all(batch.map(checkLink)));
}

for (const result of results) {
  const status = result.status ? `HTTP ${result.status}` : result.detail || "sem resposta";
  console.log(`${result.result.toUpperCase().padEnd(12)} ${status.padEnd(14)} ${result.url}`);
}

const broken = results.filter(result => result.result === "broken");
const inconclusive = results.filter(result => result.result === "inconclusive");
console.log(`\n${links.length} links verificados; ${broken.length} claramente quebrados; ${inconclusive.length} inconclusivos.`);
console.log("Verificação HTTP não confirma conteúdo, autoria, preço, licença ou cotas; confira esses dados manualmente nas fontes oficiais.");

if (broken.length) process.exitCode = 1;
