var isFetching = false;
var loadingContainer = document.createElement("div");
var summaryContainer = document.createElement("div");
var summaryContent = document.createElement("div");
var closeBtn = document.createElement("span");
var mainFont = window.getComputedStyle(document.body).fontFamily || "sans-serif"; // Grab the font family from the parent website

loadingContainer.textContent = "Summarizing...";
loadingContainer.style.position = "fixed";
loadingContainer.style.bottom = "20px";
loadingContainer.style.right = "20px";
loadingContainer.style.background = "linear-gradient(to bottom right, rgb(255, 219, 172), rgb(199, 178, 255))";
loadingContainer.style.borderRadius = "4px";
loadingContainer.style.boxShadow = "0 2px 8px rgba(0,0,0,0.2)";
loadingContainer.style.padding = "16px 20px";
loadingContainer.style.zIndex = "9999";
loadingContainer.style.width = "max-content";
loadingContainer.style.fontFamily = mainFont;
loadingContainer.style.color = "rgb(96, 92, 92)";

// Function to cleanup existing popups
function removeSummaryPopup() {
    summaryContainer.remove();
    closeBtn.remove();
    loadingContainer.remove();
    // cleanup for the event listener for clicks outside of the summary popup
    document.removeEventListener("click", handleOutsideClick, true);
}

// Outside click handler
function handleOutsideClick(event) {
    if (!summaryContainer.contains(event.target) && !loadingContainer.contains(event.target)) {
        removeSummaryPopup();
    }
}

// Listen for messages from background.js
chrome.runtime.onMessage.addListener(async (message) => {
    if (message.action === "summarize") {
        removeSummaryPopup(); // clear the old summary responses

        if (isFetching) {
            document.body.appendChild(loadingContainer);
            return;
        }

        isFetching = true;

        const { highlightedText, APIKey } = message;
        try {
            document.body.appendChild(loadingContainer);

            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${APIKey}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [
                            { parts: [{ text: "Summarize the following text into a simple tone in exactly 25 words:\n" + highlightedText }] }
                        ]
                    })
                }
            );

            const data = await response.json();
            const summaryResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "No summary returned.";

            // Remove the existing loader
            loadingContainer.remove();

            // Display the summary in a popup 
            summaryContainer.style.position = "fixed";
            summaryContainer.style.bottom = "20px";
            summaryContainer.style.right = "20px";
            summaryContainer.style.background = "linear-gradient(to bottom right, rgb(255, 219, 172), rgb(199, 178, 255))";
            summaryContainer.style.padding = "8px";
            summaryContainer.style.borderRadius = "4px";
            summaryContainer.style.zIndex = "9999";
            summaryContainer.style.maxWidth = "500px";
            summaryContainer.style.boxShadow = "0 2px 8px rgba(0,0,0,0.2)";
            summaryContainer.style.fontFamily = "sans-serif";
            summaryContainer.style.color = "rgb(96, 92, 92)";

            // Set the inner Div Styling
            summaryContent.textContent = summaryResponse;
            summaryContent.style.backdropFilter = "blur(8px)";
            summaryContent.style.background = "rgba(255, 255, 255, 0.2)";
            summaryContent.style.padding = "20px";
            summaryContent.style.borderRadius = "4px";

            // Create close button for the summary popup
            closeBtn.textContent = "✖";
            closeBtn.style.position = "absolute";
            closeBtn.style.top = "-1px";
            closeBtn.style.right = "5px";
            closeBtn.style.cursor = "pointer";
            closeBtn.title = "Close";
            closeBtn.style.fontFamily = mainFont;
            closeBtn.style.color = "rgb(145, 126, 204)";
            closeBtn.style.fontSize = "24px";

            closeBtn.addEventListener("click", removeSummaryPopup);

            // Attach the HTML elements in the main page's DOM
            document.body.appendChild(summaryContainer);
            summaryContainer.appendChild(summaryContent);
            summaryContainer.appendChild(closeBtn);

            // Add handler for clicks outside the summary popup
            setTimeout(() => {
                document.addEventListener("click", handleOutsideClick, true);
            }, 0);
        } catch (err) {
            console.error("Error calling Gemini API:", err);
            loadingContainer.remove();
            alert("Error fetching summary :-(");
        } finally {
            isFetching = false;
        }
    }
});