# Ahmed Gibran — Personal Journal

A static, dependency-free journal site: HTML, CSS and vanilla JavaScript only.

| File | Purpose |
|---|---|
| `index.html` | Page structure and the editor's markup |
| `style.css` | All styling (colors are variables at the top) |
| `script.js` | Routing, search, filters, Markdown rendering, editor, export |
| `posts.js` | **The published content**: posts, current focus, contact links |
| `ahmed.jpg` | Your portrait (swap in another image with the same name) |
| `README.md` | This file |

## Run it

Open `index.html` in a browser. No build step, no server needed.

## The most important thing to understand

This site has no backend. The editor saves to your browser's **localStorage**, which exists only in the browser you used. It does **not** publish anything.

- **Local edits**: visible only to you, in that browser. If you clear site data, they're gone (use Backup JSON).
- **Published posts**: whatever is in `posts.js` on your host. This is what every visitor sees.

When local edits differ from the published file, the editor says so and a banner appears on the site for you. To make changes public you must export a new `posts.js` and upload it.

The "Edit Site" button is visible to everyone, but a visitor's edits only change their own browser. They can't alter what you've published.

## Writing and editing posts

1. Click **Edit Site**.
2. **New post** creates a draft. Fill in title, category, date, short description and article.
3. Choose a status: **Draft** (hidden from the public list and exports) or **Published**.
4. **Preview** shows the article as readers will see it. Changes autosave locally; **Save** forces it.
5. **Delete** removes a post from your local copy.
6. **Current focus** (left panel) edits the "Currently" line on the homepage.

### Writing syntax

A blank line starts a new paragraph. Also supported: `## Heading`, `### Subheading`, `> quote`, `- bullet list`, `1. numbered list`, `**bold**`, `*italic*`, `` `code` ``, `[text](https://link)`, and `---` for a divider. Raw HTML is escaped, not rendered.

## Publishing workflow

1. Set the posts you want live to **Published**.
2. In the editor, click **Export posts.js**.
3. Replace the `posts.js` in your project folder with the downloaded file.
4. Upload the project to your host (GitHub Pages, Netlify, Cloudflare Pages, or any static host).
5. Reload the editor. It should now say it matches the published `posts.js`.

Export includes published posts only. Drafts stay in your browser, so keep a **Backup JSON** (it includes drafts) and **Import JSON** to restore it or move to another browser.

## Customizing

- **Contact links**: edit `links` at the top of `posts.js` (email and LinkedIn are set; the X/Twitter link stays hidden until you replace the `your-handle` placeholder). Exports preserve them.
- **Categories**: edit the `CATS` list at the top of `script.js`. Existing posts keep their category text, so rename them in the editor too.
- **Hero and About text**: edit `index.html` directly.
- **Colors and fonts**: edit the variables at the top of `style.css`.
- **Sample posts**: the three starters are ordinary posts. Edit or delete them in the editor, or in `posts.js`.

## Notes

- Article links look like `index.html#/post/your-post-id`. A post's ID is set from its title when you first publish it and then stays fixed, so links don't break if you retitle it.
- Fonts are system fonts, so nothing is loaded from third parties.
