// ============================================
// A CHRISTMAS SURPRISE FOR LOVELY NALLARES
// Edit the letter text below to personalize it.
// ============================================

const unlockDate = new Date("2026-12-25T00:00:00+08:00");

// TEMPORARY TEST MODE:
// Set true to preview the tree before Christmas.
// Set false before publishing the website.
const TEST_MODE = false;

const waitingScreen = document.getElementById("waitingScreen");
const treeScreen = document.getElementById("treeScreen");
const openGiftButton = document.getElementById("openGiftButton");
const lockStatus = document.getElementById("lockStatus");

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

const modal = document.getElementById("letterModal");
const letterTitle = document.getElementById("letterTitle");
const letterContent = document.getElementById("letterContent");
const letterSignature = document.getElementById("letterSignature");

const letters = {
  gift1: {
    title: "A Little Reminder ♡",
    content: `Dear Lovely,

hiiii babyy, i hope you know kung gaano ka ka-special. kahit sa mga normal days lang, deserve mo padin ma feel na appreciated and maalala. 


i'm sorry if ito lang muna ang kaya kong maibigay wala man akong mabigay na regalo physically but i want you to remember na sobrang special ka sa'kin. i hope this little gift brings a smile on your face and makes your Christmas a little brighter. `,
    signature: "From Christian ♡"
  },
  gift2: {
    title: "A Wish for You",
    content: `Dear Lovely,

hiii ulit babyy, for this Christmas, I wish you more happy days, peaceful nights, and a reason to be proud of yourself. and lastly i wish us to be happy for the following days, months, years, decades. 


sana kahit maging busy ka don't always forget to take care of yourself and be gentle kahit na maging mahirap i know na makakaya mo yan. .`,
    signature: "With warm wishes, Christian"
  },
  gift3: {
    title: "One More Thing ♡",
    content: `Dear Lovely,

ginawa ko'tong website na'to sumula nung nakaraan pa, hoping it would feel na medyo different sya sa ordinary Christmas greeting. 


the tree, the lights, and every gift are here for one reason: to make you feel special today.`,
    signature: "Merry Christmas, Lovely! · Christian"
  },
  gift4: { title: "A Little Heart for You ♡", content: `Dear Lovely,

kahit na sobrang hirap ng pinag daanan naten nandito padin tayo pinipili ang isa't isa at sana mag tuloy tuloy pa ito at pangako ipro prove ko sayo na hindi sayang ang chance na binigay mo`, signature: "A little note from Christian ♡" },
  gift5: { title: "Question for you:3", content: `Dear Lovely,
hiiii babyy, wow binasa mo lahat ng message ko now i have a question for you whyy there's a 5 gift pag nabasa moto wag madaya naka vc tayo mamaya 😛
    `, signature: "From Christian ♡" },
 
  main: {
    title: "For You, Lovely Nallares ♡",
    content: `Dear Lovely,

hiii babyy, Merry Christmas I'm so happy na i will celebrate my christmas with you sana soon makasama na kita mag celebrate ng kahit anong occasion and mag grow kasama ka, alam ko meron pa tayong pag dadaanan na ups and downs natin pero i will promise to you that sasamahan at pipiliin kita lagi araw araw<3
`,
    signature: "With care, Christian ♡"
  }
};

function canOpenGift() {
  return TEST_MODE || Date.now() >= unlockDate.getTime();
}

function pad(value, length = 2) {
  return String(value).padStart(length, "0");
}

function openTree() {
  // Switch on the decorative Christmas lights as the countdown gift opens.
  const garland = document.getElementById("christmasGarland");
  if (garland) garland.classList.add("lit");
  waitingScreen.classList.add("hidden");
  treeScreen.classList.remove("hidden");
  document.body.classList.add("tree-focused");
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Force Three.js to recalculate canvas size after the hidden screen is shown.
  requestAnimationFrame(() => {
    if (window.resizeChristmasTree) window.resizeChristmasTree();
  });
}

function updateCountdown() {
  const distance = unlockDate.getTime() - Date.now();

  if (distance <= 0) {
    daysEl.textContent = "000";
    hoursEl.textContent = "00";
    minutesEl.textContent = "00";
    secondsEl.textContent = "00";
  } else {
    daysEl.textContent = pad(Math.floor(distance / 86400000), 3);
    hoursEl.textContent = pad(Math.floor((distance % 86400000) / 3600000));
    minutesEl.textContent = pad(Math.floor((distance % 3600000) / 60000));
    secondsEl.textContent = pad(Math.floor((distance % 60000) / 1000));
  }

  if (canOpenGift()) {
    openGiftButton.disabled = false;
    openGiftButton.textContent = TEST_MODE && Date.now() < unlockDate.getTime()
      ? "PREVIEW CHRISTMAS SURPRISE"
      : "OPEN YOUR CHRISTMAS GIFT";
    lockStatus.textContent = TEST_MODE && Date.now() < unlockDate.getTime()
      ? "✦ Preview mode is on. You can test the whole surprise."
      : "✦ It's Christmas! Your surprise is ready.";
  } else {
    openGiftButton.disabled = true;
    openGiftButton.textContent = "WAIT FOR CHRISTMAS";
    lockStatus.textContent = "♙ This present is waiting for Christmas.";
  }
}

openGiftButton.addEventListener("click", () => {
  if (!canOpenGift()) return;
  const heroGift = document.getElementById("heroGift");
  const music = document.getElementById("bgMusic");
  if (music) {
    music.volume = 0.65;
    music.play().catch(() => {
      // If playback is blocked, the visible audio controls remain available.
    });
  }
  heroGift.classList.add("gift-opening");
  openGiftButton.disabled = true;
  openGiftButton.textContent = "OPENING...";
  setTimeout(openTree, 650);
});

function showLetter(key) {
  const letter = letters[key];
  if (!letter) return;

  letterTitle.textContent = letter.title;
  letterContent.textContent = letter.content;
  letterSignature.textContent = letter.signature || "From Christian ♡";
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeLetter() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

document.addEventListener("open-letter", (event) => showLetter(event.detail));
document.getElementById("closeModal").addEventListener("click", closeLetter);
document.getElementById("modalBackdrop").addEventListener("click", closeLetter);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLetter();
});

// Snowfall
const snowLayer = document.getElementById("snowLayer");
for (let i = 0; i < 88; i++) {
  const flake = document.createElement("span");
  flake.className = "snowflake";
  const size = Math.random() * 3.5 + 1.5;
  flake.style.width = `${size}px`;
  flake.style.height = `${size}px`;
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.setProperty("--drift", `${Math.random() * 110 - 55}px`);
  flake.style.animationDuration = `${Math.random() * 9 + 8}s`;
  flake.style.animationDelay = `${-Math.random() * 15}s`;
  snowLayer.appendChild(flake);
}

// Build a gently curved row of colorful Christmas bulbs along the top.
const garlandBulbs = document.getElementById("garlandBulbs");
if (garlandBulbs) {
  const colors = [
    ["#ff5264", "rgba(255,82,100,.85)"],
    ["#ffd45c", "rgba(255,212,92,.9)"],
    ["#62e6a0", "rgba(98,230,160,.85)"],
    ["#70c8ff", "rgba(112,200,255,.9)"]
  ];
  for (let i = 0; i < 30; i++) {
    const bulb = document.createElement("span");
    const [color, glow] = colors[i % colors.length];
    const x = 2 + (i / 29) * 96;
    const curve = 17 + Math.sin((i / 29) * Math.PI) * 29;
    bulb.className = "garland-bulb";
    bulb.style.setProperty("--bulb-x", `${x}%`);
    bulb.style.setProperty("--bulb-y", `${curve}px`);
    bulb.style.setProperty("--bulb-color", color);
    bulb.style.setProperty("--bulb-glow", glow);
    bulb.style.setProperty("--twinkle-speed", `${1.1 + (i % 5) * 0.24}s`);
    bulb.style.setProperty("--twinkle-delay", `${-(i % 7) * 0.31}s`);
    garlandBulbs.appendChild(bulb);
  }
}


// Music uses a direct link to the official ABS-CBN YouTube lyric video.

updateCountdown();
setInterval(updateCountdown, 1000);
