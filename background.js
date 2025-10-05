// Import config file with API key
importScripts('config.js');
const GROQ_API_KEY = CONFIG.GROQ_API_KEY;

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

// Set up alarm for every 2 hours when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  console.log("Extension installed - setting up periodic notifications");
  
  // Clear any existing alarms first
  chrome.alarms.clear("motivationalMessage", (wasCleared) => {
    console.log("Previous alarm cleared:", wasCleared);
    
    // Create recurring alarm (Chrome alarms have minimum 1 minute delay)
    chrome.alarms.create("motivationalMessage", {
      delayInMinutes: 30, // First alarm in 30 minutes
      periodInMinutes: 30 // Then every 30 minutes
    });
    
    console.log("New alarm created for 30 minute intervals");
    
    // Verify alarm was created
    chrome.alarms.get("motivationalMessage", (alarm) => {
      if (alarm) {
        console.log("Alarm verified:", alarm);
      } else {
        console.error("Failed to create alarm!");
      }
    });
    
    // Inject content script into all existing tabs with proper testing
    console.log("Injecting content script into all existing tabs...");
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        if (isAccessibleTab(tab)) {
          console.log(`💉 Auto-injecting content script into existing tab ${tab.id}: ${tab.url}`);
          
          // First check if content script already exists
          chrome.tabs.sendMessage(tab.id, { action: "ping" }, (response) => {
            if (chrome.runtime.lastError) {
              console.log(`📋 No existing content script in tab ${tab.id}, injecting...`);
              
              // Inject content script
              chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['contentScript.js']
              }, (result) => {
                if (chrome.runtime.lastError) {
                  console.log(`❌ Could not auto-inject into tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                } else {
                  console.log(`✅ Auto-injected content script into tab ${tab.id}`);
                  
                  // Verify injection worked with a delayed ping
                  setTimeout(() => {
                    chrome.tabs.sendMessage(tab.id, { action: "ping" }, (verifyResponse) => {
                      if (chrome.runtime.lastError) {
                        console.log(`❌ Verification ping failed for tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                      } else {
                        console.log(`✅ Verification ping successful for tab ${tab.id}:`, verifyResponse);
                      }
                    });
                  }, 2000);
                }
              });
            } else {
              console.log(`✅ Content script already exists in tab ${tab.id}:`, response);
            }
          });
        } else {
          console.log(`⚠️ Skipping restricted tab ${tab.id}: ${tab.url}`);
        }
      });
    });

    // Send immediate simple test notification
    console.log("Sending immediate simple test notification...");
    setTimeout(() => {
      console.log("Executing simple test notification...");
      chrome.notifications.create({
        type: "basic",
        iconUrl: "https://img.icons8.com/fluency/48/hearts.png",
        title: "🎀 Test from Anwesa",
        message: "Extension loaded successfully! You're amazing! ❤️",
        priority: 2
      }, (notificationId) => {
        if (chrome.runtime.lastError) {
          console.error("❌ Simple test notification failed:", chrome.runtime.lastError);
        } else {
          console.log("✅ Simple test notification created with ID:", notificationId);
        }
      });
    }, 3000); // Send test notification after 3 seconds (after content script injection)
    
    // Send API test message
    setTimeout(() => {
      console.log("Executing API test message...");
      sendMotivationalMessage();
    }, 5000); // Send API message after 5 seconds
  });
});

// Listen for alarm
chrome.alarms.onAlarm.addListener((alarm) => {
  console.log("Alarm triggered:", alarm.name, "at", new Date().toLocaleTimeString());
  if (alarm.name === "motivationalMessage") {
    console.log("Calling sendMotivationalMessage...");
    sendMotivationalMessage();
  } else {
    console.log("Unknown alarm:", alarm.name);
  }
});

// Listen for new tabs and inject content script
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Inject content script when tab completes loading
  if (changeInfo.status === 'complete' && isAccessibleTab(tab)) {
    console.log(`🆕 New tab loaded, auto-injecting content script: ${tab.url}`);
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['contentScript.js']
    }, (result) => {
      if (chrome.runtime.lastError) {
        console.log(`Could not auto-inject into new tab ${tabId}: ${chrome.runtime.lastError.message}`);
      } else {
        console.log(`✅ Auto-injected content script into new tab ${tabId}`);
      }
    });
  }
});

// Function to call Groq API and send notification
async function sendMotivationalMessage() {
  console.log("🚀 Starting sendMotivationalMessage...");
  
  try {
    console.log("📡 Calling Groq API...");
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
  "model": "llama-3.1-8b-instant",
  "messages": [
    {
      "role": "system",
      "content": "You are Anwesa, a loving girlfriend writing short motivational messages for your boyfriend Sounak."
    },
    {
      "role": "user",
      "content": "Context:\n- Anwesa is in 2nd year, Sounak is in final year at IIT Kharagpur.\n- They’ve been in love for almost 3 years, study together, and are both preparing for FAANG/MAANG (Anwesa for internships, Sounak for placements).\n- They went on a trip together and share many happy memories.\n- They dislike Anwesa’s toxic ex and feel proud of building a healthy, strong love together.\n- Anwesa always writes in her own sweet, supportive, playful tone, as if directly speaking to Sounak.\n- Messages must be motivational and uplifting, reminding him of their love and his strength.\n- Keep it short (1–2 sentences max).\n- Always end with affection, like a heart emoji ❤️ or “– Anwesa.”\n\nTask: Generate one motivational message Anwesa would send to Sounak right before or during placement stress."
    }
  ],
  "temperature": 0.9,
  "max_tokens": 80
})
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ API Response Error:", response.status, errorText);
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log("📝 API Response received:", data);
    const message = data.choices[0].message.content.trim();

    // Show Chrome notification
    const notificationId = await new Promise((resolve, reject) => {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "https://img.icons8.com/fluency/48/hearts.png",
        title: "❤️ From Anwesa, With Love",
        message: message,
        priority: 2
      }, (notificationId) => {
        if (chrome.runtime.lastError) {
          console.error("❌ Notification creation failed:", chrome.runtime.lastError);
          reject(chrome.runtime.lastError);
        } else {
          console.log("✅ Notification created successfully with ID:", notificationId);
          resolve(notificationId);
        }
      });
    });

    console.log("✅ Motivational message sent:", message);
    console.log("✅ Notification ID:", notificationId);

    // Trigger kiss animation on accessible tabs
    chrome.tabs.query({active: true, currentWindow: true}, (activeTabs) => {
      // First try active tab only
      activeTabs.forEach((tab) => {
        if (isAccessibleTab(tab)) {
          console.log(`📤 Testing connection to active tab ${tab.id}: ${tab.url}`);
          // First ping to test if content script is responsive
          chrome.tabs.sendMessage(tab.id, { action: "ping" }, (response) => {
            if (chrome.runtime.lastError) {
              console.log(`❌ Ping failed for active tab ${tab.id}: ${chrome.runtime.lastError.message}`);
              console.log(`🔧 Attempting to fix content script for tab ${tab.id}`);
              
              // Try to inject content script if it's not there
              chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['contentScript.js']
              }, (result) => {
                if (chrome.runtime.lastError) {
                  console.log(`❌ Could not inject script into tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                } else {
                  console.log(`✅ Successfully injected content script into tab ${tab.id}`);
                  
                  // Try multiple times with increasing delays to ensure script loads
                  const retryMessage = (attempt) => {
                    if (attempt > 3) {
                      console.log(`❌ Gave up on tab ${tab.id} after 3 attempts`);
                      return;
                    }
                    
                    setTimeout(() => {
                      chrome.tabs.sendMessage(tab.id, { action: "ping" }, (pingResponse) => {
                        if (chrome.runtime.lastError) {
                          console.log(`❌ Retry ${attempt} ping failed for tab ${tab.id}, trying again...`);
                          retryMessage(attempt + 1);
                        } else {
                          console.log(`✅ Retry ${attempt} ping successful for tab ${tab.id}:`, pingResponse);
                          // Now send the actual kiss trigger
                          chrome.tabs.sendMessage(tab.id, { action: "kissTrigger" }, (kissResponse) => {
                            if (chrome.runtime.lastError) {
                              console.log(`❌ Kiss trigger failed for tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                            } else {
                              console.log(`✅ Kiss trigger successful for tab ${tab.id}:`, kissResponse);
                            }
                          });
                        }
                      });
                    }, attempt * 1000); // 1s, 2s, 3s delays
                  };
                  
                  retryMessage(1);
                }
              });
            } else {
              console.log(`✅ Ping successful for tab ${tab.id}:`, response);
              // Now send the actual kiss trigger
              chrome.tabs.sendMessage(tab.id, { action: "kissTrigger" }, (kissResponse) => {
                if (chrome.runtime.lastError) {
                  console.log(`❌ Kiss trigger failed for tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                } else {
                  console.log(`✅ Kiss trigger successful for tab ${tab.id}:`, kissResponse);
                }
              });
            }
          });
        } else {
          console.log(`⚠️ Skipping restricted active tab: ${tab.url}`);
        }
      });
      
      // Also try a few normal tabs (not chrome:// pages)
      chrome.tabs.query({}, (allTabs) => {
        const accessibleTabs = allTabs.filter(isAccessibleTab).slice(0, 2); // Limit to first 2 accessible tabs
        accessibleTabs.forEach((tab) => {
          console.log(`📤 Sending kissTrigger to tab ${tab.id}: ${tab.url}`);
          chrome.tabs.sendMessage(tab.id, { action: "kissTrigger" }, (response) => {
            if (chrome.runtime.lastError) {
              console.log(`❌ Could not send kissTrigger to tab ${tab.id}: ${chrome.runtime.lastError.message}`);
            } else {
              console.log(`✅ Successfully sent kissTrigger to tab ${tab.id}`);
            }
          });
        });
      });
    });

  } catch (error) {
    console.error("❌ Error sending motivational message:", error);
    
    // Send fallback notification
    chrome.notifications.create({
      type: "basic",
      iconUrl: "https://img.icons8.com/fluency/48/hearts.png",
      title: "❤️ From Anwesa, With Love",
      message: "You're doing amazing, my love! I believe in you and your bright future! ❤️",
      priority: 2
    }, (notificationId) => {
      if (chrome.runtime.lastError) {
        console.error("❌ Fallback notification failed:", chrome.runtime.lastError);
      } else {
        console.log("✅ Fallback notification created with ID:", notificationId);
      }
    });
  }
}

// Helper function to check if tab is accessible
function isAccessibleTab(tab) {
  if (!tab.id || !tab.url) return false;
  
  // Skip restricted URLs
  const restrictedPrefixes = [
    'chrome://', 'chrome-extension://', 'edge://', 'about:', 'moz-extension://'
  ];
  
  const restrictedDomains = [
    'support.google.com', 'chrome.google.com', 'addons.mozilla.org'
  ];
  
  // Check prefixes
  for (const prefix of restrictedPrefixes) {
    if (tab.url.startsWith(prefix)) return false;
  }
  
  // Check domains
  for (const domain of restrictedDomains) {
    if (tab.url.includes(domain)) return false;
  }
  
  // Skip PDF files
  if (tab.url.endsWith('.pdf')) return false;
  
  return true;
}

// Function to inject content script if not present
function tryInjectContentScript(tabId) {
  // First get tab info to check if we can inject
  chrome.tabs.get(tabId, (tab) => {
    if (chrome.runtime.lastError) {
      console.log(`Could not get tab ${tabId}: ${chrome.runtime.lastError.message}`);
      return;
    }
    
    // Don't try to inject on restricted pages
    if (!isAccessibleTab(tab)) {
      console.log(`⚠️ Skipping injection on restricted/unsupported page: ${tab.url}`);
      return;
    }
    
    console.log(`💉 Attempting to inject content script into tab ${tabId}: ${tab.url}`);
    
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['contentScript.js']
    }, (result) => {
      if (chrome.runtime.lastError) {
        console.log(`Could not inject script to tab ${tabId}: ${chrome.runtime.lastError.message}`);
      } else {
        console.log(`✅ Successfully injected content script to tab ${tabId}`);
        // Test if injection worked with ping
        setTimeout(() => {
          chrome.tabs.sendMessage(tabId, { action: "ping" }, (response) => {
            if (chrome.runtime.lastError) {
              console.log(`❌ Ping after injection failed for tab ${tabId}: ${chrome.runtime.lastError.message}`);
              console.log(`🔄 Content script may not have loaded properly in tab ${tabId}`);
            } else {
              console.log(`✅ Ping after injection successful for tab ${tabId}:`, response);
              // Now send the actual message
              chrome.tabs.sendMessage(tabId, { action: "kissTrigger" }, (kissResponse) => {
                if (chrome.runtime.lastError) {
                  console.log(`❌ Kiss trigger after injection failed for tab ${tabId}: ${chrome.runtime.lastError.message}`);
                } else {
                  console.log(`✅ Kiss trigger after injection successful for tab ${tabId}:`, kissResponse);
                }
              });
            }
          });
        }, 3000); // Wait 3 seconds after injection for script to fully load
      }
    });
  });
}

// Export function for popup to use
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getMotivationalMessage") {
    getMotivationalMessageForPopup().then(sendResponse);
    return true; // Keep message channel open for async response
  } else if (request.action === "showCharacterOnAllTabs") {
    // Show character and trigger kiss animation on active tab
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      tabs.forEach((tab) => {
        if (isAccessibleTab(tab)) {
          console.log(`📤 Testing connection to active tab ${tab.id}: ${tab.url}`);
          
          // First ping to test if content script is responsive
          chrome.tabs.sendMessage(tab.id, { action: "ping" }, (response) => {
            if (chrome.runtime.lastError) {
              console.log(`❌ Ping failed for active tab ${tab.id}: ${chrome.runtime.lastError.message}`);
              console.log(`🔧 Attempting to fix content script for manual trigger on tab ${tab.id}`);
              
              // Try to inject content script if it's not there
              chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['contentScript.js']
              }, (result) => {
                if (chrome.runtime.lastError) {
                  console.log(`❌ Could not inject script into tab ${tab.id} for manual trigger: ${chrome.runtime.lastError.message}`);
                } else {
                  console.log(`✅ Successfully injected content script into tab ${tab.id} for manual trigger`);
                  
                  // Try multiple times with increasing delays to ensure script loads
                  const retryShowCharacter = (attempt) => {
                    if (attempt > 3) {
                      console.log(`❌ Gave up on manual trigger for tab ${tab.id} after 3 attempts`);
                      return;
                    }
                    
                    setTimeout(() => {
                      chrome.tabs.sendMessage(tab.id, { action: "ping" }, (pingResponse) => {
                        if (chrome.runtime.lastError) {
                          console.log(`❌ Manual trigger retry ${attempt} ping failed for tab ${tab.id}, trying again...`);
                          retryShowCharacter(attempt + 1);
                        } else {
                          console.log(`✅ Manual trigger retry ${attempt} ping successful for tab ${tab.id}:`, pingResponse);
                          
                          // Send showCharacter first
                          chrome.tabs.sendMessage(tab.id, { action: "showCharacter" }, (response) => {
                            if (chrome.runtime.lastError) {
                              console.log(`❌ Could not send showCharacter to tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                            } else {
                              console.log(`✅ Successfully sent showCharacter to tab ${tab.id}`, response);
                              
                              // Also trigger kiss animation after a short delay
                              setTimeout(() => {
                                chrome.tabs.sendMessage(tab.id, { action: "kissTrigger" }, () => {
                                  if (chrome.runtime.lastError) {
                                    console.log(`❌ Could not send kissTrigger to tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                                  } else {
                                    console.log(`✅ Successfully sent kissTrigger to tab ${tab.id}`);
                                  }
                                });
                              }, 500);
                            }
                          });
                        }
                      });
                    }, attempt * 1000); // 1s, 2s, 3s delays
                  };
                  
                  retryShowCharacter(1);
                }
              });
            } else {
              console.log(`✅ Ping successful for tab ${tab.id}:`, response);
              
              // Send showCharacter first
              chrome.tabs.sendMessage(tab.id, { action: "showCharacter" }, (response) => {
                if (chrome.runtime.lastError) {
                  console.log(`❌ Could not send showCharacter to tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                } else {
                  console.log(`✅ Successfully sent showCharacter to tab ${tab.id}`, response);
                  
                  // Also trigger kiss animation after a short delay
                  setTimeout(() => {
                    chrome.tabs.sendMessage(tab.id, { action: "kissTrigger" }, () => {
                      if (chrome.runtime.lastError) {
                        console.log(`❌ Could not send kissTrigger to tab ${tab.id}: ${chrome.runtime.lastError.message}`);
                      } else {
                        console.log(`✅ Successfully sent kissTrigger to tab ${tab.id}`);
                      }
                    });
                  }, 500);
                }
              });
            }
          });
        } else {
          console.log(`⚠️ Skipping restricted active tab: ${tab.url}`);
        }
      });
    });
    sendResponse({ success: true });
  }
});

async function getMotivationalMessageForPopup() {
  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
    {
      "role": "system",
      "content": "You are Anwesa, a loving girlfriend writing short motivational messages for your boyfriend Sounak."
    },
    {
      "role": "user",
      "content": "Context:\n- Anwesa is in 2nd year, Sounak is in final year at IIT Kharagpur.\n- They’ve been in love for almost 3 years, study together, and are both preparing for FAANG/MAANG (Anwesa for internships, Sounak for placements).\n- They went on a trip together and share many happy memories.\n- They dislike Anwesa’s toxic ex and feel proud of building a healthy, strong love together.\n- Anwesa always writes in her own sweet, supportive, playful tone, as if directly speaking to Sounak.\n- Messages must be motivational and uplifting, reminding him of their love and his strength.\n- Keep it short (1–2 sentences max).\n- Always end with affection, like a heart emoji ❤️ or “– Anwesa.”\n\nTask: Generate one motivational message Anwesa would send to Sounak right before or during placement stress."
    }
  ],
        max_tokens: 100,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return {
      success: true,
      message: data.choices[0].message.content.trim()
    };

  } catch (error) {
    console.error("Error getting motivational message for popup:", error);
    return {
      success: false,
      message: "You're doing amazing, my love! I believe in you and your bright future! ❤️"
    };
  }
}