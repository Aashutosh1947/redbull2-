const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');
const heroOverlay = document.getElementById('hero-overlay');

// Config & State
const totalFrames = 240;
const images = [];
let currentFrameIndex = 0;
let targetFrameIndex = 0;
let isResizing = false;

// 1. Image Preloading URL mapping
const getFrameUrl = (index) => `/frames/ezgif-frame-${String(index).padStart(3, '0')}.jpg`;

const preloadImages = () => {
  let loadedCount = 0;
  return new Promise((resolve) => {
    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      
      img.onload = () => {
        loadedCount++;
        if (loadedCount === totalFrames) {
          resolve();
        }
      };

      img.onerror = () => {
        loadedCount++;
        if (loadedCount === totalFrames) {
          resolve();
        }
      };

      images.push(img);
    }
  });
};

// 2. Aspect Ratio Correct Canvas Drawing (cover behavior)
function drawImageProp(ctx, img, x = 0, y = 0, w = canvas.width, h = canvas.height, offsetX = 0.5, offsetY = 0.5) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  
  if (iw === 0 || ih === 0) return;

  const r = Math.min(w / iw, h / ih);
  let nw = iw * r;
  let nh = ih * r;
  let cx, cy, cw, ch, ar = 1;

  if (nw < w) ar = w / nw;
  if (Math.abs(ar - 1) < 1e-14 && nh < h) ar = h / nh;
  nw *= ar;
  nh *= ar;

  cw = iw / (nw / w);
  ch = ih / (nh / h);

  cx = (iw - cw) * offsetX;
  cy = (ih - ch) * offsetY;

  if (cx < 0) cx = 0;
  if (cy < 0) cy = 0;
  if (cw > iw) cw = iw;
  if (ch > ih) ch = ih;

  ctx.drawImage(img, cx, cy, cw, ch, x, y, w, h);
}

// Resize Canvas
const resizeCanvas = () => {
  if (isResizing) return;
  isResizing = true;
  requestAnimationFrame(() => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    isResizing = false;
    
    const frameIndex = Math.round(currentFrameIndex);
    if (images[frameIndex]) {
      drawImageProp(ctx, images[frameIndex]);
    }
  });
};

// 3. Smooth Animation Loop with Scroll Lerping
const animate = () => {
  const diff = targetFrameIndex - currentFrameIndex;
  
  if (Math.abs(diff) > 0.01) {
    currentFrameIndex += diff * 0.12; // inertia adjustment. Lower = smoother/slower
  } else {
    currentFrameIndex = targetFrameIndex;
  }

  const frameToDraw = Math.min(totalFrames - 1, Math.max(0, Math.round(currentFrameIndex)));
  
  if (images[frameToDraw]) {
    drawImageProp(ctx, images[frameToDraw]);
  }

  // Fade out hero overlay text over the first 30% of scroll progress (lerped)
  const currentFraction = currentFrameIndex / (totalFrames - 1);
  if (heroOverlay) {
    if (currentFraction <= 0.3) {
      const opacity = 1 - (currentFraction / 0.3);
      heroOverlay.style.opacity = opacity;
      heroOverlay.style.visibility = 'visible';
    } else {
      heroOverlay.style.opacity = 0;
      heroOverlay.style.visibility = 'hidden';
    }
  }

  requestAnimationFrame(animate);
};

// 4. Scroll Event - Relative to Sticky Wrapper bounds
const handleScroll = () => {
  const wrapper = document.getElementById('scroll-animation-wrapper');
  if (!wrapper) return;

  const scrollStart = wrapper.offsetTop;
  const scrollRange = wrapper.scrollHeight - window.innerHeight;
  
  if (scrollRange <= 0) return;

  const relativeScroll = window.scrollY - scrollStart;
  // Map scroll percent within the wrapper to frame index
  const scrollFraction = Math.min(1, Math.max(0, relativeScroll / scrollRange));
  targetFrameIndex = Math.min(totalFrames - 1, Math.max(0, Math.floor(scrollFraction * totalFrames)));
};

// 5. Parallax Card Shift & Nav link smooth scrolling from redbull2.rtf
const setupInteractions = () => {
  // Parallax glass cards
  window.addEventListener('scroll', () => {
    const glassCards = document.querySelectorAll('.glass');
    glassCards.forEach(card => {
      const speed = 0.05;
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        card.style.transform = `translateY(${(rect.top - window.innerHeight/2) * speed}px)`;
      }
    });
  });

  // Smooth scroll for anchors
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });
};

// Initialize
const init = async () => {
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Preload frames
  await preloadImages();

  // Set up scroll listeners
  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // Setup interactions and card parallax
  setupInteractions();

  // Start smooth drawing loop
  animate();
};

init();
