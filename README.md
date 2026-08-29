# BMI Calculator

A simple, dependency-free BMI (Body Mass Index) calculator. Enter your height and
weight, in metric or standard units, to get your BMI score, its category
(Underweight / Healthy / Overweight / Obesity), and a visual position on the BMI
scale.

## Tech stack

Plain HTML, CSS and JavaScript — no build step, no framework, no dependencies.

## Project structure

```
BMI_Calculator/
├── index.html                  Page markup
├── js/
│   └── index.js                Form validation, BMI calculation, result rendering
├── public/
│   ├── favicon/                Favicon assets
│   ├── imgs/                   Header logo
│   └── styles/
│       └── style.css           All styling, incl. responsive breakpoints
└── README.md
```

## Running locally

No build tools required. Either:

- Open `index.html` directly in a browser, or
- Serve the folder with any static file server, e.g.:
  ```
  npx serve .
  ```

## Conventions

- **CSS naming**: BEM (`block__element--modifier`), e.g. `form__input`,
  `toggle__btn--active`.
- **IDs**: elements queried from JS use a `word--word` id (e.g. `bmi--form`,
  `btn--generate`) to keep JS hooks visually distinct from BEM classes used for
  styling.
- **JS**: functions are grouped by responsibility with `// HANDLE ...` comment
  headers; DOM lookups are done once at `DOMContentLoaded` and cached rather than
  re-queried inside handlers.

## Unit systems

Both fields switch units when the **Standard** / **Metric** toggle is used. Switching
units clears the form, since a value entered under one system isn't meaningful under
the other.

| System   | Height              | Weight            | Formula                         |
|----------|---------------------|--------------------|----------------------------------|
| Metric   | 120–250 cm          | 20–250 kg          | `weight(kg) / height(m)²`       |
| Standard | 47–98 inches        | 44–551 lbs         | `703 × weight(lb) / height(in)²`|

Standard reads height/weight as plain inches/pounds rather than a separate
feet + inches split, since the form only has a single height field.

## Validation rules

- Height and weight are both required.
- Both fields only accept digits and are capped at 3 characters, which covers the
  min/max range of either unit system above.
- Range errors are worded in the currently selected unit (e.g. "cms" vs "inches").

## BMI categories

| Category    | Range          |
|-------------|----------------|
| Underweight | Below 18.5     |
| Healthy     | 18.5 – 24.9    |
| Overweight  | 25.0 – 29.9    |
| Obesity     | 30.0 or above  |

## Responsive behavior

The layout is built desktop-first and adapts at two breakpoints (defined in
`style.css` under `/* RESPONSIVE */`):

- **≤ 1450px** (laptops, tablets, and everything smaller): container padding
  shrinks, and the calculator/result panels stack vertically instead of sitting
  side by side. Two 60rem-capped panels with a 2-column form inside each need
  roughly this much width to sit side by side without their fields getting
  squeezed and overlapping.
- **≤ 600px** (phones): type scale shrinks, the height/weight fields stack,
  and the BMI scale meter narrows to fit.
