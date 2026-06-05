const configuredSlides = Array.isArray(window.CAROUSEL_IMAGES) ? window.CAROUSEL_IMAGES : [];
const storageKey = "link-carousel-v1";
const autoplayDelay = 12000;
const savedState = loadState();
const publicSlides = normalizeSlides(configuredSlides);
const slides = [...publicSlides, ...savedState.customSlides];

let currentIndex = 0;
let autoplayTimer = null;

const currentImage = document.querySelector("#currentImage");
const prevSlide = document.querySelector("#prevSlide");
const nextSlide = document.querySelector("#nextSlide");
const linkForm = document.querySelector("#linkForm");
const imageUrlInput = document.querySelector("#imageUrlInput");
const quickAdd = document.querySelector("#quickAdd");
const hideQuickAdd = document.querySelector("#hideQuickAdd");
const showQuickAdd = document.querySelector("#showQuickAdd");

prevSlide.addEventListener("click", () => move(-1));
nextSlide.addEventListener("click", () => move(1));
linkForm.addEventListener("submit", handleLinkSubmit);
hideQuickAdd.addEventListener("click", () => setQuickAddHidden(true));
showQuickAdd.addEventListener("click", () => setQuickAddHidden(false));
window.addEventListener("keydown", handleKeydown);
document.addEventListener("visibilitychange", restartAutoplay);

preloadSlides();
setQuickAddHidden(savedState.quickAddHidden, false);
render();
restartAutoplay();
registerServiceWorker();

function normalizeSlides(list) {
  return list
    .filter((slide) => slide && typeof slide.src === "string" && slide.src.trim())
    .map((slide, index) => ({
      src: slide.src.trim(),
      alt: slide.alt || `轮播图 ${index + 1}`,
    }));
}

function move(delta) {
  if (!slides.length) return;
  currentIndex = (currentIndex + delta + slides.length) % slides.length;
  render();
  restartAutoplay();
}

function render() {
  const slide = slides[currentIndex];
  if (!slide) {
    currentImage.removeAttribute("src");
    currentImage.alt = "暂无图片";
    return;
  }

  currentImage.src = slide.src;
  currentImage.alt = slide.alt;
}

function handleLinkSubmit(event) {
  event.preventDefault();
  const url = imageUrlInput.value.trim();
  if (!url) return;

  try {
    new URL(url);
  } catch {
    imageUrlInput.setCustomValidity("请输入完整的图片链接");
    imageUrlInput.reportValidity();
    return;
  }

  imageUrlInput.setCustomValidity("");
  slides.push({
    src: url,
    alt: `新增图片 ${slides.length + 1}`,
  });
  currentIndex = slides.length - 1;
  imageUrlInput.value = "";
  saveState();
  render();
  restartAutoplay();
}

function handleKeydown(event) {
  if (event.key === "ArrowLeft") move(-1);
  if (event.key === "ArrowRight") move(1);
}

function restartAutoplay() {
  clearInterval(autoplayTimer);
  autoplayTimer = null;

  if (document.hidden || slides.length < 2) return;
  autoplayTimer = setInterval(() => move(1), autoplayDelay);
}

function preloadSlides() {
  slides.forEach((slide) => {
    const image = new Image();
    image.src = slide.src;
  });
}

function setQuickAddHidden(hidden, persist = true) {
  quickAdd.hidden = hidden;
  showQuickAdd.hidden = !hidden;
  savedState.quickAddHidden = hidden;
  if (persist) saveState();
}

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return {
      customSlides: normalizeSlides(stored?.customSlides || []),
      quickAddHidden: Boolean(stored?.quickAddHidden),
    };
  } catch {
    return {
      customSlides: [],
      quickAddHidden: false,
    };
  }
}

function saveState() {
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      customSlides: slides.slice(publicSlides.length),
      quickAddHidden: savedState.quickAddHidden,
    }),
  );
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("./service-worker.js");
  } catch {
    // GitHub Pages supports service workers over HTTPS; file:// previews do not.
  }
}
