# Urva Patel — Portfolio Website

A clean, responsive, beginner-friendly portfolio website built with plain **HTML, CSS, and JavaScript**—no frameworks or build tools required.

## Files Included

- `index.html` — Sections A–G (Hero, About & Stats, Technical Skills Matrix, Featured Projects, Learning Roadmap & Certifications, Hackathons & Achievements, Contact Form & Footer) plus Resume & Demo modals.
- `styles.css` — High-contrast dark glass aesthetic layered over the 94-frame scroll animation, floating pill navbar, and custom orb cursor.
- `script.js` — 94-frame scroll-based background animation, live terminal + neural network widget, modal controls, contact form validation, and scroll-synced navbar.
- `frames/` — 94 Full HD JPEG frames used for the scroll-based background animation.
- `README.md` — Instructions to preview, customize, and publish your site.

---

## How to Customize Your Content

Open `index.html` in any code editor (like VS Code) or Notepad and follow the `<!-- UPDATE: ... -->` comments:

1. **Hero & Resume**: Replace the Resume modal or link your own `resume.pdf` file in `#resume-modal-backdrop`.
2. **About & Quick Stats**: Update your bio, schools, or numbers in **Section B (`#about`)**.
3. **Projects**: Replace the placeholder GitHub repo URLs (`https://github.com/urvpatel42-stack`) in **Section D (`#projects`)** with your specific repository links.
4. **Social Profiles**: Paste your real LinkedIn, Kaggle, and LeetCode URLs in **Section G (`#contact`)**.

---

## How to Preview on Your Computer

You can preview the website in seconds—no special software needed:

### Option 1: Open directly in your browser
1. Open the `urva-patel-portfolio` folder.
2. Double-click `index.html` to open it in Chrome, Edge, or Firefox.
3. Whenever you save an edit in `index.html` or `styles.css`, refresh the browser tab to see your changes.

### Option 2: Use a local preview server (optional)
If you use VS Code, install the **Live Server** extension, right-click `index.html`, and click **Open with Live Server** for automatic refresh on save.

Or, if Python is installed on your computer, open PowerShell in this folder and run:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

---

## How to Publish Online (Without Needing GitHub)

Because this is a static website (`index.html`, `styles.css`, `script.js`), you can publish it for free by dragging and dropping the folder—no GitHub account required:

### Option 1: Netlify Drop (Fastest)
1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. Create a free account (you can sign in with email).
3. Drag and drop your entire `urva-patel-portfolio` folder onto the page.
4. Netlify immediately gives you a live `https://...netlify.app` URL you can share on resumes and emails.
5. To update the site later, edit your files locally and drag the updated folder into **Deploys** in your Netlify dashboard.

### Option 2: Cloudflare Pages (Direct Upload)
1. Create a free account at [https://dash.cloudflare.com](https://dash.cloudflare.com).
2. Go to **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Give your project a name (for example, `urva-patel`) and upload the `urva-patel-portfolio` folder.
4. Click **Deploy site** to get a live `https://...pages.dev` URL.

### Option 3: Tiiny.host
1. Compress the `urva-patel-portfolio` folder into a `.zip` file (right-click the folder → **Compress to ZIP file** on Windows).
2. Go to [https://tiiny.host](https://tiiny.host), upload the `.zip` file, choose a subdomain name, and publish.
