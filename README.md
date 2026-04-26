# portfolio

Diego Julius Rios Highers — Graphic Design Portfolio

A static portfolio site that uses **[Are.na](https://www.are.na)** as its
content management system. Images and other media are stored in Are.na channels
and fetched via the Are.na public API at runtime — no local media storage
required.

---

## Project structure

```
portfolio/
├── index.html          # Page shell (header, main, footer)
├── config.js           # Are.na channel slugs and site settings ← edit this
├── js/
│   ├── arena.js        # Are.na API client (fetch helpers)
│   └── main.js         # Bootstraps the page, renders blocks
├── css/
│   └── style.css       # Base styles with CSS custom properties
└── .gitignore
```

---

## Quick start

1. **Create Are.na channels** for each section of your portfolio (e.g. *Work*,
   *About*).  Make the channels public if you do not want to manage an access
   token.

2. **Edit `config.js`** — fill in your Are.na username slug, your name/title,
   and the channel slugs you want to display:

   ```js
   const CONFIG = {
     ownerName:  'Diego Julius Rios Highers',
     ownerTitle: 'Graphic Designer',
     ownerArenaSlug: 'diego-rios',   // your Are.na username
     arenaAccessToken: '',           // leave empty for public channels
     channels: [
       { slug: 'my-work-channel', label: 'Work', layout: 'grid' },
       { slug: 'my-about-channel', label: 'About', layout: 'list' },
     ],
   };
   ```

3. **Open `index.html`** in a browser (or serve with any static file server,
   e.g. `npx serve .`) to see your portfolio populated with Are.na content.

---

## Are.na API reference

| What                          | Endpoint                                               |
|-------------------------------|--------------------------------------------------------|
| Channel metadata              | `GET /v2/channels/:slug`                               |
| Channel contents (paginated)  | `GET /v2/channels/:slug/contents?page=1&per=100`       |
| Single block                  | `GET /v2/blocks/:id`                                   |
| User profile                  | `GET /v2/users/:slug`                                  |
| User channels                 | `GET /v2/users/:slug/channels`                         |

Full documentation: <https://dev.are.na/docs>

### Private channels

If any of your channels are private, generate a personal access token in your
Are.na account settings and set it as `arenaAccessToken` in `config.js`.
**Do not commit a real token** — use an environment variable or a CI/CD secret
and inject the value at build/deploy time.

---

## Customising

- **Layout / colours** — edit the CSS custom properties at the top of
  `css/style.css`.
- **Block rendering** — each Are.na block class (`Image`, `Link`, `Text`,
  `Attachment`, `Channel`) has its own renderer in `js/main.js`.  Update those
  functions to change how individual pieces of content are presented.
- **Adding sections** — add more entries to the `channels` array in
  `config.js`.

---

## Supported block types

| Are.na class  | Rendered as                        |
|---------------|------------------------------------|
| `Image`       | `<figure>` with `<img>`            |
| `Link`        | Linked thumbnail + title           |
| `Text`        | Styled text / HTML content         |
| `Attachment`  | Download link                      |
| `Channel`     | Link to the nested Are.na channel  |
