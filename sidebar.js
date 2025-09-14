// User profile data - customize this
  const profile = {
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    phone: "123-456-7890",
    linkedin: "https://linkedin.com/in/johndoe",
  coverLetter: "I am excited about this opportunity and believe my skills and experience make me a perfect fit for this role. I look forward to contributing to your team's success."
};

// Initialize sidebar
document.addEventListener('DOMContentLoaded', function() {
  initializeSidebar();
  updateSiteInfo();
  updateProfilePreview();
});

function initializeSidebar() {
  // Close button
  document.getElementById('closeBtn').addEventListener('click', closeSidebar);
  
  // Auto-fill button
  document.getElementById('fillBtn').addEventListener('click', handleAutofill);
  
  // Detect fields button
  document.getElementById('detectBtn').addEventListener('click', detectFormFields);
  
  // Settings button
  document.getElementById('settingsBtn').addEventListener('click', showSettings);
  
  // Debug button (initially hidden)
  document.getElementById('debugBtn').addEventListener('click', showDebugMode);
}

function updateProfilePreview() {
  const namePreview = document.getElementById('namePreview');
  const emailPreview = document.getElementById('emailPreview');
  
  if (namePreview) namePreview.textContent = `${profile.firstName} ${profile.lastName}`;
  if (emailPreview) emailPreview.textContent = profile.email;
}

function updateSiteInfo() {
  const siteNameEl = document.getElementById('siteName');
  if (siteNameEl) {
    try {
      const hostname = window.parent.location.hostname;
      siteNameEl.textContent = hostname;
      
      // Update status based on known job sites
      const statusText = document.querySelector('.status-text');
      if (isJobSite(hostname)) {
        statusText.textContent = 'Job site detected!';
        statusText.style.color = '#059669';
      } else {
        statusText.textContent = 'Ready to assist';
      }
    } catch (e) {
      siteNameEl.textContent = 'Unknown site';
    }
  }
}

function isJobSite(hostname) {
  const jobSites = [
    'greenhouse.io',
    'indeed.com',
    'linkedin.com',
    'workday.com',
    'lever.co',
    'bamboohr.com',
    'smartrecruiters.com',
    'jobvite.com',
    'icims.com',
    'taleo.net'
  ];
  
  return jobSites.some(site => hostname.includes(site));
}

function closeSidebar() {
  window.parent.postMessage({ type: 'CLOSE_SIDEBAR' }, '*');
}

function handleAutofill() {
  const button = document.getElementById('fillBtn');
  const originalText = button.innerHTML;
  
  // Show loading state
  button.innerHTML = '<span class="btn-icon">⏳</span>Filling...';
  button.disabled = true;
  
  // Send autofill message
  window.parent.postMessage({ type: 'AUTOFILL', payload: profile }, '*');
  
  // Reset button after delay
  setTimeout(() => {
    button.innerHTML = '<span class="btn-icon">✅</span>Filled!';
    setTimeout(() => {
      button.innerHTML = originalText;
      button.disabled = false;
    }, 1500);
  }, 800);
}

function detectFormFields() {
  const button = document.getElementById('detectBtn');
  const detectionDiv = document.getElementById('formDetection');
  const fieldsDiv = document.getElementById('detectedFields');
  
  button.innerHTML = '<span class="btn-icon">🔄</span>Detecting...';
  
  // Send detection request
  window.parent.postMessage({ type: 'DETECT_FIELDS' }, '*');
  
  // Listen for response
  window.addEventListener('message', function(event) {
    if (event.data.type === 'FIELDS_DETECTED') {
      const fields = event.data.payload;
      
      if (fields.length > 0) {
        fieldsDiv.innerHTML = fields.map(field => 
          `<div>${field}</div>`
        ).join('');
        detectionDiv.style.display = 'block';
        
        // Update status to show count
        const statusText = document.querySelector('.status-text');
        statusText.textContent = `Found ${fields.length} form fields!`;
      } else {
        fieldsDiv.innerHTML = '<div style="text-align: center; padding: 20px; color: #9ca3af;">No form fields detected on this page.</div>';
        detectionDiv.style.display = 'block';
        
        const statusText = document.querySelector('.status-text');
        statusText.textContent = 'No fillable fields found';
      }
      
      button.innerHTML = '<span class="btn-icon">🔍</span>Detect Form Fields';
      
      // Hide after 5 seconds
      setTimeout(() => {
        detectionDiv.style.display = 'none';
      }, 5000);
    }
  });
}

function showSettings() {
  // Show current detection capabilities
  const settingsInfo = `🧠 Smart Field Detection Capabilities:

✅ Identifies field purposes using:
• Field type (email, tel, etc.)
• Names and IDs
• Labels and placeholders  
• Surrounding text context
• Parent element analysis
• Form position patterns

✅ Detects:
👤 Names (First, Last, Full)
📧 Email addresses
📱 Phone numbers
💼 Job titles & LinkedIn
📝 Cover letters & messages
🏠 Address fields
And much more...

✅ Fallback System:
• Guesses based on field position
• Uses traditional selectors
• Combines multiple approaches

For now, edit your profile in sidebar.js file.
Advanced settings panel coming soon!

🔧 Want to see how detection works?
Click "Yes" to enable Debug Mode button.`;

  const enableDebug = confirm(settingsInfo);
  if (enableDebug) {
    document.getElementById('debugBtn').style.display = 'block';
    
    // Update status
    const statusText = document.querySelector('.status-text');
    statusText.textContent = 'Debug mode enabled!';
  }
}

function showDebugMode() {
  const button = document.getElementById('debugBtn');
  button.innerHTML = '<span class="btn-icon">🔄</span>Analyzing...';
  
  // Send debug request
  window.parent.postMessage({ type: 'DEBUG_FIELDS' }, '*');
  
  // Listen for debug response (handled in message listener below)
  setTimeout(() => {
    button.innerHTML = '<span class="btn-icon">🔧</span>Debug Mode';
  }, 2000);
}

// Handle messages from parent window
window.addEventListener('message', function(event) {
  if (event.data.type === 'UPDATE_STATUS') {
    const statusText = document.querySelector('.status-text');
    statusText.textContent = event.data.message;
  } else if (event.data.type === 'DEBUG_INFO') {
    showDebugInfo(event.data.payload);
  }
});

function showDebugInfo(debugData) {
  let debugText = '🔧 FIELD DETECTION DEBUG:\n\n';
  
  debugData.forEach(field => {
    debugText += `#${field.index}: ${field.tag}[${field.type}]\n`;
    debugText += `  Name: "${field.name}"\n`;
    debugText += `  ID: "${field.id}"\n`;
    debugText += `  Placeholder: "${field.placeholder}"\n`;
    debugText += `  Primary Label: "${field.labelText}"\n`;
    debugText += `  ARIA Label: "${field.ariaLabel}"\n`;
    debugText += `  ARIA Describedby: "${field.ariaDescribedby}"\n`;
    debugText += `  ARIA Labelledby: "${field.ariaLabelledby}"\n`;
    debugText += `  Classes: "${field.className}"\n`;
    debugText += `  Label Sources Found: ${field.labelSources ? field.labelSources.length : 0}\n`;
    if (field.labelSources && field.labelSources.length > 0) {
      field.labelSources.forEach(source => {
        debugText += `    - ${source}\n`;
      });
    }
    debugText += `  Full Context: "${field.allText}"\n`;
    debugText += `  🎯 Identified: ${field.identifiedAs}\n`;
    debugText += `  📊 Confidence: ${field.confidence.toFixed(2)}\n\n`;
  });
  
  // Show in a text area for easy copying
  const debugWindow = window.open('', 'Debug Info', 'width=600,height=500');
  debugWindow.document.write(`
    <html>
      <head><title>Field Detection Debug</title></head>
      <body style="font-family: monospace; padding: 20px;">
        <h2>🔧 Field Detection Debug</h2>
        <p>This shows exactly what the extension sees for each field:</p>
        <textarea style="width: 100%; height: 350px; font-family: monospace;">${debugText}</textarea>
        <button onclick="window.close()" style="margin-top: 10px; padding: 8px 16px;">Close</button>
      </body>
    </html>
  `);
}