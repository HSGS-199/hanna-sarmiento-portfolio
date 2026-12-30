HANNA SOPHIA SARMIENTO - DATA SCIENCE & INTELLIGENCE PORTFOLIO
VERSION 36 - VIEWPORT-TRIGGERED RESEARCH CAROUSEL

OPEN LOCALLY
1. Extract this ZIP file.
2. Open the hanna-portfolio-v37 folder in Visual Studio Code.
3. Open index.html.
4. Right-click inside the editor and choose "Open with Live Server".
   The Live Server extension by Ritwick Dey is required.

PROJECT FILES
- index.html: page structure and portfolio content
- style.css: layout, visual design, responsive behavior, and themes
- script.js: day/night toggle, top-navigation highlighting, animations, certificate viewer, and in-page presentation viewer
- assets/images: photographs, certificates, research visuals, and previews
- assets/documents: presentation and credential PDFs

VERSION 33 UPDATES

- Removed the floating right-side quick-navigation rail, including numbered section links and its up-arrow.
- Changed the homepage call to action from "Explore my work" to "Explore my background".
- Updated both the circular arrow and text link to navigate to the About section (#about).
- Kept the fixed top navigation, active-section highlighting, scroll progress indicator, and footer Back to top link.
- Removed the unused quick-rail JavaScript and desktop/mobile CSS so no floating navigation remains at any viewport size.
- Increased the Technology and Analytics skill label and tag sizes.
- Added Power Query under Technology.
- Added Data Pipeline and Storytelling under Analytics.
- Increased the Key Contributions heading and bullet text sizes in the Experience overview card, including dark-mode styling.
- Simplified the PredScan featured project header by placing "AAIML 2026" and "Tokyo, Japan" beside the project title.
- Removed the separate Accepted Paper information box from the PredScan featured card while keeping the full research information in the project details viewer.
- Redesigned Contact actions as two prominent, responsive cards for LinkedIn and email.
- Made sarmientohanna91@gmail.com more visible and kept it clickable through a mailto link.
- Rebuilt the moving interests ticker with two matching content groups so its horizontal animation loops continuously without a blank gap.

VERSION 32 FEATURES RETAINED
- Primary navigation: Home, About, Projects, Research, Certifications, Contact.
- Certifications navigation link to the Skills & Credentials section.
- Standardized anchor landing offsets for the main navigation links.
- Reduced excess top spacing in About, Projects, Experience, International Experience, Certifications, and Contact.
- Clickable email address in the Contact section.
- Preserved the homepage hero copy, portfolio sections, theme toggle, certificate viewers, presentation viewer, animations, and supplied assets.

- Shortened the ICITE 2025 conference description to end at "Philippine presidential speeches".
- Increased the Experience Project Overview paragraph to match the Key Contributions bullet size in both themes.
- Top-aligned Technology and Analytics labels with the first row of their respective skill tags.
- Removed the first About paragraph beginning "My experience spans..." while retaining the following paragraph.
- Slightly increased the education label, degree title, and college line sizes.


VERSION 35 UPDATE

- Changed the contact email card from a generic mailto link to a direct Gmail compose link.
- Clicking the email card opens Gmail in a new tab with sarmientohanna91@gmail.com prefilled as the recipient.
- Added an accessible label and safe new-tab link attributes.


VERSION 35 UPDATE
- The email contact card now copies sarmientohanna91@gmail.com to the clipboard instead of opening Gmail or a system mail handler.
- The card briefly displays “EMAIL COPIED!” with a visual confirmation and accessible status text.
- Added a fallback copy method for browsers where the Clipboard API is unavailable.


VERSION 36 UPDATE
- The ICITE 2025 research-photo carousel now starts automatically when at least 12% of the viewer enters the viewport.
- The carousel advances every 4 seconds with the existing smooth crossfade.
- Autoplay pauses while the viewer is outside the viewport and resumes when it returns.
- Existing photo order, dots, captions, hover pause, keyboard-focus pause, and reduced-motion handling are preserved.
