# Banyan & Bean: how to edit this site
Plain HTML, CSS and JS only. No build step. Open index.html in a browser.

| To change...                     | Edit...                                                        |
|----------------------------------|----------------------------------------------------------------|
| Colours and fonts (whole site)   | `:root{ ... }` block at the bottom of styles.css               |
| Quiz questions, answers, results | `QUIZ` block at the top of quiz.js                             |
| Menu items and prices            | Copy any `<article class="card menu-card">` in menu.html       |
| Scrolling ticker on the homepage | `<div class="marquee-track">` in index.html (one <span> each)  |
| Hours, address, phone            | Footer and contact.html (search for "Road No. 36")             |
| Events                           | The `rsvp-btn` cards in gallery.html                           |

When adding a new menu item, give its Add button a unique `data-id`; the quiz can recommend it by using the same id.
