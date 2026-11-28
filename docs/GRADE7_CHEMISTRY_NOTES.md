# Grade 7 Chemistry: textbook notes

Source: `7-sinf 7-Sinf Kimyo.pdf` (Respublika ta'lim markazi, Toshkent 2022), 177 PDF pages.
Page numbers below are PDF pages, which match the printed ones.
Read from the PDF text layer only: figures and diagrams were not seen, and subscripts or table layouts may be garbled.

8 chapters, 65 topics.

## I. Moddalar (matter), pp. 6–35
| # | Page | Topic | Hands-on in the book |
|---|---|---|---|
| 1 | 7 | Chemistry and its tasks; history, Eastern scholars | – |
| 2 | 12 | Matter and its properties (body vs substance, physical/chemical) | describe kitchen substances; starch + iodine "secret message" |
| 3 | 14 | Lab safety rules | safety signs |
| 4 | 16 | Practical: stand, spirit lamp, gas burner, electric heater | glassware, heating a test tube |
| 5 | 20 | Pure substances and mixtures; separation methods | paper chromatography; adsorption of perfume |
| 6 | 24 | Practical: purifying contaminated table salt | dissolve, filter, evaporate |
| 7 | 26 | Changes of state | water: shape, boiling, ice melting; sublimation |
| 8 | 28 | Physical and chemical phenomena | distil/condense water; cherry-jam indicator; solubility table |
| 9 | 31 | Practical: chemical processes in daily life | stain removal; burning charcoal; rusting of 4 nails |
| 10 | 34 | Review problems | – |

## II. Chemical element and symbol, pp. 36–73
11 Atom (p37: Democritus, Dalton, Lomonosov) · 12 Atom structure, p/n/e, Rutherford model (p41) ·
13 Element and symbol (p44) · 14 Relative atomic mass (p47) · 15 Isotopes, isobars, isotones (p49) ·
16 Formula and valency (p51) · 17 Molecule, relative molecular mass, diffusion (p54) ·
18 Simple and compound substances, allotropy (p56; tests for watered milk and fake butter) ·
19 Mole, Avogadro constant, molar mass (p60) · 20 Valency exercises (p63) ·
21 Calculations from formulas, mass fraction (p65) · 22 Writing and balancing equations (p67; heating copper wire) ·
23 Equation exercises (p71) · 24 Chapter tests (p72)

## III. Periodic table, pp. 74–83
1 Classifying elements: triads, spiral, octaves, Mendeleev (p75) · 2 Natural families: alkali metals, halogens, noble gases (p79) ·
3 Periods and groups (p81) · 4 Chapter tests (p83)

## IV. Air and combustion, pp. 84–110
1 Air composition, M = 29 g/mol (p85) · 2 Air pollution (p87) · 3 Oxygen overview (p90) ·
4 Physical properties, preparation, uses, catalysts (p92) · 5 Chemical properties (p95) ·
6 Combustion, slow oxidation, extinguishing (p97) ·
7 **Practical** (p100): flame zones; O2 from KMnO4 or H2O2, collected over water; charcoal, sulfur and iron burning in O2; limewater ·
8 Ozone (p102) · 9 Biological role of O2 and O3 (p104) ·
10 Oxides: basic, acidic, amphoteric (p106; copper wire to CuO; thermal decomposition of basic copper carbonate) ·
11 Problems (p109)

## V. Hydrogen, pp. 111–129
1 Hydrogen: occurrence and preparation (p112) ·
2 **Practical** (p115): H2 in Kiryushkin/Kipp apparatus, purity "pop" test, CuO reduction, water on glass ·
3 Properties and uses (p117) · 4 Acids (p119) ·
5 **Practical** (p122): HCl from NaCl + H2SO4; indicators; acid + CuO; acid + NaOH with phenolphthalein; acid + chalk ·
6 **Practical** (p124): Mg, Zn, Cu with acids; metal activity series ·
7 Acid rain, pH (p126) · 8 Problems (p129)

## VI. Water, pp. 130–149
1 Composition (p131) · 2 States and water cycle (p133; cloud in a jar) ·
3 Physical properties (p135: transparency, colour, smell, solvent, states; electrolysis 2:1) ·
4 Chemical properties (p138) · 5 **Practical** (p140): CaO + water, indicator colour table ·
6 Neutralisation (p142) · 7 Pollution and purification: coagulation, filtration, chlorination (p144) ·
8 Problems (p147) · 9 Problems (p149)

## VII. Elements and compounds in the human body, pp. 150–162
1 Biogenic elements (p151) · 2 Proteins, fats, carbohydrates (p153) · 3 Vitamins (p157) · 4 Minerals (p159) ·
5 **Practical** (p162): apple juice with universal indicator, NaOH (iron), HNO3 (vitamin E)

## VIII. Mineral resources, pp. 163–174
1 Lithosphere and minerals, ore to metal (p164) · 2 Deposits of Uzbekistan (p167) ·
3 Ecological aspects (p170) · 4 **Practical** (p173): ecological footprint; vinegar window cleaning; oil spill clean-up

## Errors in the book (do not copy into lessons)
- p27: water pressure given as 10.3 kPa; should be 101.3 kPa.
- p45: Hg is labelled "Mishyak" (arsenic); it is mercury (simob).
- p95: `2H2 + O2 → H2O` unbalanced; `→ 2H2O`.
- p96: `CH4 + 2O2 → CO2 + H2O` unbalanced; `+ 2H2O`.
- p101: experiment 5 (burning iron) lists sulfur as the reagent.
- p106: `Na2O + SO3 → 2Na2SO4`; `→ Na2SO4`.
- p109: glucose combustion gives `6H2O`, not `5H2O`.
- p110: O2 mass computed as 5.76 g; 0.06 mol × 32 g/mol = 1.92 g.
- p112: says exploding hydrogen turns into helium nuclei (confuses combustion with fusion).
- p117: `H2 + N2 → 2NH3` unbalanced; `3H2 + N2 → 2NH3`.
- p120: H2SO3 called "sulfat"; it is sulfite (sulfit) acid.

## Built so far

### Chapter I (matter), all 10 topics

- Page `/chemistry/grade-7`; lessons `/chemistry/grade-7/<id>` (`src/pages/Grade7LessonPage.tsx`).
- Texts (en, uz, ru), quizzes and sorting tasks: `src/data/grade7Chemistry/`. Components: `src/components/grade7/`.
- Lessons are not entries in `EXPERIMENTS`: no progress tracking, hypothesis stage, search entry or OG cards.
- Virtual lab benches: `public/vlab/js/edulab-presets.js`, opened with `?preset=g7-...`.
- Drawn by EduLab because the lab has no such tool: history ordering, sorting tasks, mixture separation, rusting nails.
- Not in the lab: electric heater, magnet, chromatography paper.
- Not checked: the lab steps (pouring, filtering, evaporating, the reactions) were not played through; texts not reviewed by a teacher.

### Chapter II (element and symbol), topics 11-24

- Lessons in `src/data/grade7Chemistry/chapter2.ts`; chapters are listed in `chapters.ts` (add new ones there).
- Own tools (`components/grade7/chemistryTools.tsx`, logic and tests in `chemistry.ts`): atom builder, chlorine isotopes,
  formula from valency, molecular mass and mass fraction, mole converter, equation balancing, numeric problems.
- Virtual lab benches: diffusion, iron + sulfur, weighing salt, copper/magnesium/zinc reactions.
- Bench items load, but the lab steps were not played through; texts not reviewed by a teacher.

### Chapter III (periodic table), 4 topics

- `chapter3.ts`; elements data in `elements.ts`, table component `components/grade7/PeriodicTable.tsx`.
- Virtual lab bench: lithium, sodium, potassium in water (presented as a teacher's demonstration).
- Lesson titles and summaries now live in `titles.ts` (add new ones there): page metadata imports only that.

### Chapter IV (air and combustion), 11 topics

- `chapter4.ts`; tools `components/grade7/airTools.tsx` (air composition, fire conditions, flame zones), models in `air.ts`.
- Virtual lab benches: catalyst, candle, oxygen from KMnO4, burning in oxygen, copper(II) oxide.
- The book's wrong equations (p95, 96, 106, 109, 110) are written correctly in the lessons.

### Chapter V (hydrogen and acids), 8 topics

- `chapter5.ts`; tools `components/grade7/acidTools.tsx` (metals in acids, pH and indicators), models in `acids.ts`.
- Virtual lab benches: hydrogen and copper oxide, properties of acids, metals in acid.
- The book's `H2 + N2 -> 2NH3` (p117) is written as `3H2 + N2` in the lesson; H2SO3 is called sulfurous.

### Chapter VI (water), 9 topics

- `chapter6.ts`; water-cycle drawing in `components/grade7/waterTools.tsx`; `link` activities open existing EduLab experiments
  (electrolysis, solubility, titration).
- Virtual lab benches: Hofmann electrolysis, dissolving, water with oxides, neutralisation, filtering muddy water.
- The book's humidity answer (p147, "56 %") is given as 56.7 %.

### Chapter VII (human body), 5 topics

- `chapter7.ts`; body composition tool (`body.ts`, `BodyTool.tsx`); virtual lab benches: starch and protein tests, apple juice.
- Left out on purpose: the book's table linking diseases to elements (p161) and the named supplement (p159).
- p162: the NaOH "iron" and HNO3 "vitamin E" tests are not conclusive for apple juice; the lesson says so.

### Chapter VIII (mineral resources), 4 topics

- `chapter8.ts`; `bars` activity (`BarsView.tsx`); virtual lab bench: oil spill.
- Deposit facts for Uzbekistan follow the textbook and were not checked against another source.
- All 8 chapters (65 topics) now have lessons.

## Virtual lab check (2026-11-29)

Driven by script in headless Chrome. The lamp was often lit through the engine; lighting with the match was checked separately.

Seen to work: signs of a chemical change; metals in acid; neutralisation; dissolving; diffusion; starch with solid iodine;
lithium and potassium in water; calcium oxide and phosphorus(V) oxide with water; copper(II) oxide and chalk with acids;
iron with sulfur; heating potassium permanganate, basic copper carbonate and iodine; potassium chlorate with and without
MnO2; zinc with acid; heating water (thermometer rises); evaporating salt water; filtering (paper folds on click);
electrolysis (H2 forms); weighing with the spoon; candle goes out under an upturned beaker; cotton goes into the oil beaker.

Changed because of the check: brown dropper bottles (iodine solution, H2O2, nitric acid) cannot be opened or poured,
so starch/food use solid iodine, the catalyst practical uses potassium chlorate, the apple practical dropped its
nitric acid step; water-oxides uses P2O5 instead of CO2 gas; overlapping apparatus moved on several benches.

NOT verified: sodium picked up with forceps; burning charcoal, sulfur and iron in oxygen; copper wire darkening and
magnesium burning; delivery-tube assemblies and gas collection (oxygen, oxides, hydrogen); reducing CuO with hydrogen;
glowing-splint tests; the gas burner; indicator paper colour on apple juice; whether the cotton removes oil.
The lab shows no violet colour for protein (biuret); the lesson says so.
