import { videos as seededVideos } from "./videos.js";
import { brands } from "./brands.js";
import { deletePhoto, loadPhoto, savePhoto } from "./library.js";

const gallery = document.querySelector("#gallery");
const brandsTrack = document.querySelector("#brands-track");
const MARQUEE_SPEED = 45;
const monthsValue = document.querySelector("#months-value");
const totalPrice = document.querySelector("#total-price");
const bookLink = document.querySelector("#book-link");
const sparkleLayer = document.querySelector("#sparkle-layer");
const license = document.querySelector("#license");
const licensePhoto = document.querySelector("#license-photo");
const photoInput = document.querySelector("#photo-input");
const photoPreview = document.querySelector("#photo-preview");
const photoClear = document.querySelector("#photo-clear");

const BASE_EMAIL = "kimberlymichela.work@gmail.com";
const EXTRA_MONTH_PRICE = 30;
const INQUIRY_MAILTO = mailtoHref({
  subject: "UGC inquiry",
  body: [
    "Hi Kimberly,",
    "",
    "I found your portfolio and would love to talk about a UGC project.",
    "",
    "Brand / product:",
    "Niche (beauty, jewelry, or tech):",
    "What you want the video to show:",
    "Timeline:",
    "",
    "Thank you,",
    "[Your name]",
  ].join("\n"),
});

const DEFAULT_PHOTO = "/kimberly.jpg";

let filter = "beauty";
let selectedVideos = 2;
let selectedPrice = 180;
let extraMonths = 0;
let files = [];
let objectUrls = [];

function matchesFilter(category, activeFilter) {
  if (activeFilter === "beauty") return category === "skincare" || category === "makeup";
  return category === activeFilter;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function thumbUrl(youtubeId) {
  return `https://i.ytimg.com/vi/${youtubeId}/oar2.jpg`;
}

function allVideos() {
  return seededVideos.map((video) => ({ ...video, source: "seed" }));
}

function currentTotal() {
  return selectedPrice + extraMonths * EXTRA_MONTH_PRICE;
}

function updateBooking() {
  const total = currentTotal();
  monthsValue.textContent = String(extraMonths);
  totalPrice.textContent = `${total} CAD`;

  const adLine =
    extraMonths === 0
      ? "Ad run: 30 days included."
      : `Ad run: 30 days + ${extraMonths} extra month${extraMonths === 1 ? "" : "s"}.`;

  const videoLabel = `${selectedVideos} video${selectedVideos === 1 ? "" : "s"}`;
  const subject = `UGC booking · ${videoLabel} · ${total} CAD`;
  const body = [
    "Hi Kimberly,",
    "",
    "I'd love to book UGC with you.",
    "",
    `Package: ${videoLabel} — ${selectedPrice} CAD`,
    adLine,
    `Total: ${total} CAD`,
    "",
    "I know extra ad months can be added later at 30 CAD per month if we need more time.",
    "",
    "A few details from our side:",
    "Brand / product:",
    "Niche (beauty, jewelry, or tech):",
    "What you want the video(s) to show:",
    "Deadline:",
    "",
    "Thank you,",
    "[Your name]",
    "[Brand]",
  ].join("\n");

  bookLink.href = mailtoHref({ subject, body });
}

function mailtoHref({ subject, body }) {
  return `mailto:${BASE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function applyInquiryLinks() {
  document.querySelectorAll("[data-email]").forEach((link) => {
    link.href = INQUIRY_MAILTO;
    link.textContent = BASE_EMAIL;
  });
}

function setFilter(nextFilter) {
  filter = nextFilter;
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === filter);
  });
  renderGallery();
}

function revokeUrls() {
  objectUrls.forEach((url) => URL.revokeObjectURL(url));
  objectUrls = [];
}

function fileUrl(blob) {
  const url = URL.createObjectURL(blob);
  objectUrls.push(url);
  return url;
}

function renderGallery() {
  revokeUrls();
  const videos = allVideos();
  const visible = videos.filter((video) => matchesFilter(video.category, filter));
  if (filter === "beauty") {
    visible.sort((a, b) => Number(a.youtubeId === "TvQfxoXRlcM") - Number(b.youtubeId === "TvQfxoXRlcM"));
  }

  if (!visible.length) {
    const label = filter === "beauty" ? "Beauty" : filter === "jewelry" ? "Jewelry" : "Tech";
    gallery.innerHTML = `<div class="empty"><p>No ${label} samples yet.</p></div>`;
    return;
  }

  gallery.innerHTML = visible
    .map((video) => {
      const playAttr = video.youtubeId
        ? `data-play="${escapeHtml(video.youtubeId)}"`
        : `data-play-file="${escapeHtml(video.id)}"`;
      const media = video.youtubeId
        ? `<img src="${thumbUrl(video.youtubeId)}" alt="" />`
        : `<video src="${fileUrl(video.blob)}" muted playsinline preload="metadata"></video>`;
      return `
        <article class="card">
          <button class="thumb" type="button" ${playAttr} aria-label="Play ${escapeHtml(video.hook || video.title)}">
            ${media}
            <span class="play">Play</span>
          </button>
          <div class="meta">
            <p class="meta-label">Hook</p>
            <p class="hook">${escapeHtml(video.hook)}</p>
            <p class="meta-label">Audience</p>
            <p class="audience">${escapeHtml(video.audience)}</p>
          </div>
        </article>`;
    })
    .join("");

  gallery.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (!img.dataset.fallback) {
        img.dataset.fallback = "hq";
        img.src = img.src.replace("/oar2.jpg", "/hqdefault.jpg");
      }
    });
  });
}

function playYouTube(button) {
  const youtubeId = button.dataset.play;
  button.outerHTML = `
    <div class="thumb playing">
      <iframe
        src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1"
        title="UGC sample"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
      ></iframe>
    </div>`;
}

function playFile(button) {
  const video = files.find((item) => item.id === button.dataset.playFile);
  if (!video) return;
  button.outerHTML = `
    <div class="thumb playing">
      <video src="${fileUrl(video.blob)}" controls autoplay playsinline></video>
    </div>`;
}

let photoUrl = "";

function renderPhoto(blob) {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = "";
  if (!blob) {
    photoPreview.src = DEFAULT_PHOTO;
    photoPreview.hidden = false;
    licensePhoto.classList.add("has-photo");
    photoClear.hidden = true;
    return;
  }
  photoUrl = URL.createObjectURL(blob);
  photoPreview.src = photoUrl;
  photoPreview.hidden = false;
  licensePhoto.classList.add("has-photo");
  photoClear.hidden = false;
}

async function handlePhotoFiles(fileList) {
  const image = [...fileList].find((file) => file.type.startsWith("image/"));
  if (!image) return false;
  await savePhoto(image);
  renderPhoto(image);
  return true;
}

function burstSparkles(x, y) {
  for (let i = 0; i < 6; i += 1) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.left = `${x + (Math.random() * 28 - 14)}px`;
    spark.style.top = `${y + (Math.random() * 28 - 14)}px`;
    sparkleLayer.append(spark);
    spark.addEventListener("animationend", () => spark.remove());
  }
}

document.addEventListener("click", async (event) => {
  burstSparkles(event.clientX, event.clientY);

  const play = event.target.closest("[data-play]");
  if (play) playYouTube(play);

  const playFileBtn = event.target.closest("[data-play-file]");
  if (playFileBtn) playFile(playFileBtn);

  const chip = event.target.closest("[data-filter]");
  if (chip) setFilter(chip.dataset.filter);

  const pack = event.target.closest(".package");
  if (pack) {
    selectedVideos = Number(pack.dataset.videos);
    selectedPrice = Number(pack.dataset.price);
    document.querySelectorAll(".package").forEach((button) => {
      const selected = button === pack;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });
    updateBooking();
  }

  if (event.target.closest("#months-minus")) {
    extraMonths = Math.max(0, extraMonths - 1);
    updateBooking();
  }

  if (event.target.closest("#months-plus")) {
    extraMonths += 1;
    updateBooking();
  }

  if (event.target.closest("#photo-clear")) {
    await deletePhoto();
    renderPhoto(null);
  }
});

["dragenter", "dragover"].forEach((type) => {
  license.addEventListener(type, (event) => {
    event.preventDefault();
    license.classList.add("is-over");
  });
});

license.addEventListener("dragleave", (event) => {
  if (!license.contains(event.relatedTarget)) license.classList.remove("is-over");
});

license.addEventListener("drop", async (event) => {
  event.preventDefault();
  license.classList.remove("is-over");
  await handlePhotoFiles(event.dataTransfer.files);
});

photoInput.addEventListener("change", async () => {
  await handlePhotoFiles(photoInput.files);
  photoInput.value = "";
});

function renderBrands() {
  const chips = brands.map((brand) => `<li class="brand-chip">${escapeHtml(brand)}</li>`).join("");
  // Two identical lists, so the loop restarts without a visible jump.
  brandsTrack.innerHTML = `<ul class="brand-list">${chips}</ul><ul class="brand-list" aria-hidden="true">${chips}</ul>`;
  const listWidth = brandsTrack.firstElementChild.getBoundingClientRect().width;
  brandsTrack.style.animationDuration = `${Math.round(listWidth / MARQUEE_SPEED)}s`;
}

applyInquiryLinks();
renderBrands();
document.fonts?.ready.then(renderBrands);
updateBooking();
setFilter("beauty");
loadPhoto()
  .then((blob) => renderPhoto(blob))
  .catch(() => renderPhoto(null));
