# Editing the case-study SVGs

The six shared SVG files in `src/case-study/crunchyroll/diagrams/` are the source of truth. Vite loads them as local text in `CrunchyrollCase.jsx`. The shared `FigureImage` component renders them inline, so CSS can target individual parts. Keep these imports restricted to trusted local artwork.

| File | Edit |
| --- | --- |
| user-flows.svg | The three desktop flowcharts |
| playback-control.svg, resume-watching.svg, queue-management.svg | The mobile carousel layout of each flow |
| result-metrics.svg | Tasks and test results |
| banner-wireframes.svg | Both wireframes, their controls and notes |

## Change text or geometry

Edit a label inside its `<tspan>`. Each line has its own coordinates. Check long labels for line breaks. A desktop flow and its mobile version use matching `data-flow` names and `data-step` numbers, so update the label in both files. Move a group with `transform="translate(x y)"` and update any connector endpoints in `.flow-links`. Keep the root viewBox to preserve the layout.

## Change color

The source files set the light palette. The end of `src/index.css` contains dark overrides for the same SVG elements. Blueprint uses the existing duotone filter. For example, this optional rule gives the first playback action a red outline in both layouts.

```css
.case-study[data-theme="dark"] [data-flow="playback-control"] [data-step="2"] .flow-shape {
  stroke: #E01B24;
}
```

Use `[data-column="after"] [data-row="1"]` to target a table cell and `[data-screen="A"] [data-part="banner"]` to target a wireframe banner. The wireframe notes use `data-direction`. Avoid adding global SVG IDs because a figure can appear twice when enlarged.

The three reusable logo assets in `public/tools/` are `claude-mark.svg`, `github-mark.svg`, and `notion-mark.svg`. Edit the file directly to change all uses. Photos, illustrations, app screenshots and video keep their original formats.

## Dark illustrations

Editable SVG diagrams hold the labels and card surfaces. The comparison diagrams reuse full-color screen regions. Character art in dark mode is composed exclusively of round marks in public/work/dots/*.svg. A path groups marks with matching size and brightness. Every mark uses a short stroke with a round cap. The spaces between marks are transparent.

The coordinates in src/case-study/dots.json give the sprite name, left, top, width and height as percentages of the parent figure. Projection.jsx positions those sprites. Change the drift range in projection.css or the sparkle timing in the SVG styles. Portrait icons and mood captions are separate from moving sprites. Light and Blueprint retain their original media.
