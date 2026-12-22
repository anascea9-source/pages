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
    const key = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: bytes(vault.dataset.salt),
        iterations: 600000,
      },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes(vault.dataset.iv) },
      key,
      bytes(vault.dataset.blob),
    );
    vault.querySelector(".content").innerHTML = new TextDecoder().decode(plain);
    status.textContent = "";
    form.hidden = true;
  } catch (err) {
    status.textContent = "Wrong code.";
  }
});
