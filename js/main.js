const RELEASE_REPO = "VasstOFC/octra-launcher";
const FALLBACK = {
  tag: "v1.14.0",
  publishedAt: "2026-08-30T16:06:30Z",
  setupUrl:
    "https://github.com/VasstOFC/octra-launcher/releases/download/v1.14.0/Octra-setup.exe",
  setupSize: 15149749,
  releaseUrl: "https://github.com/VasstOFC/octra-launcher/releases/tag/v1.14.0",
};

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat("pl-PL", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function applyRelease(data) {
  const version = data.tag.replace(/^v/, "");
  const versionLabel = document.getElementById("version-label");
  const versionPill = document.getElementById("version-pill");
  const published = document.getElementById("published-at");
  const fileSize = document.getElementById("file-size");
  const downloadBtn = document.getElementById("download-btn");
  const releaseLink = document.getElementById("release-link");

  if (versionLabel) versionLabel.textContent = `v${version}`;
  if (versionPill) versionPill.textContent = `v${version}`;
  if (published) published.textContent = formatDate(data.publishedAt);
  if (fileSize) fileSize.textContent = formatBytes(data.setupSize);
  if (downloadBtn) downloadBtn.href = data.setupUrl;
  if (releaseLink) releaseLink.href = data.releaseUrl;

  document.title = `Octra Launcher — pobierz v${version}`;
}

async function loadLatestRelease() {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${RELEASE_REPO}/releases/latest`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const release = await response.json();
    const setup = release.assets?.find((asset) => asset.name === "Octra-setup.exe");
    if (!setup) throw new Error("Brak Octra-setup.exe w najnowszym wydaniu");

    applyRelease({
      tag: release.tag_name,
      publishedAt: release.published_at,
      setupUrl: setup.browser_download_url,
      setupSize: setup.size,
      releaseUrl: release.html_url,
    });
  } catch {
    applyRelease(FALLBACK);
  }
}

loadLatestRelease();
