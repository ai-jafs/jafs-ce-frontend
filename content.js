// Sidebar state
let sidebarVisible = false;

// Inject sidebar
function injectSidebar() {
  if (document.getElementById("ai-sidebar")) return;

  const iframe = document.createElement("iframe");
  iframe.src = chrome.runtime.getURL("sidebar.html");
  iframe.id = "ai-sidebar";
  iframe.style.position = "fixed";
  iframe.style.top = "0";
  iframe.style.right = "0";
  iframe.style.width = "320px";
  iframe.style.height = "100%";
  iframe.style.border = "none";
  iframe.style.zIndex = "9999";
  iframe.style.transition = "transform 0.3s ease-in-out";
  iframe.style.transform = "translateX(100%)";
  document.body.appendChild(iframe);
  
  // Show sidebar after a brief delay
  setTimeout(() => {
    iframe.style.transform = "translateX(0)";
    sidebarVisible = true;
  }, 100);
}

// Toggle sidebar visibility
function toggleSidebar() {
  const sidebar = document.getElementById("ai-sidebar");
  if (!sidebar) {
    injectSidebar();
    return;
  }
  
  if (sidebarVisible) {
    sidebar.style.transform = "translateX(100%)";
    sidebarVisible = false;
  } else {
    sidebar.style.transform = "translateX(0)";
    sidebarVisible = true;
  }
}

// Remove sidebar
function removeSidebar() {
  const sidebar = document.getElementById("ai-sidebar");
  if (sidebar) {
    sidebar.style.transform = "translateX(100%)";
    setTimeout(() => {
      sidebar.remove();
      sidebarVisible = false;
    }, 300);
  }
}

// Enhanced autofill with intelligent field identification
function autofillForm(data) {
  let filledCount = 0;
  
  // First, try the smart identification approach
  const allFields = document.querySelectorAll('input, textarea, select');
  const identifiedFields = [];
  
  allFields.forEach(field => {
    if (field.type !== 'hidden' && field.type !== 'submit' && field.type !== 'button') {
      const fieldInfo = identifyFieldPurpose(field);
      identifiedFields.push(fieldInfo);
    }
  });
  
  // Apply context analysis
  const analyzedFields = analyzeFormContext(identifiedFields);
  
  // Try to fill fields based on smart identification
  analyzedFields.forEach(fieldInfo => {
    if (!fieldInfo.field.value) { // Only fill empty fields
      let valueToFill = null;
      
      // Map identified purposes to profile data
      if (fieldInfo.purpose.includes('First Name') || fieldInfo.purpose.includes('👤 First Name')) {
        valueToFill = data.firstName;
      } else if (fieldInfo.purpose.includes('Last Name') || fieldInfo.purpose.includes('👤 Last Name')) {
        valueToFill = data.lastName;
      } else if (fieldInfo.purpose.includes('Full Name') || fieldInfo.purpose.includes('👤 Full Name')) {
        valueToFill = `${data.firstName} ${data.lastName}`;
      } else if (fieldInfo.purpose.includes('Email') || fieldInfo.purpose.includes('📧')) {
        valueToFill = data.email;
      } else if (fieldInfo.purpose.includes('Phone') || fieldInfo.purpose.includes('📱')) {
        valueToFill = data.phone;
      } else if (fieldInfo.purpose.includes('LinkedIn') || fieldInfo.purpose.includes('💼 LinkedIn')) {
        valueToFill = data.linkedin;
      } else if (fieldInfo.purpose.includes('Cover Letter') || fieldInfo.purpose.includes('Message') || fieldInfo.purpose.includes('📝')) {
        if (fieldInfo.field.tagName.toLowerCase() === 'textarea') {
          valueToFill = data.coverLetter;
        }
      }
      
      if (valueToFill) {
        fillField(fieldInfo.field, valueToFill);
        filledCount++;
      }
    }
  });
  
  // Fallback: Use traditional selector-based approach for fields we missed
  const traditionalMappings = {
    firstName: [
      'input[name="first_name"]', 
      'input[id*="firstName"]', 
      'input[name*="fname"]',
      'input[name*="given"]',
      'input[placeholder*="First" i]',
      'input[aria-label*="First" i]',
      'input[autocomplete="given-name"]'
    ],
    lastName: [
      'input[name="last_name"]', 
      'input[id*="lastName"]',
      'input[name*="lname"]', 
      'input[name*="family"]',
      'input[name*="surname"]',
      'input[placeholder*="Last" i]',
      'input[aria-label*="Last" i]',
      'input[autocomplete="family-name"]'
    ],
    email: [
      'input[type="email"]',
      'input[name*="email"]',
      'input[id*="email"]',
      'input[placeholder*="email" i]',
      'input[autocomplete="email"]'
    ],
    phone: [
      'input[type="tel"]',
      'input[name*="phone"]',
      'input[id*="phone"]',
      'input[name*="mobile"]',
      'input[name*="telephone"]',
      'input[placeholder*="phone" i]',
      'input[autocomplete="tel"]'
    ],
    linkedin: [
      'input[name*="linkedin"]',
      'input[id*="linkedin"]',
      'input[placeholder*="linkedin" i]',
      'input[name*="social"]',
      'input[name*="profile"]',
      'input[placeholder*="profile" i]'
    ],
    coverLetter: [
      'textarea[name*="cover"]',
      'textarea[id*="cover"]',
      'textarea[placeholder*="cover" i]',
      'textarea[name*="letter"]',
      'textarea[name*="message"]',
      'textarea[name*="why"]',
      'textarea[placeholder*="why" i]',
      'textarea[placeholder*="tell us" i]',
      'textarea[placeholder*="additional" i]',
      'textarea[name*="comment"]'
    ]
  };

  // Try traditional mapping for any fields we haven't filled yet
  for (const [key, selectors] of Object.entries(traditionalMappings)) {
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el && data[key] && !el.value) {
        fillField(el, data[key]);
        filledCount++;
        break;
      }
    }
  }
  
  // Send feedback to sidebar
  const sidebar = document.getElementById("ai-sidebar");
  if (sidebar && sidebar.contentWindow) {
    sidebar.contentWindow.postMessage({
      type: 'UPDATE_STATUS',
      message: filledCount > 0 ? `Filled ${filledCount} fields!` : 'No fields found to fill'
    }, '*');
  }
}

// Helper function to fill a field with visual feedback
function fillField(field, value) {
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
  
  // Visual feedback
  field.style.backgroundColor = "#dcfce7";
  field.style.border = "2px solid #10b981";
  setTimeout(() => {
    field.style.backgroundColor = "";
    field.style.border = "";
  }, 2000);
}

// Detect form fields on the page with smart identification
function detectFormFields() {
  const formFields = [];
  const inputs = document.querySelectorAll('input, textarea, select');
  
  inputs.forEach(field => {
    if (field.type !== 'hidden' && field.type !== 'submit' && field.type !== 'button') {
      const fieldInfo = identifyFieldPurpose(field);
      formFields.push(fieldInfo);
    }
  });
  
  // Apply smart field analysis for better identification
  const analyzedFields = analyzeFormContext(formFields);
  
  return analyzedFields.map(field => field.display);
}

// Analyze form context to improve field identification  
function analyzeFormContext(formFields) {
  // If we have multiple unidentified text inputs, try to guess based on position and common patterns
  const textInputs = formFields.filter(field => 
    field.purpose === '📝 Text Input' && 
    field.field.type === 'text'
  );
  
  // Common form patterns: first text input often name/email, second often last name/phone
  if (textInputs.length >= 2) {
    // Check if we have email field already identified
    const hasEmail = formFields.some(field => field.purpose === '📧 Email Address');
    
    if (!hasEmail) {
      // First text input might be name or email - check position
      const firstTextInput = textInputs[0];
      const secondTextInput = textInputs[1];
      
      // If first field comes before second, it's likely first name or email
      if (firstTextInput.field.getBoundingClientRect) {
        const firstRect = firstTextInput.field.getBoundingClientRect();
        const secondRect = secondTextInput.field.getBoundingClientRect();
        
        // Vertical form: first field above second
        if (firstRect.top < secondRect.top || firstRect.left < secondRect.left) {
          // Guess: first field is likely name, second might be last name or email
          firstTextInput.purpose = '👤 First Name (guessed)';
          firstTextInput.display = `${firstTextInput.field.tagName.toLowerCase()}[text] - 👤 First Name (guessed) (${firstTextInput.field.name || 'unnamed'})`;
          
          if (textInputs.length > 2) {
            secondTextInput.purpose = '👤 Last Name (guessed)';
            secondTextInput.display = `${secondTextInput.field.tagName.toLowerCase()}[text] - 👤 Last Name (guessed) (${secondTextInput.field.name || 'unnamed'})`;
            
            // Third might be email
            if (textInputs[2]) {
              textInputs[2].purpose = '📧 Email Address (guessed)';
              textInputs[2].display = `${textInputs[2].field.tagName.toLowerCase()}[text] - 📧 Email Address (guessed) (${textInputs[2].field.name || 'unnamed'})`;
            }
          } else {
            // Only 2 fields - second might be email
            secondTextInput.purpose = '📧 Email Address (guessed)';
            secondTextInput.display = `${secondTextInput.field.tagName.toLowerCase()}[text] - 📧 Email Address (guessed) (${secondTextInput.field.name || 'unnamed'})`;
          }
        }
      }
    }
  }
  
  return formFields;
}

// Smart field identification with enhanced context analysis
function identifyFieldPurpose(field) {
  const attributes = {
    name: field.name || '',
    id: field.id || '',
    placeholder: field.placeholder || '',
    type: field.type || 'text',
    className: field.className || '',
    ariaLabel: field.getAttribute('aria-label') || '',
    autocomplete: field.getAttribute('autocomplete') || ''
  };
  
  // Get associated label text - comprehensive search
  let labelText = '';
  let allLabelSources = [];
  
  // Method 1: Direct label association by 'for' attribute
  if (field.id) {
    const label = document.querySelector(`label[for="${field.id}"]`);
    if (label) {
      labelText = label.textContent.trim();
      allLabelSources.push(`direct-for: ${labelText}`);
    }
  }
  
  // Method 2: aria-describedby references
  if (field.getAttribute('aria-describedby')) {
    const describedbyIds = field.getAttribute('aria-describedby').split(' ');
    describedbyIds.forEach(id => {
      const element = document.getElementById(id.trim());
      if (element) {
        const text = element.textContent.trim();
        if (text) {
          allLabelSources.push(`aria-describedby: ${text}`);
          if (!labelText) labelText = text;
        }
      }
    });
  }
  
  // Method 3: aria-labelledby references  
  if (field.getAttribute('aria-labelledby')) {
    const labelledbyIds = field.getAttribute('aria-labelledby').split(' ');
    labelledbyIds.forEach(id => {
      const element = document.getElementById(id.trim());
      if (element) {
        const text = element.textContent.trim();
        if (text) {
          allLabelSources.push(`aria-labelledby: ${text}`);
          if (!labelText) labelText = text;
        }
      }
    });
  }
  
  // Method 4: Parent label (label wrapping input)
  if (!labelText) {
    const parentLabel = field.closest('label');
    if (parentLabel) {
      labelText = parentLabel.textContent.trim();
      allLabelSources.push(`parent-label: ${labelText}`);
    }
  }
  
  // Method 5: Previous sibling label
  if (!labelText) {
    let sibling = field.previousElementSibling;
    let attempts = 0;
    while (sibling && !labelText && attempts < 5) {
      if (sibling.tagName === 'LABEL') {
        labelText = sibling.textContent.trim();
        allLabelSources.push(`prev-sibling: ${labelText}`);
        break;
      }
      sibling = sibling.previousElementSibling;
      attempts++;
    }
  }
  
  // Method 6: Next sibling label (sometimes labels come after inputs)
  if (!labelText) {
    let sibling = field.nextElementSibling;
    let attempts = 0;
    while (sibling && !labelText && attempts < 3) {
      if (sibling.tagName === 'LABEL') {
        labelText = sibling.textContent.trim();
        allLabelSources.push(`next-sibling: ${labelText}`);
        break;
      }
      sibling = sibling.nextElementSibling;
      attempts++;
    }
  }
  
  // Method 7: Look for labels with similar IDs (e.g., first_name-label for first_name input)
  if (!labelText && field.id) {
    const possibleLabelIds = [
      `${field.id}-label`,
      `${field.id}_label`, 
      `label-${field.id}`,
      `label_${field.id}`,
      `${field.id}Label`
    ];
    
    for (const labelId of possibleLabelIds) {
      const label = document.getElementById(labelId);
      if (label) {
        labelText = label.textContent.trim();
        allLabelSources.push(`id-pattern: ${labelText}`);
        break;
      }
    }
  }
  
  // Method 8: Search parent container for any labels
  if (!labelText) {
    const parent = field.parentElement;
    if (parent) {
      const labelsInParent = parent.querySelectorAll('label');
      if (labelsInParent.length === 1) {
        // If there's only one label in the parent, it's probably for this field
        labelText = labelsInParent[0].textContent.trim();
        allLabelSources.push(`parent-container: ${labelText}`);
      }
    }
  }
  
  // Method 9: Look for nearby text nodes with meaningful content
  if (!labelText) {
    const parent = field.parentElement;
    if (parent) {
      // Get all text content from parent, but filter out long content
      const parentTextContent = parent.textContent.trim();
      if (parentTextContent.length < 100 && parentTextContent.length > 3) {
        labelText = parentTextContent;
        allLabelSources.push(`parent-text: ${labelText}`);
      } else {
        // Get text from immediate text nodes
        const textNodes = [];
        parent.childNodes.forEach(node => {
          if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
            const text = node.textContent.trim();
            if (text.length > 3 && text.length < 50) {
              textNodes.push(text);
            }
          }
        });
        if (textNodes.length > 0) {
          labelText = textNodes.join(' ');
          allLabelSources.push(`text-nodes: ${labelText}`);
        }
      }
    }
  }
  
  // Check parent elements for more context
  let parentText = '';
  let parent = field.parentElement;
  let depth = 0;
  while (parent && depth < 4) {
    // Look for specific context indicators
    const classList = parent.className || '';
    const parentId = parent.id || '';
    
    // Add class and ID context
    parentText += ' ' + classList + ' ' + parentId;
    
    // Look for form sections or fieldsets
    if (parent.tagName === 'FIELDSET' || parent.tagName === 'SECTION') {
      const legend = parent.querySelector('legend');
      const heading = parent.querySelector('h1, h2, h3, h4, h5, h6');
      if (legend) parentText += ' ' + legend.textContent;
      if (heading) parentText += ' ' + heading.textContent;
    }
    
    parent = parent.parentElement;
    depth++;
  }
  
  // Combine all text sources for analysis - include all label sources found
  const allLabelText = allLabelSources.join(' ');
  const allText = `${attributes.name} ${attributes.id} ${attributes.placeholder} ${attributes.ariaLabel} ${labelText} ${allLabelText} ${parentText} ${attributes.className}`.toLowerCase();
  
  // Smart identification rules
  const purpose = identifyPurposeFromText(allText, attributes, field);
  
  // Format the result
  const fieldType = `${field.tagName.toLowerCase()}[${attributes.type}]`;
  const fieldName = attributes.name || attributes.id || 'unnamed';
  
  return {
    display: `${fieldType} - ${purpose} (${fieldName})`,
    purpose: purpose,
    field: field,
    confidence: calculateConfidence(allText, purpose),
    labelSources: allLabelSources, // For debugging
    detectedText: allText.substring(0, 200) + '...' // For debugging
  };
}

function identifyPurposeFromText(text, attributes, field) {
  // Strong type-based detection first
  if (attributes.type === 'email') return '📧 Email Address';
  if (attributes.type === 'tel') return '📱 Phone Number';
  if (attributes.type === 'password') return '🔒 Password';
  if (attributes.type === 'date') return '📅 Date';
  if (attributes.type === 'file') return '📄 File Upload';
  if (attributes.type === 'search') return '🔍 Search Field';
  
  // Email detection (more patterns)
  if (/email|e-mail|correo|mail|@/.test(text)) {
    return '📧 Email Address';
  }
  
  // Phone detection (more patterns)  
  if (/phone|telephone|mobile|cell|tel\b|number.*phone|contact.*number/.test(text)) {
    return '📱 Phone Number';
  }
  
  // Name detection (enhanced patterns)
  if (/\b(first|given|christian|nombre|prénom)\b.*\b(name|nom)\b|\bfname\b|\bgiven[-_]name\b/.test(text)) {
    return '👤 First Name';
  }
  if (/\b(last|family|sur|apellido)\b.*\b(name|nom)\b|\blname\b|\bfamily[-_]name\b|\bsurname\b/.test(text)) {
    return '👤 Last Name';
  }
  if (/\b(full|complete|your)\b.*\bname\b|\bname\b(?!.*\b(first|last|company|user)\b)/.test(text) && 
      attributes.type === 'text') {
    return '👤 Full Name';
  }
  
  // Company/Organization (more patterns)
  if (/company|organization|employer|workplace|firm|business|corp|ltd|inc|firma|empresa|société/.test(text)) {
    return '🏢 Company Name';
  }
  
  // Position/Title (enhanced)
  if (/position|title|role|job.*title|occupation|profession|cargo|puesto|fonction/.test(text)) {
    return '💼 Job Title';
  }
  
  // LinkedIn/Social profiles
  if (/linkedin|social.*profile|professional.*profile|profile.*url/.test(text)) {
    return '💼 LinkedIn Profile';
  }
  
  // Website/Portfolio
  if (/website|portfolio|url|site|blog|homepage/.test(text)) {
    return '🌐 Website/Portfolio';
  }
  
  // Cover Letter/Message (enhanced patterns)
  if (field && field.tagName.toLowerCase() === 'textarea') {
    if (/cover.*letter|motivation.*letter|message|why.*interested|tell.*us|additional.*info|comments|note|description/.test(text)) {
      return '📝 Cover Letter/Message';
    }
    return '📝 Message/Comments';
  }
  
  // Resume/CV
  if (/resume|cv|curriculum|upload.*resume|attach.*cv/.test(text) && attributes.type === 'file') {
    return '📄 Resume/CV Upload';
  }
  
  // Address fields (more specific)
  if (/street.*address|address.*line|home.*address|mailing.*address|dirección/.test(text)) {
    return '🏠 Street Address';
  }
  if (/\bcity\b|ciudad|ville/.test(text) && !/state|province/.test(text)) {
    return '🏙️ City';
  }
  if (/state|province|región|état/.test(text)) {
    return '🗺️ State/Province';
  }
  if (/zip|postal|post.*code|código.*postal/.test(text)) {
    return '📮 ZIP/Postal Code';
  }
  if (/country|nationality|país|pays/.test(text)) {
    return '🌍 Country';
  }
  
  // Experience/Education
  if (/experience|years.*experience|education|degree|university|school|qualification/.test(text)) {
    return '🎓 Experience/Education';
  }
  
  // Salary/Compensation
  if (/salary|compensation|pay|wage|expected.*salary|sueldo|salaire/.test(text)) {
    return '💰 Salary Expectation';
  }
  
  // Date fields (more patterns)
  if (/date|when|availability|start.*date|birth.*date|fecha/.test(text)) {
    return '📅 Date';
  }
  
  // Checkboxes - be more specific
  if (attributes.type === 'checkbox') {
    if (/terms|agree|consent|privacy|policy|legal|gdpr/.test(text)) {
      return '☑️ Agreement/Consent';
    }
    if (/newsletter|updates|marketing|notification|email.*preference/.test(text)) {
      return '📬 Newsletter/Updates';
    }
    if (/remember|save|keep.*logged/.test(text)) {
      return '☑️ Remember Me';
    }
    return '☑️ Checkbox Option';
  }
  
  // Select dropdowns - more specific
  if (attributes.type === 'select-one' || field.tagName.toLowerCase() === 'select') {
    if (/country|nationality/.test(text)) {
      return '🌍 Country Selection';
    }
    if (/position|role|department|job.*type/.test(text)) {
      return '💼 Position Selection';
    }
    if (/gender|sex/.test(text)) {
      return '👥 Gender';
    }
    if (/title|mr\b|mrs\b|ms\b|dr\b/.test(text)) {
      return '👤 Title/Prefix';
    }
    return '📋 Dropdown Selection';
  }
  
  // Username/Login
  if (/username|user.*name|login|account.*name/.test(text)) {
    return '👤 Username';
  }
  
  // Age/Birth
  if (/age|birth|born|birthday/.test(text)) {
    return '🎂 Age/Birth Info';
  }
  
  // Generic fallbacks with better context
  if (attributes.type === 'text') {
    // Check field position and common patterns
    if (/comment|note|remark|additional/.test(text)) {
      return '📝 Additional Comments';
    }
    return '📝 Text Input';
  }
  
  if (field && field.tagName.toLowerCase() === 'textarea') {
    return '📄 Text Area';
  }
  
  // Final fallback
  return `❓ ${attributes.type.charAt(0).toUpperCase() + attributes.type.slice(1)} Field`;
}

// Calculate confidence score for field identification
function calculateConfidence(text, purpose) {
  // Higher confidence for specific type matches
  if (purpose.includes('Email') && /email|@/.test(text)) return 0.9;
  if (purpose.includes('Phone') && /(phone|tel|mobile)/.test(text)) return 0.9;
  if (purpose.includes('First Name') && /first.*name/.test(text)) return 0.9;
  if (purpose.includes('Last Name') && /last.*name/.test(text)) return 0.9;
  
  // Medium confidence for partial matches
  if (purpose.includes('Name') && /name/.test(text)) return 0.7;
  if (purpose.includes('Company') && /company/.test(text)) return 0.7;
  
  // Lower confidence for generic matches
  if (purpose.includes('Text Input')) return 0.3;
  if (purpose.includes('Checkbox')) return 0.4;
  
  return 0.5; // Default confidence
}

// Get detailed debug information about field detection
function getFieldDebugInfo() {
  const allFields = document.querySelectorAll('input, textarea, select');
  const debugInfo = [];
  
  allFields.forEach((field, index) => {
    if (field.type !== 'hidden' && field.type !== 'submit' && field.type !== 'button') {
      const attributes = {
        name: field.name || '',
        id: field.id || '',
        placeholder: field.placeholder || '',
        type: field.type || 'text',
        className: field.className || '',
        ariaLabel: field.getAttribute('aria-label') || '',
        autocomplete: field.getAttribute('autocomplete') || ''
      };
      
      // Get label text using the same methods as identification
      let labelText = '';
      if (field.id) {
        const label = document.querySelector(`label[for="${field.id}"]`);
        if (label) labelText = label.textContent.trim();
      }
      if (!labelText) {
        const parentLabel = field.closest('label');
        if (parentLabel) labelText = parentLabel.textContent.trim();
      }
      
      const allText = `${attributes.name} ${attributes.id} ${attributes.placeholder} ${attributes.ariaLabel} ${labelText} ${attributes.className}`.toLowerCase();
      const fieldInfo = identifyFieldPurpose(field);
      
      debugInfo.push({
        index: index + 1,
        tag: field.tagName.toLowerCase(),
        type: attributes.type,
        name: attributes.name || 'unnamed',
        id: attributes.id || 'no-id',
        placeholder: attributes.placeholder || 'none',
        labelText: labelText || 'none',
        className: attributes.className || 'none',
        allText: allText.substring(0, 150) + '...',
        identifiedAs: fieldInfo.purpose,
        confidence: fieldInfo.confidence,
        labelSources: fieldInfo.labelSources || [],
        ariaLabel: attributes.ariaLabel || 'none',
        ariaDescribedby: field.getAttribute('aria-describedby') || 'none',
        ariaLabelledby: field.getAttribute('aria-labelledby') || 'none'
      });
    }
  });
  
  return debugInfo;
}

// Listen for messages from sidebar and extension
window.addEventListener("message", (event) => {
  if (event.data.type === "AUTOFILL") {
    autofillForm(event.data.payload);
  } else if (event.data.type === "CLOSE_SIDEBAR") {
    removeSidebar();
  } else if (event.data.type === "DETECT_FIELDS") {
    const fields = detectFormFields();
    const sidebar = document.getElementById("ai-sidebar");
    if (sidebar && sidebar.contentWindow) {
      sidebar.contentWindow.postMessage({
        type: 'FIELDS_DETECTED',
        payload: fields
      }, '*');
    }
  } else if (event.data.type === "DEBUG_FIELDS") {
    const debugInfo = getFieldDebugInfo();
    const sidebar = document.getElementById("ai-sidebar");
    if (sidebar && sidebar.contentWindow) {
      sidebar.contentWindow.postMessage({
        type: 'DEBUG_INFO',
        payload: debugInfo
      }, '*');
    }
  }
});

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "toggle_sidebar") {
    toggleSidebar();
    sendResponse({success: true});
  }
});

// Auto-inject sidebar on job sites, or when extension icon is clicked
const hostname = window.location.hostname;
const isJobSite = [
  'greenhouse.io', 'indeed.com', 'linkedin.com', 'workday.com', 
  'lever.co', 'bamboohr.com', 'smartrecruiters.com', 'jobvite.com',
  'icims.com', 'taleo.net'
].some(site => hostname.includes(site));

if (isJobSite) {
  // Auto-inject on job sites
injectSidebar();
}
