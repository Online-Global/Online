// EDIT YOUR DETAILS HERE
const SITE = {
  company: "HARVEX ENTERPRISES",
  secretary: "ANNA CLOEE",
  phone: "+254787330950",     // number for the Call button
  whatsapp: "254787330950",   // no + and no spaces
  email: "khushman2004singh@gmail.com",
  waitSeconds: 300            // 300 = 5 minutes
};

const $ = (s) => document.querySelector(s);
const all = (s, fn) => document.querySelectorAll(s).forEach(fn);

all("[data-company]", (el) => (el.textContent = SITE.company));
all("[data-secretary]", (el) => (el.textContent = SITE.secretary));
all("[data-call]", (el) => (el.href = "tel:" + SITE.phone));
all("[data-whatsapp]", (el) => {
  const text = "Hello " + SITE.secretary + ", I have submitted my job application.";
  el.href = "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(text);
});
all("[data-email]", (el) => {
  el.href = "mailto:" + SITE.email;
  if (el.textContent.includes("@")) el.textContent = SITE.email;
});

// Mobile menu
$("#menu").addEventListener("click", () => {
  $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
});

// Maintenance pop-up
all("[data-soon]", (link) =>
  link.addEventListener("click", (e) => {
    e.preventDefault();
    $("#soon").showModal();
  })
);

// Country from the dialling code
const CODES = {
  254: "Kenya", 255: "Tanzania", 256: "Uganda", 250: "Rwanda", 257: "Burundi",
  211: "South Sudan", 251: "Ethiopia", 252: "Somalia", 243: "DR Congo", 260: "Zambia",
  265: "Malawi", 263: "Zimbabwe", 27: "South Africa", 234: "Nigeria", 233: "Ghana",
  20: "Egypt", 971: "United Arab Emirates", 966: "Saudi Arabia", 974: "Qatar",
  973: "Bahrain", 968: "Oman", 965: "Kuwait", 44: "United Kingdom", 49: "Germany",
  33: "France", 91: "India", 86: "China", 61: "Australia", 1: "USA or Canada"
};

const form = $("#apply-form");
if (form) {
  const phone = form.elements.phone;
  phone.addEventListener("input", () => {
    const value = phone.value.replace(/[\s-]/g, "");
    const digits = value.replace(/^(\+|00)/, "");
    const international = digits !== value;
    const code = [3, 2, 1].map((n) => digits.slice(0, n)).find((c) => CODES[c]);
    $("#country").textContent = !international ? "Start with + and your country code"
      : code ? CODES[code] : "Country code not recognised yet";
    phone.setCustomValidity(/^(\+|00)\d{8,15}$/.test(value) ? "" : "Enter your number with the country code, like +254712345678");
  });

  // A submitted timer carries on if the page is refreshed
  if (sessionStorage.getItem("waitEnd")) startTimer(Number(sessionStorage.getItem("waitEnd")));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const button = form.querySelector("button");
    const file = form.elements.cv.files[0];
    $("#error").textContent = "";
    if (file && file.size > 5 * 1024 * 1024) {
      $("#error").textContent = "Your CV is over 5 MB. Choose a smaller file.";
      return;
    }
    button.disabled = true;
    button.textContent = "Sending...";
    try {
      // Opened straight from your computer: skip sending (test only)
      if (location.protocol !== "file:") {
        const res = await fetch("/", { method: "POST", body: new FormData(form) });
        if (!res.ok) throw new Error();
      }
      const end = Date.now() + SITE.waitSeconds * 1000;
      sessionStorage.setItem("waitEnd", end);
      startTimer(end);
    } catch {
      $("#error").textContent = "Your application was not sent. Check your internet and try again.";
      button.disabled = false;
      button.textContent = "Submit application";
    }
  });
}

function startTimer(end) {
  const box = $("#waiting");
  box.addEventListener("cancel", (e) => e.preventDefault());
  box.showModal();
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    $("#timer").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    if (left === 0) {
      clearInterval(id);
      sessionStorage.removeItem("waitEnd");
      location.href = "contact.html";
    }
  };
  const id = setInterval(tick, 500);
  tick();
}
