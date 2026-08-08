# MediCart - Online Medicine Store

A fully responsive, modern e-commerce website for selling medicines and healthcare products. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, ready to upload straight to GitHub.

![Tech](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JS](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

---

## Features

- **Responsive design** — mobile-first layout that adapts to phones, tablets and desktops (hamburger menu on mobile).
- **Product catalog** — 20 products across 5 categories with prices, ratings and Rx badges.
- **Search** - live search across product names and volumes.
- **Category filtering** - filter products by category with live counts.
- **Shopping cart** - add/remove items, change quantity, subtotal/delivery/total calculations, free delivery over $25.
- **Cart drawer + toast notifications** for a smooth UX.
- **Animated hero counters**, sticky navbar with scroll shadow, hover effects throughout.
- **Newsletter & contact forms** with validation and success feedback.
- **Color palette** built around a health/trust scheme (teal green, deep navy, warm accent orange).

## Color Palette

| Role          | Hex       |
|---------------|-----------|
| Primary teal  | `#0B9F80` |
| Primary dark  | `#087963` |
| Primary soft  | `#E0F4EF` |
| Secondary navy| `#0F2B46` |
| Accent orange | `#FF7A45` |
| Background    | `#F4F8F7` |
| Text          | `#1B2A3A` |

## File Structure

```
├── index.html          # Main page (header, hero, products, cart, footer)
├── assets/
│   ├── css/
│   │   └── styles.css  # Responsive styling + design system
│   └── js/
│       └── script.js   # Product data, cart, search, filters, UI logic
└── README.md
```

## Getting Started

1. **Clone or download** this repository.
2. **Open `index.html`** in any modern browser.
3. No build step, no `npm install` — it just works.

### Deploy to GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose `Deploy from a branch` and select `main` / root.
4. Your site is live at `https://<username>.github.io/<repo-name>/`.

## Customizing the Store

Edit the `PRODUCTS` array at the top of `assets/js/script.js`:

```js
{ id: 1, name: "Vitamin C 1000mg", vol: "60 Tablets", price: 12.99, oldPrice: 16.99, emoji: "\u{1F33F}", category: "vitamins", rx: false, rating: 4.8 },
```

- `name` - product title
- `price` / `oldPrice` - current and (optional) original price
- `emoji` — visual placeholder for the product image
- `category` — must match one of: `vitamins`, `pain`, `firstaid`, `personal`, `baby`
- `rx` — `true` to show a prescription badge
- `rating` — star rating (1–5)

Change theme colors in the `:root` block at the top of `assets/css/styles.css`.

## License

This project is for educational purposes only and uses placeholder data. **It is not a real pharmacy and should not replace professional medical advice.** Free to use for learning and personal projects.

---

Made with care for health. Happy coding!