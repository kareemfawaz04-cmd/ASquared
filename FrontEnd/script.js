// ---------------------------------------------------------------
// Configuration
// Point these at wherever app.py (uvicorn) is running.
// The frontend tries each one, which covers both common local hostnames.
// ---------------------------------------------------------------
const API_BASES = ["http://127.0.0.1:8000", "http://localhost:8000"];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // must mirror Security.py
const ALLOWED_EXTENSIONS = [".pdf", ".docx"];

// ---------------------------------------------------------------
// Elements
// ---------------------------------------------------------------
const dropzone      = document.getElementById("dropzone");
const fileInput     = document.getElementById("fileInput");
const filecard       = document.getElementById("filecard");
const fileNameEl     = document.getElementById("fileName");
const fileSizeEl     = document.getElementById("fileSize");
const fileRemoveBtn  = document.getElementById("fileRemove");
const fileErrorEl    = document.getElementById("fileError");

const targetLanguage = document.getElementById("targetLanguage");
const submitBtn       = document.getElementById("submitBtn");

const statusEl   = document.getElementById("status");
const rejectionEl = document.getElementById("rejection");

const resultEl     = document.getElementById("result");
const resultBody   = document.getElementById("resultBody");
const sealDate     = document.getElementById("sealDate");
const copyBtn      = document.getElementById("copyBtn");
const downloadBtn  = document.getElementById("downloadBtn");
const resetBtn     = document.getElementById("resetBtn");

const docketNumberEl = document.getElementById("docketNumber");

let selectedFile = null;

// ---------------------------------------------------------------
// Docket number (cosmetic — a session-scoped reference number)
// ---------------------------------------------------------------
(function setDocketNumber(){
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  docketNumberEl.textContent = `No. ${y}-${m}${d}-${rand}`;
})();

// ---------------------------------------------------------------
// File selection
// ---------------------------------------------------------------
function formatBytes(bytes){
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function extensionOf(name){
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx).toLowerCase();
}

function validateFile(file){
  if (!ALLOWED_EXTENSIONS.includes(extensionOf(file.name))) {
    return "Must be a PDF or DOCX file.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "File is too large. Must be under 10 MB.";
  }
  return null;
}

function setFile(file){
  const error = validateFile(file);
  if (error) {
    selectedFile = null;
    filecard.hidden = true;
    dropzone.hidden = false;
    fileErrorEl.textContent = error;
    fileErrorEl.hidden = false;
    updateSubmitState();
    return;
  }

  selectedFile = file;
  fileErrorEl.hidden = true;
  fileNameEl.textContent = file.name;
  fileSizeEl.textContent = formatBytes(file.size);
  filecard.hidden = false;
  dropzone.hidden = true;
  updateSubmitState();
}

function clearFile(){
  selectedFile = null;
  fileInput.value = "";
  filecard.hidden = true;
  dropzone.hidden = false;
  fileErrorEl.hidden = true;
  updateSubmitState();
}

dropzone.addEventListener("click", () => fileInput.click());
dropzone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fileInput.click();
  }
});

fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) setFile(fileInput.files[0]);
});

["dragenter", "dragover"].forEach(evt => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.add("is-dragover");
  });
});

["dragleave", "drop"].forEach(evt => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-dragover");
  });
});

dropzone.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) setFile(file);
});

fileRemoveBtn.addEventListener("click", clearFile);

targetLanguage.addEventListener("change", updateSubmitState);

function updateSubmitState(){
  submitBtn.disabled = !(selectedFile && targetLanguage.value);
}

// ---------------------------------------------------------------
// Submission
// ---------------------------------------------------------------
const STEP_IDS = ["upload", "read", "detect", "translate"];
let statusTimers = [];

const TRANSLATION_KEYS = [
  "translation",
  "translated",
  "translated_text",
  "translatedText",
  "edited_text",
  "editedText",
  "output",
  "output_text",
  "outputText",
  "result",
  "text"
];

function normalizeTranslationValue(value){
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value
      .map(normalizeTranslationValue)
      .filter(Boolean)
      .join("\n\n")
      .trim();
  }
  if (value && typeof value === "object") return extractTranslation(value);
  return "";
}

function resetStatus(){
  statusTimers.forEach(t => clearTimeout(t));
  statusTimers = [];
  statusEl.querySelectorAll("li").forEach(li => {
    li.classList.remove("is-active", "is-done");
  });
}

function advanceStatus(stepId){
  const items = Array.from(statusEl.querySelectorAll("li"));
  const targetIndex = STEP_IDS.indexOf(stepId);
  items.forEach((li, i) => {
    li.classList.toggle("is-done", i < targetIndex);
    li.classList.toggle("is-active", i === targetIndex);
  });
}

function finishStatus(){
  statusEl.querySelectorAll("li").forEach(li => {
    li.classList.remove("is-active");
    li.classList.add("is-done");
  });
}

function extractTranslation(data){
  if (typeof data === "string") return data.trim();

  if (!data || typeof data !== "object") return "";

  for (const key of TRANSLATION_KEYS) {
    const text = normalizeTranslationValue(data[key]);
    if (text) return text;
  }

  if (data.data && typeof data.data === "object") {
    return extractTranslation(data.data);
  }

  for (const value of Object.values(data)) {
    if (value && typeof value === "object") {
      const text = normalizeTranslationValue(value);
      if (text) return text;
    }
  }

  return "";
}

async function parseTranslateResponse(response){
  const rawText = await response.text();
  console.log("Raw /translate response body:", rawText);

  if (!rawText.trim()) return "";

  try {
    return JSON.parse(rawText);
  } catch (_) {
    return rawText;
  }
}

async function postTranslation(formData){
  const errors = [];

  for (const apiBase of API_BASES) {
    try {
      const response = await fetch(`${apiBase}/translate`, {
        method: "POST",
        body: formData
      });

      const data = await parseTranslateResponse(response);

      if (!response.ok) {
        const detail = data && typeof data === "object" && data.detail
          ? String(data.detail)
          : `Request failed (${response.status}).`;
        throw new Error(detail);
      }

      return data;
    } catch (err) {
      errors.push(`${apiBase}: ${err.message || "request failed"}`);
    }
  }

  throw new Error(`Could not reach the translation backend. ${errors.join(" | ")}`);
}

submitBtn.addEventListener("click", async () => {
  if (!selectedFile || !targetLanguage.value) return;

  rejectionEl.hidden = true;
  resultEl.hidden = true;
  submitBtn.disabled = true;

  statusEl.hidden = false;
  resetStatus();
  advanceStatus("upload");

  // The backend responds once, at the end of the pipeline, so these
  // timers give the person a sense of progress through the stages
  // pipeline.py actually runs (read -> detect -> translate).
  statusTimers.push(setTimeout(() => advanceStatus("read"), 500));
  statusTimers.push(setTimeout(() => advanceStatus("detect"), 1400));
  statusTimers.push(setTimeout(() => advanceStatus("translate"), 2600));

  const formData = new FormData();
  formData.append("file", selectedFile);
  formData.append("target_language", targetLanguage.value);

  try {
    const data = await postTranslation(formData);
    finishStatus();

    const translatedText = extractTranslation(data);

    if (translatedText) {
      showResult(translatedText);
    } else {
      throw new Error(
        `Response came back, but no translated text was found. Full response: ${JSON.stringify(data)}`
      );
    }
  } catch (err) {
    resetStatus();
    statusEl.hidden = true;
    showRejection(err.message || "Something went wrong reaching the server.");
  } finally {
    updateSubmitState();
  }
});

function showRejection(message){
  rejectionEl.textContent = message;
  rejectionEl.hidden = false;
}

function showResult(text){
  statusEl.hidden = true;
  resultBody.textContent = text;

  const now = new Date();
  sealDate.textContent = now.toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "2-digit"
  });

  resultEl.hidden = false;
  // restart the stamp animation each time
  const seal = document.getElementById("resultSeal");
  seal.style.animation = "none";
  void seal.offsetWidth;
  seal.style.animation = "";

  resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------------------------------------------------------------
// Result actions
// ---------------------------------------------------------------
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultBody.textContent);
    const original = copyBtn.textContent;
    copyBtn.textContent = "Copied";
    setTimeout(() => { copyBtn.textContent = original; }, 1500);
  } catch (_) {
    showRejection("Could not copy to clipboard in this browser.");
  }
});

downloadBtn.addEventListener("click", () => {
  const blob = new Blob([resultBody.textContent], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const base = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, "") : "translation";
  a.href = url;
  a.download = `${base}-${targetLanguage.value || "translated"}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

resetBtn.addEventListener("click", () => {
  clearFile();
  targetLanguage.value = "";
  resultEl.hidden = true;
  rejectionEl.hidden = true;
  statusEl.hidden = true;
  updateSubmitState();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
