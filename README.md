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

## Local Development

```bash
npm install
npm run dev
```

## Deploying to GitHub Pages

This repository includes `.github/workflows/deploy.yml` and uses relative Vite paths (`base: './'`) with hash routing (`#/portal`), so it runs seamlessly on GitHub Pages with zero 404s.

1. Push your `main` branch to GitHub (`git push -u origin main`).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Your live demo will publish automatically at `https://eliosha.github.io/maalum-investments/`.
