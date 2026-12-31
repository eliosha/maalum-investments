# Maalum Investments — Interactive Digital Platform Demo

Interactive presentation demo for **Maalum Investments** and **Club Maalum — Members & Youth**, featuring:

- **Discreet Public Website:** Organization philosophy, Club Maalum & Youth pillars, governance principles, gatherings calendar with RSVP, and a live online Loan / Membership Inquiry form.
- **Unified Executive Portal (`#/portal`):**
  - **Overview & AGM Summary:** Pooled capital KPIs, conservative asset allocation mix, live audit trail, and a One-Click Printable AGM & Audit Pack.
  - **Members & Youth Directory:** Searchable member register with contributions, yields, and linked next-of-kin / youth contacts.
  - **Loans & Website Inquiries:** Live queue connected to the public inquiry form, active loan book, live interest calculator, and repayment logger.
  - **Automated Monthly Email Statements:** Live preview of plain-language monthly member emails and printable A4 PDF statements.
  - **Private Meeting & Governance Archive:** Searchable internal library for AGM audits, Member & Youth talks, and club rules.
  - **Admin Role Appointment & Access Control:** Appoint any member to a leadership role, customize granular module permissions, and preview the portal as that officer live.
- **Senior-Friendly Accessibility:** High-contrast Heritage Navy & Warm Gold typography plus a built-in **Large Text** toggle.

## Opening Directly in Your Browser (No Server Needed)

`index.html` is a single, self-contained HTML file — simply **double-click `index.html`** in Finder to open the full interactive website and Executive Portal directly in your browser.

## Local Development (Source Editing)

```bash
npm install
npm run dev      # Live dev server at /dev.html
npm run build    # Rebuilds the standalone single-file index.html
```

## Deploying to GitHub Pages

Because `index.html` at the repository root is already self-contained, GitHub Pages works immediately under **both** deployment modes:

- **Branch deploy (default):** Settings → Pages → Source: **Deploy from a branch** (`main` / `/ (root)`).
- **GitHub Actions deploy:** Settings → Pages → Source: **GitHub Actions** (uses `.github/workflows/deploy.yml`).

Once pushed to `main`, the live site publishes at `https://eliosha.github.io/maalum-investments/`.
