# Grade UP website

The Grade UP studio website, built with [Astro](https://astro.build) 7. It's a static site: fast on a phone with weak signal, nothing to patch, and free to host.

## Pages

Home, What we do, Our approach (The Climb and the Grade UP POV), Work, About, Contact, plus Thanks, Privacy and 404.

## Run it on your computer

You need Node.js 22 or newer.

```bash
npm install
npm run dev        # open http://localhost:4321
npm run build      # creates the finished site in dist/
```

## Changing content

| To change | Edit |
| --- | --- |
| Email, social links, menu | `src/data/site.ts` |
| Pillar services, The Climb steps, Skill Swap examples, POV sections | `src/data/content.ts` |
| Portfolio entries | `src/content/work/*.md` (one Markdown file each; copy one to add a new entry) |
| Page text | `src/pages/*.astro` |
| Colours, type, spacing | `src/styles/global.css` (mirrors the brand guidelines) |

Every portfolio entry has a `status`, which the site shows as a label: `client` (commissioned work, with permission), `concept` (our own concept, not client work), `open` (a slot we'd like to fill) or `studio` (Grade UP's own work). Never mark a concept as client work.

## Launching (free)

Recommended host: **Netlify**, free plan. It builds the site from GitHub, gives free HTTPS, and handles the contact form with no extra code (100 submissions a month free).

1. Put this folder in a GitHub repository.
2. In Netlify: Add new site, Import from GitHub, pick the repository. `netlify.toml` already holds the build settings.
3. In Netlify, Forms: turn on form detection and add an email notification to your inbox.
4. Buy the domain and connect it in Netlify, Domain management. Then update `site` in `astro.config.mjs`, `url` and `email` in `src/data/site.ts`, and the sitemap line in `public/robots.txt`.

Alternative: Cloudflare Pages (also free) with a form service such as Formspree; change the form's `action` in `src/pages/contact.astro`.

## Before launch

- Replace the placeholder email `hello@gradeup.studio` and social links in `src/data/site.ts`.
- Add a founder photo to the About page (the sage block marked "Founder photo").
- Check the founder quote on the home page and the story on the About page.
- Confirm "we'll reply within two working days" is a promise you're happy to keep.

## Built in

- Self-hosted brand fonts (Bricolage Grotesque, Instrument Sans, Instrument Serif; SIL Open Font Licence), so no Google Fonts requests and no cookie banner needed.
- Accessible: semantic HTML, skip link, visible focus, colour contrast at least 4.5:1 for text, motion switched off for people who prefer reduced motion.
- SEO: page titles and descriptions, canonical links, Open Graph image, LocalBusiness structured data, sitemap.xml and robots.txt.
- Restrained motion: reveal on scroll, the grade line drawing itself, the logo's UP lifting on hover, the hero's annotations drawing in.

## The 3D layer

The site uses plain Three.js and GSAP (no React needed). Every scene is a small file in `src/scripts/three/scenes/`, and any element with `data-scene="name"` gets one:

| Scene | Where | What it shows |
| --- | --- | --- |
| `hero` | Home hero | A contour model of a fell with the orange route and UP on the summit. The layers lift apart and UP rises as you scroll; the camera follows the pointer. |
| `journey` | Experience | A customer route with friction points and a better route arching over them. |
| `design` | Design | Brand pieces flying together into one finished poster. |
| `world` | Immersive Digital | A Lakeland diorama (lake, fells, cottages, a moving boat). Drag or use the arrow buttons to turn it. |
| `growth` | Growth | A spiral stair that builds itself as you scroll. |
| `climb` | Home and Our approach | The Climb: blocks move from scattered, to one in focus, to a grid, to lifted tiles, to a stair, step by step as you scroll. |

How it behaves:

- Scenes load only when they come near the screen and pause when they leave it, so the first page load stays light.
- Phones and low-power devices get simpler scenes (fewer pieces, no real-time shadows, lower resolution).
- If someone has asked their device for reduced motion, each scene shows one still frame and the Climb shows all five steps at once.
- If a browser can't do WebGL, the original flat illustrations stay in place.
- The 3D canvases are decorative and hidden from screen readers; all the words, links and buttons are normal HTML.
- A short loading moment (the logo and grade line drawing in) plays once per visit, and never for reduced motion.

To change colours, edit `src/scripts/three/kit.ts`. Brand lettering in 3D comes from `src/scripts/three/glyphs.ts`, made from the Bricolage Grotesque font outlines.
