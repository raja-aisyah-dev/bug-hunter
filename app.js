// app.js
// Logika utama game "Bug Hunter: Detektif Kode"

import { BUG_HUNTER_LEVELS } from "./levels.js";
import {
  playBugSound,
  playSuccessSound,
  playLevelUpSound,
  setMuted,
  isMuted,
  getAudioStatus
} from "./audio.js";

const elProgress = document.getElementById("level-progress");
const elTitle = document.getElementById("level-title");
const elBriefing = document.getElementById("level-briefing");
const elTarget = document.getElementById("level-target");
const elSteps = document.getElementById("level-steps");
const elMachinePanel = document.getElementById("machine-panel");
const elCodeLines = document.getElementById("code-lines");
const elSelectionSummary = document.getElementById("selection-summary");
const elFixOptions = document.getElementById("fix-options");
const elBtnCheck = document.getElementById("btn-check");
const elBtnNext = document.getElementById("btn-next");
const elBtnRestart = document.getElementById("btn-restart");
const elBtnMute = document.getElementById("btn-mute");
const elStatus = document.getElementById("status-announcement");

let currentLevelIndex = 0;
let selectedLineIndex = null;
let selectedFixIndex = null;
let levelSolved = false;
let appliedReplacementLine = null;
let allLevelsCompleted = false;

function announce(message) {
  if (!elStatus) return;
  elStatus.textContent = "";
  requestAnimationFrame(() => {
    elStatus.textContent = message;
  });
}

function syncMuteButton() {
  if (!elBtnMute) return;
  const mutedNow = isMuted();
  elBtnMute.setAttribute("aria-pressed", String(mutedNow));
  elBtnMute.textContent = mutedNow ? "Suara: Mati" : "Suara: Aktif";
}

async function triggerSound(playFn, fallbackNote = "") {
  const ok = await playFn();
  if (!ok && !isMuted()) {
    const status = getAudioStatus();
    if (status.issue && fallbackNote) {
      announce(fallbackNote);
    }
  }
  return ok;
}

function updateMachineVisual(isSolved, customText) {
  if (!elMachinePanel) return;
  elMachinePanel.classList.remove("status-bug", "status-ok");

  if (isSolved) {
    elMachinePanel.classList.add("status-ok");
    elMachinePanel.textContent = customText || "Status Mesin: Berjalan Normal";
  } else {
    elMachinePanel.classList.add("status-bug");
    elMachinePanel.textContent = customText || "Status Mesin: Terdeteksi Bug";
  }
}

function renderMissionGuide(level) {
  if (elTarget) {
    const categoryText = level.bugCategory ? `[${level.bugCategory}] ` : "";
    elTarget.textContent = `${categoryText}${level.targetOutput || ""}`;
  }

  if (elSteps) {
    elSteps.innerHTML = "";
    const steps = Array.isArray(level.actionGuide) ? level.actionGuide : [];
    steps.forEach((stepText) => {
      const li = document.createElement("li");
      li.textContent = stepText;
      elSteps.appendChild(li);
    });
  }
}

function updateSelectionSummary(level) {
  if (!elSelectionSummary) return;

  const lineLabel =
    selectedLineIndex === null ? "belum dipilih" : `Baris ${selectedLineIndex + 1}`;
  const fixObj =
    selectedFixIndex === null ? null : level?.fixes?.[selectedFixIndex];
  const fixLabel = fixObj ? fixObj.label : "belum dipilih";

  if (levelSolved && appliedReplacementLine) {
    elSelectionSummary.textContent = `Selesai: Baris ${selectedLineIndex + 1} diperbarui menjadi "${appliedReplacementLine}".`;
    return;
  }

  const nextAction =
    selectedLineIndex === null
      ? "Langkah 1: pilih baris kode."
      : selectedFixIndex === null
        ? "Langkah 2: pilih opsi perbaikan."
        : "Langkah 3: siap tekan 'Periksa Perbaikan'.";

  elSelectionSummary.textContent = `Status pilihan — Baris: ${lineLabel} • Opsi: ${fixLabel}. ${nextAction}`;
}

function renderCodeLines(level) {
  if (!elCodeLines) return;
  elCodeLines.innerHTML = "";

  const activeTabIndex = selectedLineIndex ?? 0;

  level.lines.forEach((lineText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "code-line-btn";
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(selectedLineIndex === idx));
    btn.tabIndex = idx === activeTabIndex ? 0 : -1;

    const displayLine =
      levelSolved && idx === level.bugLineIndex && appliedReplacementLine
        ? appliedReplacementLine
        : lineText;

    const lineNumber = idx + 1;
    btn.textContent = `Baris ${lineNumber}: ${displayLine}`;
    btn.setAttribute(
      "aria-label",
      `Baris ${lineNumber}: ${displayLine}${selectedLineIndex === idx ? ", dipilih" : ""}`
    );

    btn.addEventListener("click", () => {
      if (levelSolved) return;
      selectedLineIndex = idx;
      renderCodeLines(level);
      updateSelectionSummary(level);
      const updated = elCodeLines.querySelectorAll('[role="option"]')[idx];
      updated?.focus();
      announce(`Baris ${lineNumber} dipilih.`);
    });

    btn.addEventListener("keydown", (event) => {
      const items = Array.from(elCodeLines.querySelectorAll('[role="option"]'));
      const currentPos = items.indexOf(event.currentTarget);
      if (currentPos === -1) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextPos = (currentPos + 1) % items.length;
        items.forEach((item, i) => {
          item.tabIndex = i === nextPos ? 0 : -1;
        });
        items[nextPos].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const prevPos = (currentPos - 1 + items.length) % items.length;
        items.forEach((item, i) => {
          item.tabIndex = i === prevPos ? 0 : -1;
        });
        items[prevPos].focus();
      }
    });

    elCodeLines.appendChild(btn);
  });
}

function renderFixOptions(level) {
  if (!elFixOptions) return;
  elFixOptions.innerHTML = "";

  const activeTabIndex = selectedFixIndex ?? 0;

  level.fixes.forEach((fix, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fix-option-btn";
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(selectedFixIndex === idx));
    btn.tabIndex = idx === activeTabIndex ? 0 : -1;
    btn.disabled = levelSolved;
    btn.textContent = fix.label;

    btn.addEventListener("click", () => {
      if (levelSolved) return;
      selectedFixIndex = idx;
      renderFixOptions(level);
      updateSelectionSummary(level);
      const radios = elFixOptions.querySelectorAll('[role="radio"]:not(:disabled)');
      const target = Array.from(radios).find((_, i) => i === idx);
      target?.focus();
      announce(`Opsi perbaikan dipilih: ${fix.label}`);
    });

    btn.addEventListener("keydown", (event) => {
      const radios = Array.from(
        elFixOptions.querySelectorAll('[role="radio"]:not(:disabled)')
      );
      const currentPos = radios.indexOf(event.currentTarget);
      if (currentPos === -1) return;

      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        const nextPos = (currentPos + 1) % radios.length;
        radios.forEach((item, i) => {
          item.tabIndex = i === nextPos ? 0 : -1;
        });
        radios[nextPos].focus();
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        const prevPos = (currentPos - 1 + radios.length) % radios.length;
        radios.forEach((item, i) => {
          item.tabIndex = i === prevPos ? 0 : -1;
        });
        radios[prevPos].focus();
      }
    });

    elFixOptions.appendChild(btn);
  });
}

function loadLevel(index) {
  const level = BUG_HUNTER_LEVELS[index];
  if (!level) return;

  currentLevelIndex = index;
  selectedLineIndex = null;
  selectedFixIndex = null;
  levelSolved = false;
  appliedReplacementLine = null;
  allLevelsCompleted = false;

  syncMuteButton();

  if (elProgress) {
    elProgress.textContent = `Level ${index + 1} dari ${BUG_HUNTER_LEVELS.length}`;
  }
  if (elTitle) {
    elTitle.textContent = level.title;
  }
  if (elBriefing) {
    elBriefing.textContent = level.briefing;
  }

  renderMissionGuide(level);
  updateMachineVisual(false, "Status Mesin: Terdeteksi Bug");

  if (elBtnCheck) {
    elBtnCheck.disabled = false;
  }
  if (elBtnNext) {
    elBtnNext.hidden = false;
    elBtnNext.disabled = true;
    elBtnNext.textContent =
      index === BUG_HUNTER_LEVELS.length - 1
        ? "Selesaikan Misi"
        : "Level Berikutnya";
  }
  if (elBtnRestart) {
    elBtnRestart.hidden = true;
  }

  renderCodeLines(level);
  renderFixOptions(level);
  updateSelectionSummary(level);
  announce(`${level.title}. ${level.briefing} ${level.targetOutput || ""}`);
}

async function handleCheckAnswer() {
  if (levelSolved || allLevelsCompleted) return;
  const level = BUG_HUNTER_LEVELS[currentLevelIndex];
  if (!level) return;

  if (selectedLineIndex === null) {
    await triggerSound(playBugSound);
    announce("Pilih dulu baris kode yang menurutmu mengandung bug.");
    return;
  }

  if (selectedFixIndex === null) {
    await triggerSound(playBugSound);
    announce("Pilih dulu salah satu opsi perbaikan.");
    return;
  }

  const chosenFix = level.fixes[selectedFixIndex];
  const isRightLine = selectedLineIndex === level.bugLineIndex;
  const isRightFix = Boolean(chosenFix && chosenFix.isCorrect);

  if (isRightLine && isRightFix) {
    levelSolved = true;
    appliedReplacementLine = chosenFix.replacementLine;
    renderCodeLines(level);
    renderFixOptions(level);
    updateSelectionSummary(level);
    updateMachineVisual(true, "Status Mesin: Berjalan Normal");
    await triggerSound(playSuccessSound);

    if (elBtnCheck) {
      elBtnCheck.disabled = true;
    }
    if (elBtnNext) {
      elBtnNext.disabled = false;
      elBtnNext.focus();
    }

    announce(`${chosenFix.feedback} ${level.successMessage}`);
  } else {
    await triggerSound(playBugSound);
    updateMachineVisual(false, "Status Mesin: Masih Ada Bug");

    if (!isRightLine && !isRightFix) {
      announce(
        `Baris ${selectedLineIndex + 1} bukan sumber bug utama dan opsi tersebut belum tepat. ${chosenFix?.feedback || ""}`
      );
    } else if (!isRightLine) {
      announce(
        `Baris ${selectedLineIndex + 1} bukan sumber bug utama. Periksa baris kode lainnya.`
      );
    } else {
      announce(chosenFix?.feedback || "Perbaikan belum tepat. Coba opsi lain.");
    }
  }
}

async function handleNextLevel() {
  if (!levelSolved || allLevelsCompleted) return;

  if (currentLevelIndex < BUG_HUNTER_LEVELS.length - 1) {
    await triggerSound(playLevelUpSound);
    loadLevel(currentLevelIndex + 1);
  } else {
    allLevelsCompleted = true;
    await triggerSound(playLevelUpSound);
    updateMachineVisual(true, "Status Mesin: Semua Level Selesai");
    if (elBtnCheck) {
      elBtnCheck.disabled = true;
    }
    if (elBtnNext) {
      elBtnNext.hidden = true;
    }
    if (elBtnRestart) {
      elBtnRestart.hidden = false;
      elBtnRestart.focus();
    }
    announce(
      "Selamat, seluruh 5 level Bug Hunter telah selesai diperbaiki. Tekan Ulangi dari Level 1 untuk bermain lagi."
    );
  }
}

async function handleRestartGame() {
  await triggerSound(playLevelUpSound);
  loadLevel(0);
  announce("Permainan diulang dari Level 1.");
}

async function handleToggleMute() {
  const nextMuted = !isMuted();
  await setMuted(nextMuted);
  syncMuteButton();

  announce(nextMuted ? "Efek suara dimatikan." : "Efek suara diaktifkan.");

  if (!nextMuted) {
    await triggerSound(
      playSuccessSound,
      "Audio belum dapat diputar oleh browser pada perangkat ini."
    );
  }
}

if (elBtnCheck) {
  elBtnCheck.addEventListener("click", handleCheckAnswer);
}

if (elBtnNext) {
  elBtnNext.addEventListener("click", handleNextLevel);
}

if (elBtnRestart) {
  elBtnRestart.addEventListener("click", handleRestartGame);
}

if (elBtnMute) {
  elBtnMute.addEventListener("click", handleToggleMute);
}

loadLevel(0);