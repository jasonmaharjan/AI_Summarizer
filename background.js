// Create chrome context menu
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "summarize",
        title: "Gib me Summary!",
        contexts: ["selection"]
    });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId === "summarize") {
        const highlightedText = info.selectionText;

        chrome.storage.local.get("APIKey", ({ APIKey }) => {
            if (!APIKey) {
                // Ask content script to alert user
                chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: () => alert("No API key found! Please set it from the extension popup.")
                });
                return;
            }
            // Send text and API key to content script for processing
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ["content.js"]
            }, () => {
                chrome.tabs.sendMessage(tab.id, { action: "summarize", highlightedText, APIKey });
            });
        });
    }
});