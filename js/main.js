const animationContent = {
  dialectic: {
    captions: [
      "Thesis: each family of schedulers is first stated with its strengths.",
      "Antithesis: each claim is confronted with its weaknesses and practical limits.",
      "Synthesis: the contradiction is overcome, keeping what holds on each side.",
      "The synthesis becomes a new thesis: this movement is what produces knowledge.",
    ],
  },
  swarm: {
    captions: [
      "A router reads the workload and decides how much to rely on each specialist policy.",
      "At the start, no policy is preferred: the mixture is uniform.",
      "Self-supervised learning spreads the workloads across the specialists.",
      "Scheduling rewards then refine which mixture suits which workload.",
      "Facing a new workload, the router composes the policies to respond to it.",
    ],
  },
  udadil: {
    captions: [
      "Two unlabelled datasets can have shifted feature distributions.",
      "U-DaDiL learns a shared dictionary with Wasserstein barycentres.",
      "Samples are represented in a common space for unsupervised clustering.",
      "The paper applies this idea to sitting-posture identification.",
    ],
  },
};
const svgNamespace = "http://www.w3.org/2000/svg";
const swarmHeads = [
  { color: "#c4271b", dx: 0, dy: -64 },
  { color: "#5a3d7a", dx: -79, dy: 16 },
  { color: "#00857a", dx: 79, dy: 16 },
  { color: "#a87a00", dx: 0, dy: 44 },
];
const swarmAssignments = Array.from({ length: 27 }, (_, index) =>
  index < 6 ? 0 : index < 13 ? 1 : index < 20 ? 2 : 3,
);

const makeSwarmMarker = (headIndex, color) => {
  const shape = document.createElementNS(svgNamespace, "path");
  let pathData = "M-3 -3 L3 3 M3 -3 L-3 3";
  if (headIndex === 0) {
    const circle = document.createElementNS(svgNamespace, "circle");
    circle.setAttribute("r", "3");
    circle.setAttribute("fill", color);
    return circle;
  }
  if (headIndex === 1) pathData = "M-3 -2 L3 -2 L0 3 Z";
  else if (headIndex === 2) pathData = "M0 -3 L3 2 L-3 2 Z";
  else if (headIndex === 3) pathData = "M0 -3 L3 0 L0 3 L-3 0 Z";
  shape.setAttribute("d", pathData);
  shape.setAttribute("fill", headIndex === -1 ? "none" : color);
  shape.setAttribute("stroke", color);
  shape.setAttribute("stroke-width", headIndex === -1 ? "1.5" : "0.6");
  return shape;
};

const createSwarmContexts = () => {
  const layer = document.getElementById("swarm-contexts");
  if (!layer) return;
  swarmAssignments.forEach((headIndex) => {
    const point = document.createElementNS(svgNamespace, "g");
    point.classList.add("swarm-context");
    point.dataset.head = String(headIndex);
    point.replaceChildren(makeSwarmMarker(-1, "#6b6f76"));
    layer.append(point);
  });
};

const positionSwarmContexts = (step) => {
  const points = document.querySelectorAll("#swarm-contexts .swarm-context");
  points.forEach((point, index) => {
    const headIndex = swarmAssignments[index];
    const head = swarmHeads[headIndex];
    let dx = 0;
    let dy = 0;
    if (step === 1) {
      dx = ((index * 5) % 7) - 3;
      dy = ((index * 3) % 5) - 2;
    } else if (step >= 2) {
      const slot = swarmAssignments
        .slice(0, index)
        .filter((value) => value === headIndex).length;
      const spreadX = ((slot % 3) - 1) * 5;
      const spreadY = (Math.floor(slot / 3) - 1) * 5;
      const blend =
        step === 2 ? 1 : step === 3 ? 0.68 : 0.42 + ((index * 7) % 5) * 0.08;
      dx = head.dx * blend + spreadX;
      dy = head.dy * blend + spreadY;
    }
    point.setAttribute("transform", `translate(${230 + dx} ${317 + dy})`);
    point.replaceChildren(
      makeSwarmMarker(
        step === 1 ? -1 : headIndex,
        step === 1 ? "#6b6f76" : head.color,
      ),
    );
  });
};

const createUDaDiLSamples = () => {
  const layer = document.getElementById("udadil-samples");
  if (!layer) return;
  Array.from({ length: 14 }, (_, index) => {
    const isDatasetA = index < 7;
    const sampleIndex = index % 7;
    const x = 35 + (sampleIndex % 4) * 19 + (sampleIndex > 3 ? 7 : 0);
    const y = isDatasetA
      ? 65 + Math.floor(sampleIndex / 4) * 22 + (sampleIndex % 2) * 4
      : 184 + Math.floor(sampleIndex / 4) * 22 + (sampleIndex % 2) * 4;
    const point = document.createElementNS(svgNamespace, "g");
    point.classList.add("udadil-sample");
    point.dataset.x = String(x);
    point.dataset.y = String(y);
    point.dataset.dataset = isDatasetA ? "a" : "b";
    if (isDatasetA) {
      const square = document.createElementNS(svgNamespace, "rect");
      square.setAttribute("x", "-3.5");
      square.setAttribute("y", "-3.5");
      square.setAttribute("width", "7");
      square.setAttribute("height", "7");
      square.setAttribute("fill", "#c4271b");
      point.append(square);
    } else {
      const diamond = document.createElementNS(svgNamespace, "path");
      diamond.setAttribute("d", "M0 -4 L4 0 L0 4 L-4 0 Z");
      diamond.setAttribute("fill", "#a87a00");
      point.append(diamond);
    }
    layer.append(point);
  });
};

const positionUDaDiLSamples = (step) => {
  document
    .querySelectorAll("#udadil-samples .udadil-sample")
    .forEach((point, index) => {
      const sourceX = Number(point.dataset.x);
      const sourceY = Number(point.dataset.y);
      const cluster = index % 3;
      const target = [
        { x: 364, y: 104 },
        { x: 412, y: 142 },
        { x: 364, y: 181 },
      ][cluster];
      const spreadX = ((Math.floor(index / 3) % 3) - 1) * 8;
      const spreadY = (index % 2 ? 1 : -1) * 5;
      const progress = step === 0 ? 0 : step === 1 ? 0.5 : 1;
      const x = sourceX + (target.x + spreadX - sourceX) * progress;
      const y = sourceY + (target.y + spreadY - sourceY) * progress;
      point.setAttribute("transform", `translate(${x} ${y})`);
    });
};

createSwarmContexts();
createUDaDiLSamples();

document.querySelectorAll(".paper-animation").forEach((figure) => {
  const animationName = figure.dataset.paperAnimation;
  const content = animationContent[animationName];
  if (!content) return;
  const previous = figure.querySelector("[data-animation-prev]");
  const next = figure.querySelector("[data-animation-next]");
  const play = figure.querySelector("[data-animation-play]");
  const caption = figure.querySelector("[data-animation-caption]");
  const count = figure.querySelectorAll("[data-animation-count]");
  const maxStep = content.captions.length - 1;
  let step = 0;
  let timer;

  const stop = () => {
    if (timer) window.clearInterval(timer);
    timer = undefined;
    play.setAttribute("aria-pressed", "false");
    play.textContent = step === maxStep ? "Replay" : "Play";
  };

  const setStep = (nextStep) => {
    step = Math.max(0, Math.min(maxStep, nextStep));
    figure.dataset.step = String(step);
    caption.textContent = content.captions[step];
    count.forEach((item) => {
      item.textContent = `${step + 1} / ${maxStep + 1}`;
    });
    previous.disabled = step === 0;
    next.disabled = step === maxStep;

    const focusedStages =
      animationName === "swarm"
        ? step === 0
          ? ["0"]
          : step === 3
            ? ["1", "3"]
            : ["1"]
        : [String(step)];
    figure.querySelectorAll("[data-focus]").forEach((group) => {
      const focused = focusedStages.includes(group.dataset.focus);
      group.classList.toggle("is-focus", focused);
      group.style.opacity = focused ? "1" : "0.34";
    });

    if (animationName === "dialectic") {
      const positions = [
        "translate(95 180)",
        "translate(385 180)",
        "translate(240 90)",
        "translate(135 180)",
      ];
      figure
        .querySelector(".dialectic-flow")
        .setAttribute("transform", positions[step]);
    } else if (animationName === "swarm") {
      positionSwarmContexts(step);
    } else if (animationName === "udadil") {
      positionUDaDiLSamples(step);
    }
  };

  previous.addEventListener("click", () => {
    stop();
    setStep(step - 1);
  });
  next.addEventListener("click", () => {
    stop();
    setStep(step + 1);
  });
  play.addEventListener("click", () => {
    if (timer) {
      stop();
      return;
    }
    if (step === maxStep) setStep(0);
    play.setAttribute("aria-pressed", "true");
    play.textContent = "Pause";
    timer = window.setInterval(() => {
      if (step === maxStep) {
        stop();
        return;
      }
      setStep(step + 1);
    }, 2600);
  });
  setStep(step);
});
const vault = document.getElementById("private");
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// Each access code opens its own encrypted block ("" = original, "2" = offers).
const openBlock = async (base, suffix) => {
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: bytes(vault.dataset["salt" + suffix]),
      iterations: 600000,
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes(vault.dataset["iv" + suffix]) },
    key,
    bytes(vault.dataset["blob" + suffix]),
  );
  return new TextDecoder().decode(plain);
};

const setupBooking = (form) => {
  if (!form) return;
  const grid = form.querySelector("[data-cal-grid]");
  const title = form.querySelector("[data-cal-title]");
  const prev = form.querySelector("[data-cal-prev]");
  const help = form.querySelector(".cal-help");
  const status = form.querySelector(".booking-status");
  const result = form.querySelector(".booking-result");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let month = new Date(today.getFullYear(), today.getMonth(), 1);
  let selected = [];

  const offer = () => form.querySelector('input[name="offer"]:checked');
  const needed = () => Number(offer().dataset.days);
  const iso = (d) =>
    [d.getFullYear(), d.getMonth() + 1, d.getDate()]
      .map((n) => String(n).padStart(2, "0"))
      .join("-");
  const long = (s) =>
    new Date(s + "T12:00").toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  const cell = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };

  const render = () => {
    title.textContent = month.toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });
    prev.disabled = month <= today;
    grid.replaceChildren(
      ...["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => cell("span", d)),
    );
    const offset = (month.getDay() + 6) % 7;
    for (let i = 0; i < offset; i++) grid.append(cell("span", ""));
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    for (let n = 1; n <= last; n++) {
      const date = new Date(month.getFullYear(), month.getMonth(), n);
      const key = iso(date);
      const button = cell("button", n);
      button.type = "button";
      button.disabled = date <= today;
      button.setAttribute("aria-label", long(key));
      button.setAttribute("aria-pressed", String(selected.includes(key)));
      button.addEventListener("click", () => {
        if (selected.includes(key)) selected = selected.filter((d) => d !== key);
        else selected = [...selected, key].slice(-needed());
        result.hidden = true;
        render();
        grid.querySelector('[aria-label="' + long(key) + '"]').focus();
      });
      grid.append(button);
    }
    help.textContent =
      (needed() === 1 ? "Choose a day" : "Choose 3 days") +
      " (" + selected.length + " / " + needed() + " selected)";
  };

  const move = (step) => {
    month = new Date(month.getFullYear(), month.getMonth() + step, 1);
    render();
  };
  prev.addEventListener("click", () => move(-1));
  form.querySelector("[data-cal-next]").addEventListener("click", () => move(1));

  form.querySelectorAll('input[name="offer"]').forEach((radio) =>
    radio.addEventListener("change", () => {
      selected = selected.slice(-needed());
      const hours = form.querySelector("[data-hours]");
      hours.hidden = needed() > 1;
      hours.querySelector("input").disabled = needed() > 1;
      render();
    }),
  );
  form.addEventListener("input", (e) => {
    result.hidden = true;
    status.textContent = "";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (selected.length !== needed()) {
      status.textContent =
        needed() === 1 ? "Please choose a day." : "Please choose 3 days.";
      return;
    }
    const data = new FormData(form);
    const dates = [...selected].sort();
    const body = [
      "Hello Anas,",
      "",
      "I would like to book: " + offer().value,
      "Date(s): " + dates.map(long).join("; "),
      "Start time: " + data.get("time"),
      needed() === 1 ? "Hours: " + data.get("hours") : null,
      "Name: " + data.get("student"),
      "Email: " + data.get("email"),
      data.get("town") ? "Town: " + data.get("town") : null,
      data.get("message") ? "Topic: " + data.get("message") : null,
    ]
      .filter((line) => line !== null)
      .join("\n");
    const subject = "Booking request - " + dates[0];
    result.querySelector(".booking-wa").href =
      form.closest(".booking").querySelector(".wa-link").href +
      "?text=" + encodeURIComponent(body);
    result.querySelector(".booking-mail").href =
      "mailto:anashatay99@gmail.com?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    result.hidden = true;
    const send = form.querySelector('[type="submit"]');
    send.disabled = true;
    status.textContent = "Sending...";
    try {
      const response = await fetch(
        "https://formsubmit.co/ajax/anashatay99@gmail.com",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: subject,
            name: data.get("student"),
            email: data.get("email"),
            message: body,
          }),
        },
      );
      const answer = await response.json();
      if (!response.ok || String(answer.success) !== "true") throw new Error();
      status.textContent =
        "Request sent. The booking is confirmed only once I reply.";
    } catch (err) {
      status.textContent =
        "The message could not be sent. Please use one of the options below.";
      result.hidden = false;
    }
    send.disabled = false;
  });

  render();
};

vault.querySelector("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target,
    status = vault.querySelector('[role="status"]');
  status.textContent = "Checking…";
  try {
    const base = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(form.querySelector("input").value.trim()),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    const html = await openBlock(base, "2").catch(() => openBlock(base, ""));
    const content = vault.querySelector(".content");
    content.innerHTML = html;
    setupBooking(content.querySelector(".booking-form"));
    status.textContent = "";
    form.hidden = true;
  } catch (err) {
    status.textContent = "Wrong code.";
  }
});
