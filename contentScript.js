(function () {
  console.log("Anwesa Character: Content script starting...", window.location.href);
  
  // Prevent double injection and avoid restricted pages
  if (window.top !== window) {
    console.log("Anwesa Character: Skipping - not in top window");
    return;
  }
  if (location.protocol.startsWith("chrome") || location.protocol.startsWith("moz")) {
    console.log("Anwesa Character: Skipping - restricted protocol:", location.protocol);
    return;
  }
  if (document.getElementById("anwesa-3d-character")) {
    console.log("Anwesa Character: Skipping - already injected");
    return;
  }

  console.log("Anwesa Character: Content script loaded successfully on", location.hostname);

  // Global variables
  let hideTimeout;
  let isVisible = false;
  let characterDiv, container, img, heart, indicator;
  let currentMode = "daytime";
  let daytimeIndex = 0;
  let isClicked = false;

  // Character expressions with time-based logic
  const EXPRESSIONS = {
    daytime: {
      default: [
        "character_animations/character_smile1.png",
        "character_animations/character_shocked.png", 
        "character_animations/character_sad.png",
        "character_animations/character_happy.png",
        "character_animations/character_normal.png"
      ],
      clicked: "character_animations/character_smile2.png"
    },
    studying: {
      default: "character_animations/character_studying.png",
      clicked: "character_animations/character_studying_smiling.png"
    },
    nighttime: {
      default: "character_animations/character_sleepy.png",
      clicked: "character_animations/character_wakes.png"
    }
  };

  // Set up message listener immediately
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("Anwesa Character: Message received:", message);
    
    try {
      if (message.action === "ping") {
        console.log("Anwesa Character: Ping received");
        sendResponse({ success: true, message: "Content script is alive", timestamp: Date.now() });
        return true;
      } else if (message.action === "kissTrigger") {
        console.log("Anwesa Character: Kiss trigger received from notification");
        
        if (!characterDiv) {
          initializeCharacter();
          setTimeout(() => {
            showCharacter();
            playKissAnimation();
          }, 100);
        } else {
          showCharacter();
          playKissAnimation();
        }
        
        sendResponse({ success: true, message: "Kiss trigger processed" });
      } else if (message.action === "showCharacter") {
        console.log("Anwesa Character: Show character trigger received from popup");
        
        if (!characterDiv) {
          initializeCharacter();
          setTimeout(() => {
            showCharacter();
          }, 100);
        } else {
          showCharacter();
        }
        
        sendResponse({ success: true, message: "Show character processed" });
      } else {
        console.log("Anwesa Character: Unknown action:", message.action);
        sendResponse({ success: false, message: "Unknown action" });
      }
    } catch (error) {
      console.error("Anwesa Character: Error processing message:", error);
      sendResponse({ success: false, message: error.message });
    }
    
    return true;
  });
  
  console.log("Anwesa Character: Message listener set up");

  // Initialize character elements
  function initializeCharacter() {
    if (characterDiv) return; // Already initialized
    
    console.log("Anwesa Character: Initializing character elements");

    // Add CSS styles
    const style = document.createElement("style");
    style.textContent = `
      #anwesa-3d-character {
        position: fixed;
        bottom: 30px;
        left: 20px;
        z-index: 999999;
        pointer-events: auto;
        font-family: 'Segoe UI', system-ui, sans-serif;
        opacity: 0;
        transform: translateY(20px) scale(0.8);
        transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      }

      .character-container {
        width: 180px;
        height: 200px;
        cursor: pointer;
        position: relative;
        perspective: 1000px;
        transform-style: preserve-3d;
      }

      .character-image {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 50%;
        transition: transform 0.3s ease;
        transform: rotateX(5deg);
      }

      .breathing {
        animation: breathe 3s ease-in-out infinite;
      }

      @keyframes breathe {
        0%, 100% { transform: translateY(0) rotateX(5deg) scale(1); }
        50% { transform: translateY(-4px) rotateX(8deg) scale(1.03); }
      }

      .kissing {
        animation: kiss 1.2s ease-in-out;
      }

      @keyframes kiss {
        0% { transform: translateY(0) rotateX(5deg) scale(1); }
        50% { transform: translateY(-12px) rotateX(15deg) scale(1.15) rotateZ(-3deg); }
        100% { transform: translateY(0) rotateX(5deg) scale(1); }
      }

      .kiss-heart {
        position: absolute;
        top: -15px;
        right: -15px;
        font-size: 24px;
        opacity: 0;
        transform: scale(0.5);
        transition: all 0.3s ease;
        pointer-events: none;
      }

      .heart-pop {
        animation: heartPop 1.2s ease-out;
      }

      @keyframes heartPop {
        0% { opacity: 0; transform: scale(0.5) translateY(0); }
        50% { opacity: 1; transform: scale(1.4) translateY(-30px); }
        100% { opacity: 0; transform: scale(0.8) translateY(-60px); }
      }

      .mode-indicator {
        position: absolute;
        bottom: -30px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(255, 107, 157, 0.9);
        color: white;
        padding: 4px 12px;
        border-radius: 15px;
        font-size: 12px;
        font-weight: 500;
        opacity: 0;
        transition: opacity 0.3s ease;
        white-space: nowrap;
        backdrop-filter: blur(10px);
      }

      .show-indicator .mode-indicator {
        opacity: 1;
      }
    `;
    document.head.appendChild(style);

    // Create character elements
    characterDiv = document.createElement("div");
    characterDiv.id = "anwesa-3d-character";
    characterDiv.setAttribute("aria-hidden", "true");

    container = document.createElement("div");
    container.className = "character-container breathing";

    img = document.createElement("img");
    img.className = "character-image";
    img.alt = "Anwesa";
    img.draggable = false;

    heart = document.createElement("div");
    heart.className = "kiss-heart";
    heart.textContent = "💋";

    indicator = document.createElement("div");
    indicator.className = "mode-indicator";

    container.appendChild(img);
    characterDiv.appendChild(container);
    characterDiv.appendChild(heart);
    characterDiv.appendChild(indicator);
    document.body.appendChild(characterDiv);

    // Add click handler
    container.addEventListener("click", function(event) {
      event.preventDefault();
      event.stopPropagation();
      
      console.log("Anwesa Character: Character clicked!");
      
      isClicked = !isClicked;
      
      if (isClicked) {
        playKissAnimation();
        setTimeout(() => {
          isClicked = false;
          updateCharacter();
        }, 3000);
      }
      
      updateCharacter();
    });

    container.style.cursor = "pointer";

    // Initialize with current expression
    updateCharacter();
    
    console.log("Anwesa Character: Character initialized");
  }

  // Show character function
  function showCharacter() {
    if (!characterDiv) {
      initializeCharacter();
    }
    
    console.log("Anwesa Character: Showing character");
    
    if (!isVisible) {
      updateCharacter();
      characterDiv.style.opacity = "1";
      characterDiv.style.transform = "translateY(0) scale(1)";
      isVisible = true;
    }
    
    // Clear any existing hide timeout
    if (hideTimeout) {
      clearTimeout(hideTimeout);
    }
    
    // Auto-hide after 15 seconds
    hideTimeout = setTimeout(() => {
      hideCharacter();
    }, 15000);
  }

  // Hide character function
  function hideCharacter() {
    if (isVisible && characterDiv) {
      console.log("Anwesa Character: Hiding character");
      characterDiv.style.opacity = "0";
      characterDiv.style.transform = "translateY(20px) scale(0.8)";
      isVisible = false;
      
      if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
      }
    }
  }

  // Play kiss animation
  function playKissAnimation() {
    if (container && heart) {
      console.log("Anwesa Character: Playing kiss animation");
      container.classList.remove("kissing");
      heart.classList.remove("heart-pop");
      
      // Force reflow
      void container.offsetWidth;
      
      container.classList.add("kissing");
      heart.classList.add("heart-pop");
      
      // Clean up after animation
      setTimeout(() => {
        container.classList.remove("kissing");
        heart.classList.remove("heart-pop");
      }, 1200);
    }
  }

  // Update character expression
  function updateCharacter() {
    if (!img) return;
    
    const hour = new Date().getHours();
    
    // Determine current mode based on time
    if (hour >= 22 || hour <= 6) {
      currentMode = "nighttime";
    } else if ((hour >= 9 && hour <= 11) || (hour >= 14 && hour <= 17) || (hour >= 19 && hour <= 21)) {
      currentMode = "studying";  
    } else {
      currentMode = "daytime";
    }
    
    console.log("Anwesa Character: Updating character, mode:", currentMode, "clicked:", isClicked);
    
    let imageUrl;
    
    // Return appropriate expression based on mode and click state
    if (isClicked) {
      imageUrl = chrome.runtime.getURL(EXPRESSIONS[currentMode].clicked);
      
      if (currentMode === "studying") {
        indicator.textContent = "📚💕 Study kiss!";
        characterDiv.classList.add("show-indicator");
      } else if (currentMode === "nighttime") {
        indicator.textContent = "😴💤 Waking up!";
        characterDiv.classList.add("show-indicator");
      } else if (currentMode === "daytime") {
        indicator.textContent = "😘💕 I love you!";
        characterDiv.classList.add("show-indicator");
      }
    } else {
      if (currentMode === "daytime") {
        // Cycle through daytime expressions
        const expression = EXPRESSIONS.daytime.default[daytimeIndex];
        imageUrl = chrome.runtime.getURL(expression);
        daytimeIndex = (daytimeIndex + 1) % EXPRESSIONS.daytime.default.length;
        indicator.textContent = "";
        characterDiv.classList.remove("show-indicator");
      } else {
        imageUrl = chrome.runtime.getURL(EXPRESSIONS[currentMode].default);
        
        if (currentMode === "studying") {
          indicator.textContent = "📚 Studying";
          characterDiv.classList.add("show-indicator");
        } else if (currentMode === "nighttime") {
          indicator.textContent = "😴 Sleepy";
          characterDiv.classList.add("show-indicator");
        }
      }
    }
    
    console.log("Anwesa Character: Loading image:", imageUrl);
    img.src = imageUrl;
  }

  // Initialize character when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      console.log("Anwesa Character: DOM ready, initializing...");
      // Don't initialize automatically, wait for message
    });
  } else {
    console.log("Anwesa Character: DOM already ready");
    // Don't initialize automatically, wait for message
  }

  // Send confirmation message to test pages
  window.postMessage({type: 'ANWESA_CONTENT_SCRIPT_LOADED'}, '*');

  console.log("Anwesa Character: Content script setup complete");

})();