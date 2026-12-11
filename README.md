# SDRMS — Responsive React JS + Bootstrap 5

A responsive School Document Request Management System landing page based on the supplied SDRMS visual reference.

## Included
- Responsive desktop, laptop, tablet, and mobile layouts
- Header navigation: Home, About, Documents, FAQs, Contact
- Lucide React icons throughout the interface
- Mobile hamburger navigation
- Smooth anchor scrolling and hover/entrance animations
- Search / Track Documents frontend demo
- About, document list, FAQ accordion, and contact sections
- Reduced-motion accessibility support

## Step-by-step setup
1. Install Node.js 18 or later from https://nodejs.org/.
2. Extract the ZIP and open the project folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the local URL shown by Vite (usually `http://localhost:5173`).
7. Test the responsive layout with Chrome DevTools → Device Toolbar (`F12`, then `Ctrl+Shift+M`).

## Production build
Run `npm run build`. The deployable output is generated in `dist/`.

## Important
The Search / Track form currently validates input and displays a demo message. Connect the submit handler in `src/App.jsx` to your backend API to retrieve real request status. Login is a navigation placeholder until an authentication page/backend is added.


## Full-bleed layout update
The landing page now spans the full browser width with no outer page padding, border, or rounded-card margin. On desktop, the hero fills the remaining viewport height below the header. The sections below begin directly after the hero without the previous top gap. Tablet and mobile layouts also remove outer gutters while retaining responsive navigation and content sizing.
