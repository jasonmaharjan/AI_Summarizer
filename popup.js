document.addEventListener("DOMContentLoaded", () => {
    const headingElement = document.getElementById("heading");
    const apiKeyInputElement = document.getElementById("apiKeyInput");
    const saveBtnElement = document.getElementById("saveAPIKey");
    const containerElement = document.getElementById("btn-container");

    // Error message element
    const errorElement = document.createElement("div");
    errorElement.style.color = "crimson";
    errorElement.style.display = "none";
    errorElement.innerText = "Please enter a valid API Key!";
    apiKeyInputElement.parentNode.insertBefore(errorElement, apiKeyInputElement);

    // Remove error styling on focus
    apiKeyInputElement.addEventListener("focus", () => {
        errorElement.style.display = "none";
        apiKeyInputElement.style.border = "none";
    });

    // Load stored API key
    chrome.storage.local.get("APIKey", ({ APIKey }) => {
        if (APIKey && APIKey.length) {
            apiKeyInputElement.style.display = "none";
            saveBtnElement.style.display = "none";

            containerElement.innerHTML = `
                <div>
                    <button id="updateKey">Update API Key</button>
                    <button id="removeKey">Remove API Key</button>
                </div>
            `;

            document.getElementById("updateKey").addEventListener("click", () => {
                apiKeyInputElement.style.display = "block";
                saveBtnElement.style.display = "block";
                containerElement.innerHTML = "";
            });

            document.getElementById("removeKey").addEventListener("click", () => {
                chrome.storage.local.remove("APIKey", () => {
                    apiKeyInputElement.style.display = "block";
                    saveBtnElement.style.display = "block";
                    containerElement.innerHTML = "";
                });
            });
        }
    });

    // Save API key
    saveBtnElement.addEventListener("click", () => {
        const key = apiKeyInputElement.value.trim();
        if (key.length) {
            chrome.storage.local.set({ APIKey: key }, () => {
                headingElement.style.display = "none";
                apiKeyInputElement.style.display = "none";
                saveBtnElement.style.display = "none";
                containerElement.innerHTML = `
                    <div>Your API Key has been saved! You may now proceed.</div>
                `;
            });
        } else {
            apiKeyInputElement.style.border = "1px solid crimson";
            errorElement.style.display = "block";
        }
    });
});