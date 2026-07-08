const form = document.getElementById("translateForm");
const fileInput = document.getElementById("fileInput");
const languageSelect = document.getElementById("languageSelect");
const statusMessage = document.getElementById("statusMessage");
const downloadLink = document.getElementById("downloadLink");
const translateButton = document.getElementById("translateButton");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const file = fileInput.files[0];
    const targetLanguage = languageSelect.value;

    if (!file || !targetLanguage) {
        statusMessage.textContent = "Please upload a file and choose a target language.";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_language", targetLanguage);

    try {
        statusMessage.textContent = "Translating document...";
        translateButton.disabled = true;
        downloadLink.classList.add("hidden");

        const response = await fetch("http://127.0.0.1:8000/translate", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error("Translation failed.");
        }

        const data = await response.json();

        const blob = new Blob([data.translation], { type: "text/plain" });
        const downloadUrl = URL.createObjectURL(blob);

        downloadLink.href = downloadUrl;
        downloadLink.classList.remove("hidden");

        statusMessage.textContent = "Translation complete.";
    } catch (error) {
        statusMessage.textContent = "Something went wrong. Check that your backend is running.";
    } finally {
        translateButton.disabled = false;
    }
});