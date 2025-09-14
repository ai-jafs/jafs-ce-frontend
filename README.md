# 🤖 AI Job Assistant Chrome Extension

A powerful Chrome extension that injects a beautiful sidebar to autofill job applications across **any website** with your profile data.

## ✨ Features

- 🌐 **Works on ALL websites** - No longer limited to specific job sites
- 🎯 **Smart Auto-injection** - Automatically appears on popular job sites
- 🔄 **Toggle Sidebar** - Click extension icon or close button to show/hide
- 📝 **Enhanced Auto-fill** - Supports more field types and provides visual feedback
- 🧠 **Smart Field Detection** - AI-powered identification of what each field is for
- 🔍 **Form Analysis** - Discover and understand form fields on any page
- 🎨 **Beautiful Modern UI** - Gradient design with smooth animations
- ⚡ **Fast & Responsive** - Smooth transitions and instant feedback

## 🚀 Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" and select this folder
4. The extension icon will appear in your Chrome toolbar

## 🎮 How to Use

### Automatic Mode (Job Sites)
- Visit any popular job site (Greenhouse, Indeed, LinkedIn, etc.)
- Sidebar automatically appears on the right
- Click "Auto-fill Application" to fill forms instantly

### Manual Mode (Any Website)  
- Click the extension icon in Chrome toolbar on any page
- Sidebar will slide in from the right
- Use "Detect Form Fields" to see intelligent field analysis
- Results show: `input[text] - 👤 First Name (firstName)`
- Click "Auto-fill Application" to fill detected fields

### Toggle Controls
- **Extension Icon**: Click to show/hide sidebar on any page
- **Close Button (✕)**: Close sidebar from within
- **Auto-detection**: Automatically shows on known job sites

## 🎨 New Design Features

- **Gradient Header**: Beautiful purple gradient with modern styling
- **Status Indicator**: Animated dot showing extension status
- **Visual Feedback**: Form fields highlight green when filled
- **Button States**: Loading and success states for better UX
- **Responsive Design**: Works on different screen sizes
- **Smooth Animations**: Slide-in/out transitions

## 🧠 Smart Field Detection

The extension now intelligently identifies field purposes:

**Before:** `input[text] - unnamed`  
**After:** `input[text] - 👤 First Name (firstName)`

### 🎯 Detects & Fills:
- 👤 Names (First, Last, Full)
- 📧 Email addresses  
- 📱 Phone numbers
- 🏢 Company & job titles
- 💼 LinkedIn & social profiles
- 📝 Cover letters & messages
- 🏠 Address fields (Street, City, State, ZIP, Country)
- 🎓 Education & experience levels
- 💰 Salary expectations
- ☑️ Agreements & consent checkboxes
- 📋 Dropdown selections
- 🌍 Multi-language support (EN, ES, FR)

## 🌟 Supported Sites

**Auto-injection enabled on:**
- 🟢 Greenhouse, Indeed, LinkedIn
- 🟢 Workday, Lever, BambooHR  
- 🟢 SmartRecruiters, Jobvite, iCIMS
- 🟢 Taleo and more...

**Manual activation works on:**
- 🌐 **Any website with forms**

## ⚙️ Customization

Edit your profile in `sidebar.js`:

```javascript
const profile = {
  firstName: "Your Name",
  lastName: "Your Last Name", 
  email: "you@example.com",
  phone: "123-456-7890",
  linkedin: "https://linkedin.com/in/yourprofile",
  coverLetter: "Your personalized message..."
};
```

## 🗂️ File Structure

```
├── manifest.json     # Extension config (now supports all URLs)
├── background.js     # Handles icon clicks and toggles
├── content.js        # Enhanced sidebar injection & autofill
├── sidebar.html      # Modern UI structure  
├── sidebar.js        # Profile data & functionality
├── sidebar.css       # Beautiful gradient styling
└── README.md         # This file
```

## 🚀 What's New

### v0.3.5 Updates (Latest) 🔥
- 🧠 **Enhanced Smart Detection** - Multi-method field identification system
- 🎯 **Advanced Context Analysis** - 4 different label detection methods
- 🤖 **Position-based Guessing** - Intelligent field purpose guessing by position
- 🔄 **Dual-layer Auto-fill** - Smart identification + traditional fallback
- 🔧 **Debug Mode** - See exactly how the extension identifies each field
- 📊 **Confidence Scoring** - Each field gets a confidence rating
- ✨ **Better Visual Feedback** - Enhanced field highlighting with borders

### v0.2 Updates  
- ✅ **All URLs Support** - Works on any website
- ✅ **Toggle Functionality** - Show/hide with extension icon
- ✅ **Modern Design** - Gradient UI with animations
- ✅ **Visual Feedback** - Green highlighting on filled fields

## 🛠️ Development

To extend functionality:

1. **Add more sites**: Update the `isJobSite` array in `content.js`
2. **Add form fields**: Extend the `mappings` object in `autofillForm()`
3. **Customize styling**: Modify `sidebar.css` gradients and animations
4. **Add AI features**: Integrate APIs in `sidebar.js`

## 📋 Permissions

- `activeTab` - Access current tab for form filling
- `scripting` - Inject content scripts dynamically  

## 🎯 Usage Tips

- **For Job Hunting**: Visit any career page and auto-fill applications
- **For General Forms**: Use on contact forms, signup pages, etc.
- **Field Detection**: Use "Detect Fields" to see what's fillable
- **Quick Toggle**: Click extension icon anytime to show/hide

---

**Ready to supercharge your job applications?** 🚀
Install the extension and start auto-filling forms across the web!