"use strict";

/*
 * Omega 2.1 installer.
 *
 * Binaries to install, taken from the O2.1.0-E15 release
 * (https://github.com/Omega-Numworks/Omega/releases/tag/O2.1.0-E15).
 * The release files are vendored in the bins/ folder and served with the
 * site: GitHub release assets send no CORS headers, so they cannot be
 * fetched from the browser directly.
 * For each model, the slot image is flashed to the external flash (slot A
 * or B, each slot has its own image) and the bootloader to the internal
 * flash. The model is picked with the buttons on the page (pre-selected
 * when the calculator is detected).
 */
const BINS = {
  "0110": {
    slotA: "bins/epsilon.A.n0110.bin",
    slotB: "bins/epsilon.B.n0110.bin",
    bootloader: "bins/bootloader.n0110.bin"
  },
  "0115": {
    slotA: "bins/epsilon.A.n0115.bin",
    slotB: "bins/epsilon.B.n0115.bin",
    bootloader: "bins/bootloader.n0115.bin"
  }
};

const ADDRESS_INTERNAL = 0x08000000;
const ADDRESS_SLOT_A = 0x90000000;
const ADDRESS_SLOT_B = 0x90400000;

const calculator = new Numworks();

const statusEl = document.getElementById("status");
const detailsEl = document.getElementById("details");
const connectBtn = document.getElementById("connect");
const modelSection = document.getElementById("model-select");
const modelButtons = {
  "0110": document.getElementById("model-0110"),
  "0115": document.getElementById("model-0115")
};
const slotButtons = document.getElementById("slot-buttons");
const installABtn = document.getElementById("install-a");
const installBBtn = document.getElementById("install-b");
const progressWrap = document.getElementById("progress-wrap");
const progressBar = document.getElementById("progress-bar");

let state = "idle"; // idle | connected | installing
let storageBackup = null;
let selectedModel = null;
let detectedOmegaVersion = "N/A";
let detectedEpsilonVersion = "N/A";

/* ---------- UI helpers ---------- */

function setStatus(message) {
  statusEl.textContent = message;
}

function setDetails(message) {
  detailsEl.textContent = message;
}

function showProgress(visible) {
  progressWrap.hidden = !visible;
  if (visible) setProgress(0);
}

function setProgress(done, total) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  progressBar.style.width = percent + "%";
}

function resetUI() {
  state = "idle";
  storageBackup = null;
  selectedModel = null;
  detectedOmegaVersion = "N/A";
  detectedEpsilonVersion = "N/A";
  setStatus("Connect your NumWorks calculator using a USB cable, then press Connect.");
  setDetails("");
  showProgress(false);
  connectBtn.disabled = false;
  modelSection.hidden = true;
  slotButtons.hidden = true;
  installABtn.disabled = true;
  installBBtn.disabled = true;
  for (const btn of Object.values(modelButtons)) {
    btn.classList.remove("selected");
  }
}

/* ---------- Connection ---------- */

function selectModel(model) {
  selectedModel = model;
  for (const [value, btn] of Object.entries(modelButtons)) {
    btn.classList.toggle("selected", value === model);
  }
  slotButtons.hidden = false;
  installABtn.disabled = false;
  installBBtn.disabled = false;
  setStatus("Choose a slot to install Omega 2.1.");
}

function connected() {
  calculator.stopAutoConnect();
  state = "connected";
  connectBtn.disabled = true;
  setDetails("");

  const model = calculator.getModel();

  // The user picks the model, then the slot.
  modelSection.hidden = false;
  slotButtons.hidden = true;
  describeDevice(model, calculator.device.settings.name.includes("0x08000000/04*016Kg"));

  if (BINS[model]) {
    // Detected: pre-select the model and reveal the slot buttons.
    selectModel(model);
  } else {
    setStatus("Select your calculator model (written at the back of the calculator).");
  }
}

async function describeDevice(model, internalAvailable) {
  let text = "Model: N" + model;
  try {
    const info = await calculator.getPlatformInfo();
    if (info && info.magik !== false) {
      if (info.version) {
        detectedEpsilonVersion = info.version.trim();
      }
      if (info.omega && info.omega.installed && info.omega.version) {
        detectedOmegaVersion = info.omega.version;
        text += " | Omega " + info.omega.version;
      } else if (info.upsilon && info.upsilon.installed) {
        text += " | Upsilon";
      } else if (info.version) {
        text += " | Epsilon " + info.version.trim();
      }
    }
  } catch (e) {
    // Not in DFU mode or an unreadable platform info: keep the model only.
  }
  if (model === "0110" && !internalAvailable) {
    text += " | Note: internal flash write-protected (Epsilon 16+); only the Omega image will be flashed, the existing bootloader is kept.";
  }
  setDetails(text);
}

function onDisconnect() {
  if (state === "installing") {
    setStatus("The calculator was disconnected during the installation. Press Connect and try again.");
    showProgress(false);
    resetButtonsAfterError();
  } else {
    resetUI();
  }
}

function resetButtonsAfterError() {
  state = "idle";
  connectBtn.disabled = false;
  modelSection.hidden = true;
  slotButtons.hidden = true;
  installABtn.disabled = true;
  installBBtn.disabled = true;
}

/* ---------- Installation ---------- */

function trackInstall(slot) {
  try {
    if (typeof firebase === "undefined" || !firebase.analytics) return;
    firebase.analytics().logEvent("omega_install", {
      model: "N" + selectedModel,
      omega_version: detectedOmegaVersion,
      epsilon_version: detectedEpsilonVersion,
      lang: navigator.language || "",
      slot: slot,
    });
  } catch (e) {
    /* Ignore: the install continues without tracking. */
  }
}

async function fetchBin(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Binary not found: " + url + " (the bins/ folder is shipped with the site)");
  }
  return response.arrayBuffer();
}

async function flash(address, buffer) {
  calculator.device.startAddress = address;
  await calculator.device.do_download(calculator.transferSize, buffer, false);
}

async function install(slot) {
  // slot: "A" | "B".
  // The chosen model button decides which model's binaries are flashed.
  const model = selectedModel;
  const internalAvailable =
    calculator.device.settings.name.includes("0x08000000/04*016Kg");
  const config = BINS[model];
  if (!config) return;

  trackInstall(slot);

  const target = slot ? "slot " + slot : "Omega 2.1";
  state = "installing";
  installABtn.disabled = true;
  installBBtn.disabled = true;
  connectBtn.disabled = true;
  for (const btn of Object.values(modelButtons)) {
    btn.disabled = true;
  }
  showProgress(true);
  calculator.device.logProgress = (done, total) => {
    if (total) setProgress(done, total);
  };
  calculator.device.logInfo = (message) => {
    if (message.includes("Erasing")) setStatus("Erasing calculator memory...");
    else if (message.includes("Copying")) setStatus("Writing " + target + "...");
  };

  try {
    // 1. Back up the Python scripts.
    setStatus("Backing up your scripts...");
    try {
      storageBackup = await calculator.backupStorage();
      storageBackup.records = storageBackup.records.filter(
        (record) => record.type === "py"
      );
    } catch (e) {
      storageBackup = null;
    }

    // 2. Disable the write protection (best effort, bootloader-dependent).
    try {
      await calculator.device.requestOut(11);
    } catch (e) {
      /* Protection is not always present. */
    }

    // 3. Flash the Omega 2.1 binaries: the slot image first, then the bootloader.
    const slotAddress = slot === "B" ? ADDRESS_SLOT_B : ADDRESS_SLOT_A;
    await flash(slotAddress, await fetchBin(slot === "B" ? config.slotB : config.slotA));
    if (internalAvailable && config.bootloader) {
      await flash(ADDRESS_INTERNAL, await fetchBin(config.bootloader));
    }

    // 4. Restore the Python scripts.
    if (storageBackup) {
      setStatus("Restoring your scripts...");
      try {
        await new Promise((resolve, reject) => {
          calculator.installStorage(storageBackup, resolve);
        });
      } catch (e) {
        /* The scripts could not be restored; the install itself is fine. */
      }
    }

    state = "idle";
    showProgress(false);
    setDetails("");
    setStatus(
      "Omega 2.1 is installed in " + target +
        ". Press the reset button on the back of your calculator to start it."
    );
  } catch (error) {
    state = "idle";
    showProgress(false);
    setStatus("Installation failed: " + error.message);
    for (const btn of Object.values(modelButtons)) {
      btn.disabled = false;
    }
    installABtn.disabled = false;
    installBBtn.disabled = false;
  }
}

/* ---------- Wiring ---------- */

if (!navigator.usb) {
  document.getElementById("browser-warning").hidden = false;
  connectBtn.disabled = true;
  setStatus("This browser does not support WebUSB.");
} else {
  navigator.usb.addEventListener("disconnect", (event) => {
    calculator.onUnexpectedDisconnect(event, onDisconnect);
  });

  connectBtn.addEventListener("click", () => {
    connectBtn.disabled = true;
    setStatus("Select your calculator in the browser dialog...");
    calculator.detect(connected, (error) => {
      setStatus("Could not connect: " + error);
      connectBtn.disabled = false;
    });
  });

  for (const [value, btn] of Object.entries(modelButtons)) {
    btn.addEventListener("click", () => selectModel(value));
  }
  installABtn.addEventListener("click", () => install("A"));
  installBBtn.addEventListener("click", () => install("B"));

  // Automatically pick up a calculator that is already plugged in.
  calculator.autoConnect(connected);
}
