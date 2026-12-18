# Beyond the Plan — Vu Linh Ngan

Static portfolio website. No build or installation required.

## Preview

Open `index.html` in a browser after extracting the ZIP. For local testing, run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Publish on GitHub Pages

1. Create a repository named `beyond-the-plan` (public, if using GitHub Free and standard Pages).
2. Open the repository and upload the **contents** of this folder, including `index.html`, `style.css`, `script.js`, `.nojekyll` and `assets/`. Do not upload the ZIP alone or nest the folder inside the repository.
3. Commit the files to the default branch (usually `main`).
4. In repository Settings → Pages, choose Deploy from a branch, select `main` and `/(root)`, and save.
5. Once the deployment is complete, open the Pages URL shown in Settings → Pages and test all project links on desktop and mobile.

## Upload evidence without redesigning the site

1. Select 1–3 genuine figures per project. Use readable exports (PNG/JPG) and descriptive lowercase filenames. Upload figures into `assets/images/`. Upload reviewed, redacted reports into `assets/reports/` if appropriate.
2. Edit `assets/config.js`: add image paths and captions to the corresponding project entry, and the PDF path if applicable. An example is provided for the coffee project.
3. Commit. The project page will automatically show configured evidence. The SCSC forecast and valuation figures are already included in the HTML.
4. Check file paths, capitalization and extensions on the published site.

## Final checks before publishing/submitting

- Add your approved email, LinkedIn URL and CV path to `assets/config.js`.
- Confirm your GPA, qualifications and exact role titles. The website currently says “CFA Level I studies”, not passed.
- Verify project figures, grades and award names against your records.
- Upload real evidence for the other seven projects. Suggested evidence: IntelliAuto Solver sensitivity/feasibility output; US hedging comparison; KIDO forecast and valuation; VN30 performance comparison; PNJ capital budgeting; coffee forecasts/validation; Volkswagen governance assessment.
- Remove student IDs, confidential internship records, peer names and any third-party personal information from public reports. Obtain any necessary permission to publish group work. Never publish confidential employer records.
- Check the website with the latest written reflection: eight projects across seven course areas.

Public Pages sites are public-facing. Use only the information you are comfortable sharing.

## Profile photograph and experience evidence

Use the same `assets/images/` and `assets/reports/` folders for portrait, club and career evidence.

- Set `profile.src` in `assets/config.js` to the uploaded portrait path (for example, `assets/images/profile.jpg`).
- Edit the `experience.club` and `experience.internship` entries to add images with factual captions or PDFs with descriptive link labels.
- Use the `awards` entries for certificates and award photographs.
- Upload individual image and PDF files, not a Word document containing them. Review group-work permissions, anonymise third-party personal details and keep employer records confidential.
