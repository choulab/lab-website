# Chou Lab website

The source for [choulab.org](https://choulab.org). Built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), hosted on Netlify. Merging to `master` publishes the site.

## Add or change content

**In a browser:** sign in to [Pages CMS](https://app.pagescms.org) with a GitHub account that can edit this repository.

**By hand:** each item is one Markdown file. Copy an existing file and edit it.

| To change | Edit |
|---|---|
| News and lab photos | `src/content/news/`, with photos in `src/assets/news/<post>/` |
| People | `src/content/people/`, with portraits in `src/assets/people/` |
| Publications | `src/content/publications/` |
| Research projects | `src/content/research/` |
| Mission, Join us, Resources, address | `src/data/site.json` |
| Colours and fonts | `src/styles/global.css` |

- A post tagged `news` appears on the home page. A post tagged `lab-life` with a cover photo appears on Lab life. Use both if both apply.
- When someone graduates, change `status` to `alumni`, set `role` to their degree and year, and put their new job in `now`.
- `citedAs` is how a person appears in author lists (such as `Tseng CY`). It links papers to people.
- `draft: true` hides a publication.
- To change the group photo on the home page, set `groupPhoto` in `site.json` to the file name of a news post.

If a file has a mistake, such as a missing photo or a bad date, the build stops with a message and the live site stays as it was.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 22.12 or later.

```
npm install
npm run dev
```

Then open http://localhost:4321.

## Credits

Started from the [Cohen Lab template](https://github.com/bchcohenlab/lab-website-template) (MIT licence, in `LICENSE-template`).
