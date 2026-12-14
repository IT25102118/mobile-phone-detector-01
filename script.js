(() => {
  const CONFIDENCE_THRESHOLD = 0.50;
  const TARGET_CLASS = "cell phone";
  const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

  const uploadBtn = document.getElementById("uploadBtn");
  const imageInput = document.getElementById("imageInput");
  const dropZone = document.getElementById("dropZone");
  const statusBanner = document.getElementById("statusBanner");
  const modelStatusBadge = document.getElementById("modelStatusBadge");
  const modelStatusText = document.getElementById("modelStatusText");
  const resultArea = document.getElementById("resultArea");
  const resultSummary = document.getElementById("resultSummary");
  const countBadge = document.getElementById("countBadge");
  const confidenceList = document.getElementById("confidenceList");
  const canvas = document.getElementById("detectionCanvas");
  const ctx = canvas.getContext("2d");

  let modelPromise = null;

  function setModelStatus(state, text) {
    modelStatusBadge.className = `model-badge model-badge--${state}`;
    modelStatusText.textContent = text;
  }

  function setStatus(message, variant = "neutral") {
    statusBanner.textContent = message;
    statusBanner.className = `status-banner status-banner--${variant}`;
  }

  function clearResults() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width = 0;
    canvas.height = 0;
    resultArea.hidden = true;
    resultSummary.textContent = "";
    countBadge.textContent = "";
    countBadge.className = "count-badge";
    confidenceList.innerHTML = "";
    confidenceList.hidden = true;
  }

  async function loadModelOnce() {
    if (!modelPromise) {
      if (typeof cocoSsd === "undefined") {
        setModelStatus("error", "Model: Unavailable");
        throw new Error("Detection library failed to load. Check your internet connection.");
      }
      setModelStatus("loading", "Model: Loading...");
      setStatus("Loading AI model...", "info");
      modelPromise = cocoSsd
        .load({ base: "lite_mobilenet_v2" })
        .then((model) => {
          setModelStatus("ready", "Model: Ready");
          return model;
        })
        .catch((err) => {
          modelPromise = null;
          setModelStatus("error", "Model: Load failed");
          throw err;
        });
    }
    return modelPromise;
  }

  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Could not decode the selected image file."));
      };
      img.src = objectUrl;
    });
  }

  function drawDetections(img, phonePredictions) {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);

    const lineWidth = Math.max(3, Math.round(Math.min(canvas.width, canvas.height) * 0.005));
    ctx.strokeStyle = "#16a34a";
    ctx.lineWidth = lineWidth;

    for (const prediction of phonePredictions) {
      const [x, y, width, height] = prediction.bbox;
      ctx.strokeRect(x, y, width, height);
    }

    resultArea.hidden = false;
  }

  function renderResultMetadata(phones) {
    confidenceList.innerHTML = "";

    if (phones.length === 0) {
      countBadge.textContent = "0 phones";
      countBadge.className = "count-badge count-badge--none";
      resultSummary.textContent = "No mobile phones detected.";
      confidenceList.hidden = true;
      return;
    }

    const label = phones.length === 1 ? "1 phone" : `${phones.length} phones`;
    countBadge.textContent = label;
    countBadge.className = "count-badge";
    resultSummary.textContent =
      phones.length === 1
        ? "Detected 1 mobile phone."
        : `Detected ${phones.length} mobile phones.`;

    phones.forEach((phone, index) => {
      const chip = document.createElement("span");
      chip.className = "confidence-chip";
      const percent = Math.round(phone.score * 100);
      chip.textContent = `Phone #${index + 1}: ${percent}% confidence`;
      confidenceList.appendChild(chip);
    });
    confidenceList.hidden = false;
  }

  async function handleFileSelection(file) {
    clearResults();

    if (!file) {
      return;
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setStatus("Unsupported file type. Please select a JPEG, PNG, or WebP image.", "error");
      return;
    }

    uploadBtn.disabled = true;

    try {
      const model = await loadModelOnce();
      setStatus("Processing image...", "info");

      const img = await loadImageFile(file);
      const predictions = await model.detect(img);
      const phones = predictions.filter(
        (p) => p.class === TARGET_CLASS && p.score >= CONFIDENCE_THRESHOLD
      );

      drawDetections(img, phones);
      renderResultMetadata(phones);

      if (phones.length === 0) {
        setStatus("No mobile phones detected.", "warning");
      } else if (phones.length === 1) {
        setStatus("Detection completed: 1 mobile phone found.", "success");
      } else {
        setStatus(`Detection completed: ${phones.length} mobile phones found.`, "success");
      }
    } catch (error) {
      clearResults();
      setStatus(error?.message || "An error occurred while processing the image.", "error");
    } finally {
      uploadBtn.disabled = false;
      imageInput.value = "";
    }
  }

  uploadBtn.addEventListener("click", () => {
    imageInput.click();
  });

  imageInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    handleFileSelection(file);
  });

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("is-dragover");
  });

  dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragover");
    const file = event.dataTransfer?.files?.[0];
    handleFileSelection(file);
  });
})();
