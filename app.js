const $ = (s) => document.querySelector(s);
const all = (s) => document.querySelectorAll(s);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const hero = $(".hero");
const floating = $(".float");
const navigation = $("#navigation");
const viewer = $("#viewer");
navigation.append($("header nav").cloneNode(true));
navigation.onclick = (e) => {
  if (e.target.closest("a")) navigation.close();
};
all("[data-open]").forEach(
  (button) =>
    (button.onclick = () => {
      $("#" + button.dataset.open).showModal();
    }),
);
all("dialog").forEach((dialog) => {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
    )
      dialog.close();
  });
});

const photos = [
  [10, "Диваны у кирпичной стены"],
  [0, "Роспись на стене зала"],
  [28, "Напиток в клубах пара среди зелени"],
  [37, "Неоновая вывеска над столиками"],
  [12, "Уголок под лампой"],
  [33, "Настольная игра в компании друзей"],
  [5, "Столики у окна"],
  [21, "Горячий чай и ягоды"],
  [36, "Вечерние огни в глубине зала"],
  [20, "Стеклянная колба в свете ламп"],
  [13, "Барная стойка"],
  [39, "Кинозал за листьями растений"],
  [48, "Угли над чашей"],
  [35, "Большой экран в зале"],
  [26, "Панорама зала"],
];
const track = $(".track");
let current = 0;
function showPhoto(i) {
  current = (i + photos.length) % photos.length;
  const [id, caption] = photos[current];
  const image = viewer.querySelector("img");
  image.alt = caption;
  image.src = "assets/" + id + ".webp";
  if (!viewer.open) viewer.showModal();
}
photos.forEach(([id, caption], i) => {
  const button = document.createElement("button");
  button.innerHTML =
    '<img loading="lazy" width="900" height="700" src="assets/' +
    id +
    '.webp" alt="' +
    caption +
    '">';
  button.onclick = () => showPhoto(i);
  track.append(button);
});
// Duplicate the edges so the next picture is visible even at the last slide.
function edgeCopy(button) {
  const copy = button.cloneNode(true);
  copy.tabIndex = -1;
  copy.setAttribute("aria-hidden", "true");
  copy.onclick = button.onclick;
  return copy;
}
const originals = [...track.children];
track.prepend(edgeCopy(originals.at(-1)));
track.append(edgeCopy(originals[0]), edgeCopy(originals[1]));
function positionAt(i) {
  return track.children[i].offsetLeft - track.children[0].offsetLeft;
}
function jump(i) {
  track.scrollTo({ left: positionAt(i), behavior: "instant" });
}
jump(1);
function normalizeTrack() {
  if (track.scrollLeft < 2) jump(photos.length);
  else if (track.scrollLeft >= positionAt(photos.length + 1) - 2) jump(1);
}
let settle;
track.addEventListener(
  "scroll",
  () => {
    clearTimeout(settle);
    settle = setTimeout(normalizeTrack, 140);
  },
  { passive: true },
);
function advance(step) {
  if (viewer.open) return showPhoto(current + step);
  normalizeTrack();
  const index = Math.round(track.scrollLeft / positionAt(1));
  const target = Math.max(0, Math.min(index + step, photos.length + 1));
  track.scrollTo({
    left: positionAt(target),
    behavior: motion.matches ? "instant" : "smooth",
  });
}
all("[data-step]").forEach(
  (b) => (b.onclick = () => advance(Number(b.dataset.step))),
);
viewer.onkeydown = (e) => {
  if (e.key === "ArrowRight") advance(1);
  if (e.key === "ArrowLeft") advance(-1);
};
let touch;
viewer.ontouchstart = (e) => (touch = e.touches[0].clientX);
viewer.ontouchend = (e) => {
  const diff = touch - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 60) advance(Math.sign(diff));
};

const menu = {
  Лимонады: [
    ["Манго и маракуйя", "1 л", 600],
    ["Клубничный мохито", "1 л", 600],
    ["Малиновый", "1 л", 600],
  ],
  Закуски: [
    ["Начос с соусом", "150 г", 250],
    ["Луковые колечки", "150 г", 220],
  ],
  Сидры: [
    ["Double Tree", "Красное яблоко", 300],
    ["Double Tree", "Малина", 300],
    ["Яблоко и груша", "1 шт.", 300],
  ],
};
const categories = Object.keys(menu);
function selectCategory(i) {
  if (!motion.matches && $("#items").children.length) {
    $("#items").animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420, easing: "ease-out" },
    );
  }
  all("#tabs button").forEach((btn, j) =>
    btn.setAttribute("aria-pressed", j === i),
  );
  $("#items").innerHTML = menu[categories[i]]
    .map(
      ([name, size, price]) =>
        "<li><div>" +
        name +
        "<em>" +
        size +
        "</em></div><span>" +
        price +
        " ₽</span></li>",
    )
    .join("");
}
categories.forEach((name, i) => {
  const button = document.createElement("button");
  button.textContent = name;
  button.onclick = () => {
    selectCategory(i);
    const url = new URL(location.href);
    url.searchParams.set("menu", i);
    url.hash = "menu";
    if (location.protocol !== "file:") history.replaceState(null, "", url);
  };
  $("#tabs").append(button);
});
const tabIndex = Number(new URLSearchParams(location.search).get("menu"));
selectCategory(categories[tabIndex] ? tabIndex : 0);

const entrance = $(".entrance");
const title = $(".title");
const chromeParts = [$(".hero header"), $(".hero .base")];
const reserveButton = $(".reserve .gold");
const leaves = [$(".leaf.left"), $(".leaf.right")];
const clamp = (n) => Math.min(1, Math.max(0, n));
function ease(start, end, value) {
  const n = clamp((value - start) / (end - start));
  return n * n * (3 - 2 * n);
}
let frame,
  lastTime = 0,
  progress = 0,
  pointerX = 0,
  pointerY = 0,
  x = 0,
  y = 0;
let distance = 0,
  height = 0;
function measure() {
  height = hero.offsetHeight;
  distance = Math.max(0, entrance.offsetHeight - height);
  schedule();
}
function draw(now) {
  frame = null;
  const reserve = reserveButton.getBoundingClientRect();
  const scroll = Math.max(0, scrollY);
  const goal = distance ? clamp(scroll / distance) : 0;
  const skip = motion.matches || !distance || scroll > distance + height * 0.35;
  const dt = lastTime ? Math.min(48, now - lastTime) : 16;
  const blend = skip ? 1 : 1 - Math.exp(-dt / 82);
  function follow(from, to) {
    const next = from + (to - from) * blend;
    return Math.abs(next - to) < 0.0005 ? to : next;
  }
  const finished = progress === 1 && goal === 1 && !lastTime;
  progress = follow(progress, goal);
  x = follow(x, pointerX);
  y = follow(y, pointerY);
  const p = progress;
  const travel = p * 0.32 + ease(0, 1, p) * 0.68;
  const copy = 1 - ease(0.04, 0.48, p);
  const chrome = 1 - ease(0.12, 0.55, p);
  floating.hidden =
    scroll < distance + height * 0.35 ||
    (reserve.top > 0 && reserve.bottom < innerHeight);
  if (finished) return;
  if (title.inert !== (copy === 0)) title.inert = copy === 0;
  for (const el of chromeParts)
    if (el.inert !== (chrome === 0)) el.inert = chrome === 0;
  const style = hero.style;
  style.setProperty("--x", x * (1 - travel) + "px");
  style.setProperty("--y", y * (1 - travel) + "px");
  style.setProperty("--zoom", 1.04 + travel * (innerWidth < 701 ? 0.29 : 0.44));
  style.setProperty("--rise", -travel * 4 + "%");
  style.setProperty("--shade", 1 - 0.75 * ease(0.16, 0.88, p));
  style.setProperty("--copy", copy);
  style.setProperty("--chrome", chrome);
  style.setProperty("--lift", -ease(0, 0.64, p) * 24 + "%");
  style.setProperty("--approach", 1 + 0.16 * ease(0, 0.57, p));
  style.setProperty("--exit", ease(0.75, 1, p));
  // Nearer leaves sweep past the viewer at slightly different times.
  leaves.forEach((leaf, i) => {
    const open = 0.18 * p + 0.82 * ease(0.08 + i * 0.05, 1 - i * 0.04, p);
    leaf.style.setProperty(
      "--spread",
      open * (innerWidth < 701 ? 26 : 31) + "%",
    );
    leaf.style.setProperty("--depth", open * 230 + "px");
    leaf.style.setProperty("--turn", open * 16 + "deg");
    leaf.style.setProperty("--tilt", open * 5 + "deg");
  });
  if (progress !== goal || x !== pointerX || y !== pointerY) {
    lastTime = now;
    schedule();
  } else lastTime = 0;
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}
addEventListener("scroll", schedule, { passive: true });
const sceneSize = new ResizeObserver(measure);
sceneSize.observe(entrance);
sceneSize.observe(hero);
function resetPointer() {
  pointerX = pointerY = 0;
  schedule();
}
hero.onpointermove = (e) => {
  if (e.pointerType !== "mouse" || motion.matches) return;
  pointerX = (e.clientX / innerWidth - 0.5) * 16;
  pointerY = (e.clientY / innerHeight - 0.5) * 12;
  schedule();
};
hero.onpointerleave = resetPointer;
motion.addEventListener("change", () => {
  resetPointer();
  measure();
});
measure();

const reveal = new IntersectionObserver((entries) => {
  for (const entry of entries)
    if (entry.isIntersecting) {
      reveal.unobserve(entry.target);
      if (!motion.matches)
        entry.target.animate(
          [
            { opacity: 0, transform: "translateY(32px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 850, easing: "cubic-bezier(.2,.7,.2,1)" },
        );
    }
});
all(".split>*,.tea>*,.reviews,.reserve>div,.row,.track,.details").forEach(
  (el) => reveal.observe(el),
);

$("#mapLoad").onclick = () => {
  const map = $("#location");
  map.src = map.dataset.src;
  map.hidden = false;
  $("#mapLoad").hidden = true;
};

// Guest carousel. All slides share one grid cell to reserve the tallest quote.
const reviews = $("#reviews");
const slides = [...all(".slides figure")];
const counter = $("#counter");
let activeReview = 0;
function changeReview(step, automatic = false) {
  $(".slides").setAttribute("aria-live", automatic ? "off" : "polite");
  activeReview = (activeReview + step + slides.length) % slides.length;
  slides.forEach((item, i) =>
    item.setAttribute("aria-hidden", i !== activeReview),
  );
  counter.textContent = activeReview + 1 + " / " + slides.length;
}
changeReview(0);
all(".reviews button").forEach(
  (btn, i) => (btn.onclick = () => changeReview(i ? 1 : -1)),
);
reviews.onkeydown = (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    changeReview(e.key === "ArrowRight" ? 1 : -1);
  }
};
let startPoint;
reviews.addEventListener(
  "touchstart",
  (e) => (startPoint = e.touches.length === 1 ? e.touches[0] : null),
  { passive: true },
);
reviews.addEventListener(
  "touchend",
  (e) => {
    if (!startPoint) return;
    const dx = startPoint.clientX - e.changedTouches[0].clientX;
    const dy = startPoint.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5))
      changeReview(Math.sign(dx));
    startPoint = null;
  },
  { passive: true },
);

const particles = $(".motes");
for (let i = 0; i < 70; i++) {
  const mote = document.createElement("i");
  const size = 1 + Math.random() ** 2 * 3.3;
  Object.assign(mote.style, {
    left: Math.random() * 100 + "%",
    top: Math.random() * 108 + "%",
    width: size + "px",
    height: size + "px",
    animationDuration: 8 + Math.random() * 12 + "s",
    animationDelay: -Math.random() * 30 + "s",
  });
  particles.append(mote);
}

// Project three rings of folded petals onto the canvas in depth order.
const bloom = $("#bloom");
const ctx = bloom.getContext("2d");
const petals = [];
const red = ["#750d0a", "#e23720", "#ff8360"];
const green = ["#053828", "#198756", "#95d99a"];
const ivory = ["#a88051", "#e4c698", "#fff8dc"];
function ring(n, radius, height, offset, palette) {
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n + offset;
    const point = (r, w, z) => [
      radius * (r * Math.cos(a) - w * Math.sin(a)),
      radius * (r * Math.sin(a) + w * Math.cos(a)),
      height + radius * z,
    ];
    petals.push({
      color: palette[i % palette.length],
      height,
      points: [
        point(0.03, 0, 0),
        point(0.25, -0.28, 0.08),
        point(0.63, -0.31, 0.27),
        point(1, 0, 0.14),
        point(0.63, 0.31, 0.27),
        point(0.25, 0.28, 0.08),
        point(0.61, 0.04, 0.39),
        point(0.32, -0.05, 0.21),
      ],
    });
  }
}
ring(10, 260, 0, -Math.PI / 2, [red, green]);
ring(7, 155, 64, 0.1, [ivory]);
ring(6, 80, 109, 0, [red]);
function renderFlower(t) {
  const yaw = 0.22 * Math.sin(t * 0.68) + lean;
  const pitch = 0.25 + 0.14 * Math.cos(t * 0.56);
  const spin = 0.1 * Math.sin(t * 0.33);
  const project = ([x, y, z]) => {
    z -= 55;
    const u = x * Math.cos(spin) - y * Math.sin(spin);
    const v = x * Math.sin(spin) + y * Math.cos(spin);
    const d = z * Math.cos(yaw) - u * Math.sin(yaw);
    const depth = d * Math.cos(pitch) + v * Math.sin(pitch);
    const k = 1120 / (1120 - depth);
    return [
      320 + k * (u * Math.cos(yaw) + z * Math.sin(yaw)),
      320 + k * (v * Math.cos(pitch) - d * Math.sin(pitch)),
      depth,
    ];
  };
  ctx.clearRect(0, 0, 640, 640);
  const faces = petals.map((p) => ({ ...p, pts: p.points.map(project) }));
  faces.sort((a, b) => a.height - b.height || a.pts[3][2] - b.pts[3][2]);
  for (const { color, pts } of faces) {
    const [base, l1, l2, tip, r2, r1, fold, root] = pts.map((p) =>
      p.slice(0, 2),
    );
    for (const [a, b, bright] of [
      [l1, l2, true],
      [r1, r2, false],
    ]) {
      const fill = ctx.createLinearGradient(...base, ...tip);
      fill.addColorStop(0, color[0]);
      fill.addColorStop(0.63, color[bright ? 1 : 0]);
      fill.addColorStop(1, color[bright ? 2 : 1]);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(...base);
      ctx.bezierCurveTo(...a, ...b, ...tip);
      ctx.bezierCurveTo(...fold, ...root, ...base);
      ctx.fill();
    }
  }
}
let visible = false,
  lean = 0,
  clock = 0,
  last = 0,
  loop;
function tick(now) {
  if (!last || now - last >= 32) {
    if (last) clock += Math.min(0.08, (now - last) / 1000);
    last = now;
    renderFlower(clock);
  }
  loop = requestAnimationFrame(tick);
}
function updateLoop() {
  cancelAnimationFrame(loop);
  last = 0;
  if (visible && !document.hidden && !motion.matches)
    loop = requestAnimationFrame(tick);
  else renderFlower(clock);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateLoop();
}).observe(bloom);
reviews.addEventListener("pointermove", (e) => {
  if (!motion.matches && e.pointerType === "mouse")
    lean = (e.clientX / innerWidth - 0.5) * 0.44;
});
document.addEventListener("visibilitychange", updateLoop);
motion.addEventListener("change", updateLoop);
// Only run a timer while the carousel is in view and idle.
function autoplay(section, delay, next) {
  let timer,
    inView = false,
    hovered = false,
    touching = false;
  function scheduleNext() {
    clearTimeout(timer);
    const idle =
      inView &&
      !hovered &&
      !touching &&
      !document.hidden &&
      !motion.matches &&
      !document.querySelector("dialog[open]") &&
      !section.querySelector(":focus-visible");
    if (idle)
      timer = setTimeout(() => {
        next();
        scheduleNext();
      }, delay);
  }
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.intersectionRatio >= 0.25;
      scheduleNext();
    },
    { threshold: 0.25 },
  ).observe(section);
  section.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      hovered = true;
      scheduleNext();
    }
  });
  section.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") {
      hovered = false;
      scheduleNext();
    }
  });
  section.addEventListener(
    "touchstart",
    () => {
      touching = true;
      scheduleNext();
    },
    { passive: true },
  );
  for (const event of ["touchend", "touchcancel"])
    section.addEventListener(
      event,
      () => {
        touching = false;
        scheduleNext();
      },
      { passive: true },
    );
  for (const event of ["focusin", "focusout", "click"])
    section.addEventListener(event, scheduleNext);
  document.addEventListener("visibilitychange", scheduleNext);
  motion.addEventListener("change", scheduleNext);
  const observer = new MutationObserver(scheduleNext);
  all("dialog").forEach((d) =>
    observer.observe(d, { attributes: true, attributeFilter: ["open"] }),
  );
}
autoplay($("#gallery"), 5000, () => advance(1));
autoplay(reviews, 7500, () => changeReview(1, true));

// Change the photograph behind the foliage without moving the title.
const rooms = [$(".room")];
for (const id of [10, 5]) {
  const photo = new Image();
  photo.className = "room concealed";
  photo.alt = photos.find(([key]) => key === id)[1];
  photo.setAttribute("aria-hidden", "true");
  photo.dataset.image = "assets/" + id + ".webp";
  rooms.at(-1).after(photo);
  rooms.push(photo);
}
let selected = 0;
all("[data-scene]").forEach((button) => {
  button.onclick = async () => {
    selected =
      (selected + Number(button.dataset.scene) + rooms.length) % rooms.length;
    const image = rooms[selected];
    if (!image.src) image.src = image.dataset.image;
    try {
      await image.decode();
    } catch {
      return;
    }
    if (image !== rooms[selected]) return;
    rooms.forEach((room) => {
      room.classList.toggle("concealed", room !== image);
      room.setAttribute("aria-hidden", room !== image);
    });
    $(".scenes span").textContent = String(selected + 1).padStart(2, "0");
  };
});

let captionIndex = -1;
function updateCaption() {
  const index =
    (Math.round(track.scrollLeft / positionAt(1)) - 1 + photos.length) %
    photos.length;
  if (index === captionIndex) return;
  captionIndex = index;
  $(".caption span").textContent = photos[index][1];
  $(".caption b").textContent =
    String(index + 1).padStart(2, "0") + " / " + photos.length;
  $(".caption").style.setProperty("--progress", (index + 1) / photos.length);
}
track.addEventListener("scroll", updateCaption, { passive: true });
updateCaption();
