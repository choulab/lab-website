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
| Research areas | `src/content/research/`, with icons in `src/assets/icons/<area>.svg` |
| Research projects | `src/content/projects/`, with icons in `src/assets/icons/<project>.svg`. Projects appear on their area's page; `panel` is an optional shorter name for the left panel |
| Join Us and its FAQs | `src/data/join.json`. In `apply` and `faqs`, `\n\n` starts a new paragraph, lines starting with `- ` make a list, and links are `[words](https://address)` |
| Resources | `src/data/resources.json` |
| Home page sentence, email | `src/data/site.json` |
| Slides at the top of the home page | `src/components/Slider.astro`, with images in `src/assets/site/` |
| Colours and fonts | `src/styles/global.css` |

- A news post is a headline, a date and one photo. Links go inside the headline: `Leo wins the [McCharles Prize](https://...)`.
- A post tagged `news` appears on the News page, and on the home page while it is recent. A post tagged `lab-life` with a photo appears on the Team page. Use both tags for both places.
- For a photo that shows unpublished data, such as a poster, set `photoLimit: 600` so that the enlarged version stays small.
- When someone graduates, change `status` to `alumni` and fill in `degree`, `end` and `now`. They move to the alumni table, and links to their old page go to Team once you add them at the top of `public/_redirects`.
- Students' emails stay off the site, and out of their files, because this repository is public. Link to LinkedIn, Google Scholar or ORCID under `links` if the person agrees. LinkedIn also shows under their photo on Team.
- `citedAs` lists every spelling of a person's name in author lists (such as `Tseng CY`). It links papers to people.
- When a preprint is published, edit its file: change `type`, `journal`, `citation`, `date` and `doi`, and put the preprint's address in `preprint`.

If a file has a mistake, such as a missing photo or a bad date, the build stops with a message and the live site stays as it was.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 22.12 or later.

```
npm install
npm run dev
```

Then open http://localhost:4321.

## Preview on claude.ai

`npm run preview:claude` builds the site and packs it into `preview/`, the single-page form used for the preview on claude.ai. The preview does not update by itself: someone has to run this and publish the folder.

## Credits

Started from the [Cohen Lab template](https://github.com/bchcohenlab/lab-website-template) (MIT licence, in `LICENSE-template`).
