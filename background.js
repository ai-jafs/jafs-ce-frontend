// Background script for AI Job Assistant Extension
// This can be used for extension lifecycle management and additional features

chrome.runtime.onInstalled.addListener((details) => {
  console.log("AI Job Assistant Extension installed");
  
  if (details.reason === "install") {
    // First time installation
    console.log("Extension installed for the first time");
  } else if (details.reason === "update") {
    // Extension updated
    console.log("Extension updated");
  }
});

// Handle extension icon click to toggle sidebar
chrome.action.onClicked.addListener(async (tab) => {
  console.log("Extension icon clicked on tab:", tab.url);
  
  try {
    // Inject content script if not already present
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
    
    // Send toggle message
    chrome.tabs.sendMessage(tab.id, { action: "toggle_sidebar" });
  } catch (error) {
    console.error("Error toggling sidebar:", error);
  }
});
