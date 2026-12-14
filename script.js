(() => {
  const CONFIDENCE_THRESHOLD = 0.50;
  const TARGET_CLASS = "cell phone";
  const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

  const uploadBtn = document.getElementById("uploadBtn");
  const imageInput = document.getElementById("imageInput");
  const statusMessage = document.getElementById("statusMessage");
  const resultArea = document.getElementById("resultArea");
  const canvas = document.getElementById("detectionCanvas");
  const ctx = canvas.getContext("2d");

  let modelPromise = null;

  function setStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
  }

  function clearResults() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width = 0;
    canvas.height = 0;
    resultArea.hidden = true;
  }

  async function loadModelOnce() {
    if (!modelPromise) {
      if (typeof cocoSsd === "undefined") {
        throw new Error("Detection library failed to load. Check your internet connection.");
      }
      setStatus("Loading AI model...");
      modelPromise = cocoSsd.load({ base: "lite_mobilenet_v2" }).catch((err) => {
        modelPromise = null;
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

  async function handleFileSelection(file) {
    clearResults();

    if (!file) {
      return;
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setStatus("Unsupported file type. Please select a JPEG, PNG, or WebP image.", true);
      return;
    }

    uploadBtn.disabled = true;

    try {
      const model = await loadModelOnce();
      setStatus("Processing image...");

      const img = await loadImageFile(file);
      const predictions = await model.detect(img);
      const phones = predictions.filter(
        (p) => p.class === TARGET_CLASS && p.score >= CONFIDENCE_THRESHOLD
      );

      drawDetections(img, phones);

      if (phones.length === 0) {
        setStatus("No mobile phones detected.");
      } else if (phones.length === 1) {
        setStatus("Detected 1 mobile phone.");
      } else {
        setStatus(`Detected ${phones.length} mobile phones.`);
      }
    } catch (error) {
      clearResults();
      setStatus(error?.message || "An error occurred while processing the image.", true);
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
})();
