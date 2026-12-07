import {
  BrewLogEntry,
  BrewMethod,
  BrewMethodId,
  BrewRecipe,
  CalculatedBrewStep,
  CoffeeBean,
  GrindLevelId,
  GrindLevelSpec,
  GrinderModel,
  GrinderSpec,
} from '../types/brew';

export const BREW_METHODS: BrewMethod[] = [
  { id: 'v60', name: 'V60', shortName: 'V60', category: 'Conical Percolation' },
  { id: 'origami', name: 'Origami', shortName: 'Origami', category: 'Ribbed Conical Drip' },
  { id: 'chemex', name: 'Chemex', shortName: 'Chemex', category: 'Bonded Paper Carafe' },
  { id: 'pulsar', name: 'Pulsar', shortName: 'Pulsar', category: 'No-Bypass Valve Brewer' },
  { id: 'espresso', name: 'Espresso', shortName: 'Espresso', category: '9-Bar Pressure' },
  { id: 'aeropress', name: 'AeroPress', shortName: 'AeroPress', category: 'Immersion & Air' },
  { id: 'clever', name: 'Clever', shortName: 'Clever', category: 'Steep & Release' },
  { id: 'kalita', name: 'Kalita Wave', shortName: 'Kalita', category: 'Flat-Bottom Drip' },
  { id: 'french-press', name: 'French Press', shortName: 'French Press', category: 'Full Immersion' },
];

export const INITIAL_COFFEE_BEANS: CoffeeBean[] = [
  {
    id: 'bean-el-naranjo',
    name: 'El Naranjo, Honduras',
    roaster: 'Xav Coffee Works',
    origin: 'Honduras · Catuai · 1315m',
    process: 'natural',
    roast: 'light',
    tastingNotes: 'Apple, melon, black tea, dark chocolate, hazelnut',
  },
];

export const GRINDER_SPECS: Record<GrinderModel, GrinderSpec> = {
  c40: {
    id: 'c40',
    name: 'Comandante C40',
    shortName: 'C40',
    micronsPerClick: 30,
    clickMultiplier: 1,
    maxClicks: 60,
  },
  'c40-redclix': {
    id: 'c40-redclix',
    name: 'Comandante C40 Red Clix',
    shortName: 'Red Clix',
    micronsPerClick: 15,
    clickMultiplier: 2,
    maxClicks: 120,
  },
};

export function getGrinderSpec(model: GrinderModel = 'c40'): GrinderSpec {
  return GRINDER_SPECS[model] ?? GRINDER_SPECS.c40;
}

export function clicksToMicrons(clicks: number, model: GrinderModel = 'c40'): number {
  const spec = getGrinderSpec(model);
  return Math.max(0, Math.round(clicks * spec.micronsPerClick));
}

export function convertGrinderClicks(
  clicks: number,
  from: GrinderModel = 'c40',
  to: GrinderModel = 'c40'
): number {
  const targetSpec = getGrinderSpec(to);
  if (from === to) {
    return Math.min(targetSpec.maxClicks, Math.max(0, Math.round(clicks)));
  }
  const fromSpec = getGrinderSpec(from);
  const converted = Math.round((clicks * fromSpec.micronsPerClick) / targetSpec.micronsPerClick);
  return Math.min(targetSpec.maxClicks, Math.max(0, converted));
}

export function getGrindClickRangeForGrinder(
  grind: GrindLevelSpec | GrindLevelId,
  model: GrinderModel = 'c40'
): [number, number] {
  const spec = typeof grind === 'string' ? getGrindById(grind) : grind;
  const mult = getGrinderSpec(model).clickMultiplier;
  return [spec.clickRange[0] * mult, spec.clickRange[1] * mult];
}

export function getGrindDefaultClicksForGrinder(
  grind: GrindLevelSpec | GrindLevelId,
  model: GrinderModel = 'c40'
): number {
  const spec = typeof grind === 'string' ? getGrindById(grind) : grind;
  const mult = getGrinderSpec(model).clickMultiplier;
  return spec.defaultClicks * mult;
}

/**
 * Calibrated directly to Comandante C40 standard axle (30 μm/click).
 * Red Clix RX35 doubles click counts (15 μm/click) while covering identical micron bands.
 */
export const GRIND_LEVELS: GrindLevelSpec[] = [
  {
    id: 'extra-fine',
    label: 'Extra Fine',
    shortLabel: 'Ex-Fine',
    microns: '150–300 μm',
    defaultClicks: 8,
    clickRange: [5, 10],
  },
  {
    id: 'fine',
    label: 'Fine',
    shortLabel: 'Fine',
    microns: '300–450 μm',
    defaultClicks: 13,
    clickRange: [10, 15],
  },
  {
    id: 'medium-fine',
    label: 'Medium-Fine',
    shortLabel: 'Med-Fine',
    microns: '480–660 μm',
    defaultClicks: 20,
    clickRange: [16, 22],
  },
  {
    id: 'medium',
    label: 'Medium',
    shortLabel: 'Medium',
    microns: '690–840 μm',
    defaultClicks: 25,
    clickRange: [23, 28],
  },
  {
    id: 'medium-coarse',
    label: 'Medium-Coarse',
    shortLabel: 'Med-Coarse',
    microns: '870–1020 μm',
    defaultClicks: 31,
    clickRange: [29, 34],
  },
  {
    id: 'coarse',
    label: 'Coarse',
    shortLabel: 'Coarse',
    microns: '1050–1260 μm',
    defaultClicks: 38,
    clickRange: [35, 42],
  },
];

export const GRIND_ORDER: GrindLevelId[] = GRIND_LEVELS.map((g) => g.id);

export const BREW_RECIPES: BrewRecipe[] = [
  // V60
  {
    id: 'v60-hoffmann-1cup',
    methodId: 'v60',
    name: '5-Pour Single Cup',
    summary: 'James Hoffmann’s Better 1-Cup technique using boiling water and five equal pulse pours for clarity and sweetness.',
    defaultDose: 15,
    minDose: 10,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [12, 15, 18, 22, 30],
    ratio: 16.67,
    waterTempC: 100,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom & Swirl',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Pour 20% of brew water in 10s, swirl gently for 5s to wet every pocket, and degas until 0:45.',
        cue: 'Ensure no dry pockets',
      },
      {
        id: 'pour-2',
        title: 'Second Pulse',
        durationSec: 25,
        waterFraction: 0.2,
        instruction: 'Pour steadily for 15s up to 40% total weight, then pause 10s to let slurry drain slightly.',
        cue: 'Steady medium flow',
      },
      {
        id: 'pour-3',
        title: 'Third Pulse',
        durationSec: 20,
        waterFraction: 0.2,
        instruction: 'Pour smoothly for 10s up to 60% total weight, followed by a 10s pause.',
        cue: 'Keep kettle spout low',
      },
      {
        id: 'pour-4',
        title: 'Fourth Pulse',
        durationSec: 20,
        waterFraction: 0.2,
        instruction: 'Pour smoothly for 10s up to 80% total weight, then pause 10s without hitting the paper walls.',
        cue: 'Maintain flat bed',
      },
      {
        id: 'pour-5',
        title: 'Final Pour & Drawdown',
        durationSec: 70,
        waterFraction: 0.2,
        instruction: 'Complete target water weight in 10s, give one gentle swirl, and allow full drawdown near 03:00.',
        cue: 'Target flat coffee bed',
      },
    ],
  },
  {
    id: 'v60-kasuya-46',
    methodId: 'v60',
    name: '4:6 Balance Method',
    summary: 'Tetsu Kasuya’s World Brewers Cup method splitting 40% water for sweetness/acidity and 60% for strength on coarse grounds.',
    defaultDose: 20,
    minDose: 12,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [15, 18, 20, 24, 30],
    ratio: 15,
    waterTempC: 93,
    recommendedGrind: 'coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'p1',
        title: 'First Pour (Acidity)',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Pour first 20% evenly on coarse grounds and let water drain completely before the next pour.',
        cue: 'Coarse grind keeps flow fast',
      },
      {
        id: 'p2',
        title: 'Second Pour (Sweetness)',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Completes the first 40% phase at 0:45; allow full drawdown through the bed.',
        cue: 'Defines cup sweetness',
      },
      {
        id: 'p3',
        title: 'Third Pour (Strength I)',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Begin the 60% strength phase at 1:30 with a calm center-to-outer spiral.',
        cue: 'Avoid agitating walls',
      },
      {
        id: 'p4',
        title: 'Fourth Pour (Strength II)',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'At 2:15, wait until grounds just peek through, then add the fourth equal pulse.',
        cue: 'Consistent 45s intervals',
      },
      {
        id: 'p5',
        title: 'Fifth Pour & Finish',
        durationSec: 30,
        waterFraction: 0.2,
        instruction: 'Pour final fifth of total water at 3:00 and allow clean drawdown near 03:30.',
        cue: 'Finish near 03:30',
      },
    ],
  },
  {
    id: 'v60-single-pour',
    methodId: 'v60',
    name: 'Continuous Center Pour',
    summary: 'Scott Rao’s benchmark single-pour V60 workflow using excavated bloom, high thermal mass, and the Rao spin.',
    defaultDose: 22,
    minDose: 12,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [15, 18, 22, 26],
    ratio: 16.36,
    waterTempC: 96,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Excavated Bloom',
        durationSec: 45,
        waterFraction: 0.18,
        instruction: 'Pour ~3× coffee dose quickly, gently stir or excavate to eliminate dry clumps, and degas until 0:45.',
        cue: 'Ensure zero dry pockets',
      },
      {
        id: 'main-pour',
        title: 'Steady Single Pour',
        durationSec: 45,
        waterFraction: 0.82,
        instruction: 'Pour continuously in tight central circles to reach full target water weight smoothly by 01:30.',
        cue: 'Keep slurry thermally stable',
      },
      {
        id: 'drawdown',
        title: 'Stir, Rao Spin & Drain',
        durationSec: 90,
        waterFraction: 0,
        instruction: 'Give one gentle perimeter stir to clear wall fines, then a horizontal Rao spin for a flat bed drawdown.',
        cue: 'Target finish 03:00–03:30',
      },
    ],
  },

  // ORIGAMI
  {
    id: 'origami-wave-sweet',
    methodId: 'origami',
    name: 'Flat-Filter 4-Pour',
    summary: 'Pairs Origami 20-rib airflow with a flat-bottom wave filter for balanced sweetness and silky body.',
    defaultDose: 15,
    minDose: 10,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [12, 15, 18, 22],
    ratio: 16,
    waterTempC: 93,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Center Bloom',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Pour evenly over the flat filter bed and give one gentle swirl to saturate every pocket.',
        cue: 'Keep waves seated neatly',
      },
      {
        id: 'pour-2',
        title: 'Second Pulse',
        durationSec: 30,
        waterFraction: 0.3,
        instruction: 'Pour in steady concentric circles without collapsing the pleated paper walls.',
        cue: 'Moderate flow ~4g/s',
      },
      {
        id: 'pour-3',
        title: 'Third Pulse',
        durationSec: 30,
        waterFraction: 0.25,
        instruction: 'Wait for slurry to drop 1cm, then pour smoothly back to target bed height.',
        cue: 'Maintain thermal stability',
      },
      {
        id: 'pour-4',
        title: 'Final Pour & Drawdown',
        durationSec: 55,
        waterFraction: 0.25,
        instruction: 'Complete final water target with a calm center finish and wait for full drawdown.',
        cue: 'Target finish ~02:40',
      },
    ],
  },
  {
    id: 'origami-conical-fast',
    methodId: 'origami',
    name: 'High-Clarity Conical',
    summary: 'Classic conical-paper Origami recipe for brisk 20-rib airflow, crisp acidity, and expressive aromatics.',
    defaultDose: 15,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [12, 15, 18, 24],
    ratio: 16.67,
    waterTempC: 93,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom & Swirl',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Pour bloom water quickly, swirl gently to saturate all grounds, and degas until 0:45.',
        cue: 'Fast 20-rib airflow',
      },
      {
        id: 'pour-main',
        title: 'Steady Spiral Pour',
        durationSec: 45,
        waterFraction: 0.4,
        instruction: 'Pour smoothly in tight spirals from center outward up to 60% of target water weight.',
        cue: 'Keep spout close to bed',
      },
      {
        id: 'pour-finish',
        title: 'Final Pour & Drain',
        durationSec: 60,
        waterFraction: 0.4,
        instruction: 'At 1:30 pour remaining water gently, swirl lightly to flatten bed, and drain cleanly.',
        cue: 'Finish near 02:30',
      },
    ],
  },

  // CHEMEX
  {
    id: 'chemex-classic',
    methodId: 'chemex',
    name: 'Classic Clean Carafe',
    summary: 'Standard 6-cup Chemex carafe method using heavy bonded paper for tea-like clarity and bright aromatics.',
    defaultDose: 36,
    minDose: 18,
    maxDose: 60,
    doseStep: 2,
    dosePresets: [24, 30, 36, 42, 50],
    ratio: 16.67,
    waterTempC: 95,
    recommendedGrind: 'medium-coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Heavy Paper Bloom',
        durationSec: 45,
        waterFraction: 0.15,
        instruction: 'Pre-rinse thick filter thoroughly; pour ~2.5× dose to wet all grounds and swirl gently.',
        cue: 'Keep spout channel open',
      },
      {
        id: 'pour-1',
        title: 'First Spiral Pour',
        durationSec: 45,
        waterFraction: 0.35,
        instruction: 'Pour slowly in steady concentric circles from the center up to 50% total water weight.',
        cue: 'Avoid thick paper rim',
      },
      {
        id: 'pour-2',
        title: 'Second Spiral Pour',
        durationSec: 45,
        waterFraction: 0.3,
        instruction: 'Resume calm circular pouring to maintain brew height and slurry heat.',
        cue: 'Steady even flow',
      },
      {
        id: 'drawdown',
        title: 'Final Top-Up & Drawdown',
        durationSec: 150,
        waterFraction: 0.2,
        instruction: 'Add final water weight, stir gently once to flatten the bed, and let the bonded filter drain.',
        cue: 'Target finish ~04:45',
      },
    ],
  },
  {
    id: 'chemex-single',
    methodId: 'chemex',
    name: 'Single-Cup Clarity',
    summary: 'Scaled 3-stage Chemex profile tuned for crisp, floral 1–2 cup servings without stalling.',
    defaultDose: 20,
    minDose: 15,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [16, 20, 24, 30],
    ratio: 16,
    waterTempC: 94,
    recommendedGrind: 'medium',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom',
        durationSec: 45,
        waterFraction: 0.18,
        instruction: 'Wet entire coffee bed evenly and allow full degassing before main pour.',
        cue: 'Ensure no dry clumps',
      },
      {
        id: 'main-pour',
        title: 'Steady Main Pour',
        durationSec: 65,
        waterFraction: 0.62,
        instruction: 'Pour gently in center spirals, keeping water level well below the filter fold.',
        cue: 'Avoid paper walls',
      },
      {
        id: 'finish',
        title: 'Finish & Drawdown',
        durationSec: 90,
        waterFraction: 0.2,
        instruction: 'Complete target water weight and let carafe drain completely before lifting filter.',
        cue: 'Finish near 03:20',
      },
    ],
  },

  // PULSAR
  {
    id: 'pulsar-gagne',
    methodId: 'pulsar',
    name: 'No-Bypass Steep & Pulse',
    summary: 'Jonathan Gagné’s zero-bypass Pulsar recipe using near-boiling water, shallow water column, and valve-closed bloom.',
    defaultDose: 20,
    minDose: 12,
    maxDose: 32,
    doseStep: 1,
    dosePresets: [15, 18, 20, 25],
    ratio: 17,
    waterTempC: 98,
    recommendedGrind: 'medium-coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom-closed',
        title: 'Open-to-Closed Bloom',
        durationSec: 60,
        waterFraction: 0.18,
        instruction: 'Start with valve OPEN, pour bloom through cap to displace air, close valve as drops appear, and steep to 1:00.',
        cue: 'Swirl gently; close valve',
      },
      {
        id: 'pulse-1',
        title: 'Open Valve & First Pulse',
        durationSec: 45,
        waterFraction: 0.35,
        instruction: 'At 1:00 open valve and pulse gently through dispersion cap, keeping only ~1cm water above the bed.',
        cue: 'Maintain shallow column',
      },
      {
        id: 'pulse-2',
        title: 'Second Pulse',
        durationSec: 45,
        waterFraction: 0.25,
        instruction: 'Continue pulsing steadily through the cap without letting the slurry rise high.',
        cue: 'Zero wall bypass',
      },
      {
        id: 'finish-drain',
        title: 'Final Pulse & Drawdown',
        durationSec: 70,
        waterFraction: 0.22,
        instruction: 'Pour final water target through the cap and allow a calm, even drawdown.',
        cue: 'Target finish 03:30–04:00',
      },
    ],
  },
  {
    id: 'pulsar-hybrid',
    methodId: 'pulsar',
    name: 'Sweet Immersion Hybrid',
    summary: 'Steep-and-flush Pulsar hybrid combining a closed immersion soak with a low-column percolation flush.',
    defaultDose: 20,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [15, 18, 20, 25],
    ratio: 17,
    waterTempC: 97,
    recommendedGrind: 'medium',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom-steep',
        title: 'Closed Bloom & WDT',
        durationSec: 30,
        waterFraction: 0.3,
        instruction: 'Keep valve CLOSED, pour 30% water through dispersion cap, and swirl or WDT gently.',
        cue: 'Valve CLOSED',
      },
      {
        id: 'full-steep',
        title: 'Immersion Steep',
        durationSec: 75,
        waterFraction: 0.26,
        instruction: 'With valve still closed, pour to ~56% water weight and steep calmly until 01:45 for sweetness.',
        cue: 'Builds syrupy body',
      },
      {
        id: 'valve-drawdown',
        title: 'Open Flush & Drawdown',
        durationSec: 105,
        waterFraction: 0.44,
        instruction: 'Open valve and pulse remaining 44% water through the cap, keeping a shallow 1–2cm column.',
        cue: 'Target finish ~03:30',
      },
    ],
  },

  // ESPRESSO
  {
    id: 'esp-classic-1-2',
    methodId: 'espresso',
    name: 'Classic 1:2 Espresso',
    summary: 'Traditional 9-bar espresso benchmark with syrupy body, balanced sweetness, and brief pre-infusion.',
    defaultDose: 18,
    minDose: 14,
    maxDose: 24,
    doseStep: 0.5,
    dosePresets: [16, 18, 19, 20, 21],
    ratio: 2,
    waterTempC: 93,
    recommendedGrind: 'fine',
    yieldLabel: 'Yield',
    steps: [
      {
        id: 'pre-infuse',
        title: 'Pre-Infusion',
        durationSec: 6,
        waterFraction: 0.08,
        instruction: 'Engage pump at low line pressure until first dark drops form under basket.',
        cue: '2–3 bar gentle saturation',
      },
      {
        id: 'ramp',
        title: 'Full Extraction',
        durationSec: 18,
        waterFraction: 0.72,
        instruction: 'Hold steady 9 bar extraction; watch for unified, tiger-striped honey stream.',
        cue: 'Target ~1.5g/s flow',
      },
      {
        id: 'finish',
        title: 'Cut & Taper',
        durationSec: 5,
        waterFraction: 0.2,
        instruction: 'Stop pump 1–2g before target yield to account for residual drip.',
        cue: 'Cut before blonding',
      },
    ],
  },
  {
    id: 'esp-turbo-shot',
    methodId: 'espresso',
    name: 'Modern Turbo Shot',
    summary: 'Hendon & Rao 6-bar turbo shot using a coarser grind and 1:3 ratio for fast, juicy, low-channeling espresso.',
    defaultDose: 18,
    minDose: 14,
    maxDose: 22,
    doseStep: 0.5,
    dosePresets: [16, 18, 19, 20],
    ratio: 3,
    waterTempC: 92,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Yield',
    steps: [
      {
        id: 'saturate',
        title: 'Rapid Wetting',
        durationSec: 4,
        waterFraction: 0.15,
        instruction: 'Fast puck saturation; expect first drops within 3–4 seconds.',
        cue: 'Coarser grind prevents clogging',
      },
      {
        id: 'flow',
        title: '6-Bar Fast Pull',
        durationSec: 12,
        waterFraction: 0.85,
        instruction: 'Pull briskly to 1:3 target yield at 5–6 bar peak pressure; stop cleanly by 16s.',
        cue: 'Bright, tea-like clarity',
      },
    ],
  },
  {
    id: 'esp-blooming',
    methodId: 'espresso',
    name: 'Blooming Light Roast',
    summary: 'Scott Rao’s Blooming Espresso with an extended 25s soak to saturate dense light roasts for high extraction.',
    defaultDose: 19,
    minDose: 15,
    maxDose: 23,
    doseStep: 0.5,
    dosePresets: [17, 18, 19, 20],
    ratio: 2.5,
    waterTempC: 95,
    recommendedGrind: 'extra-fine',
    yieldLabel: 'Yield',
    steps: [
      {
        id: 'fill',
        title: 'Puck Fill',
        durationSec: 5,
        waterFraction: 0.06,
        instruction: 'Fill headspace at low flow (1–3 bar) until scale registers first 1–2 grams.',
        cue: 'Gentle saturation',
      },
      {
        id: 'bloom-soak',
        title: 'Extended Pause & Bloom',
        durationSec: 25,
        waterFraction: 0.04,
        instruction: 'Drop flow/pressure to zero for 25s so capillary action saturates the puck uniformly.',
        cue: 'Zero-flow static bloom',
      },
      {
        id: 'pull',
        title: 'Gentle Declining Pull',
        durationSec: 20,
        waterFraction: 0.9,
        instruction: 'Ramp gently toward 6–8 bar and taper pressure smoothly through 1:2.5–1:3 yield.',
        cue: 'Sweet, high-clarity finish',
      },
    ],
  },

  // AEROPRESS
  {
    id: 'aero-standard',
    methodId: 'aeropress',
    name: 'Standard Upright',
    summary: 'James Hoffmann’s Ultimate AeroPress recipe using 11g:200g off-boil water, vacuum seal, and a gentle press.',
    defaultDose: 11,
    minDose: 10,
    maxDose: 22,
    doseStep: 1,
    dosePresets: [11, 13, 15, 18],
    ratio: 18.18,
    waterTempC: 99,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'pour',
        title: 'Full Pour & Seal',
        durationSec: 15,
        waterFraction: 1.0,
        instruction: 'Pour all brew water quickly over un-rinsed paper filter, then insert plunger ~1cm to seal.',
        cue: 'Prevents premature drip',
      },
      {
        id: 'steep',
        title: 'Calm Steep',
        durationSec: 105,
        waterFraction: 0,
        instruction: 'Leave completely undisturbed until 02:00 without stirring.',
        cue: 'Wait until 02:00',
      },
      {
        id: 'swirl-settle',
        title: 'Swirl & Settle',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Hold chamber and mug together, give one gentle swirl, then let grounds settle for 30s.',
        cue: 'Levels the coffee bed',
      },
      {
        id: 'press',
        title: 'Slow Plunge',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Press gently over 30s with steady weight all the way through the hiss.',
        cue: 'Target finish 03:00',
      },
    ],
  },
  {
    id: 'aero-inverted',
    methodId: 'aeropress',
    name: 'Inverted Concentrate',
    summary: 'Rich 1:5 inverted AeroPress concentrate brewed for enjoying neat, diluting as an Americano, or topping with milk.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 24,
    doseStep: 1,
    dosePresets: [15, 18, 20],
    ratio: 5,
    waterTempC: 90,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom-stir',
        title: 'Full Pour & Brisk Stir',
        durationSec: 25,
        waterFraction: 1.0,
        instruction: 'Pour all water into inverted chamber and stir briskly for 10s to saturate every clump.',
        cue: 'Tight 1:5 concentrate ratio',
      },
      {
        id: 'top-up',
        title: 'Cap & Steep',
        durationSec: 65,
        waterFraction: 0,
        instruction: 'Secure filter cap, press out excess air gently, and steep undisturbed until 01:30.',
        cue: 'Ensure cap is locked tight',
      },
      {
        id: 'flip-press',
        title: 'Flip & Press',
        durationSec: 25,
        waterFraction: 0,
        instruction: 'Flip confidently onto a sturdy server and press smoothly over 25s until the hiss.',
        cue: 'Serve neat or dilute',
      },
    ],
  },

  // CLEVER DRIPPER
  {
    id: 'clever-water-first',
    methodId: 'clever',
    name: 'Water-First Clean Steep',
    summary: 'James Hoffmann’s water-first Clever Dripper method preventing filter clogging for a fast, sweet drawdown.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [15, 18, 20, 24],
    ratio: 16.67,
    waterTempC: 98,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'water-in',
        title: 'Pour Full Water First',
        durationSec: 15,
        waterFraction: 1.0,
        instruction: 'Rinse filter, pour all hot brew water into the Clever first, then add ground coffee on top.',
        cue: 'Water first prevents clogging',
      },
      {
        id: 'steep',
        title: 'Gentle Submerge & Steep',
        durationSec: 105,
        waterFraction: 0,
        instruction: 'Gently fold grounds below the surface with a spoon, place lid on, and steep until 02:00.',
        cue: 'Steep until 02:00',
      },
      {
        id: 'break-settle',
        title: 'Break Crust & Settle',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Stir surface gently to sink crust at 02:00, then rest 30s so grounds settle cleanly.',
        cue: 'Wait until 02:30',
      },
      {
        id: 'release',
        title: 'Place on Server & Drawdown',
        durationSec: 60,
        waterFraction: 0,
        instruction: 'Set Clever onto your carafe at 02:30 to open the valve and drain cleanly (~60s).',
        cue: 'Target finish ~03:30',
      },
    ],
  },
  {
    id: 'clever-classic',
    methodId: 'clever',
    name: 'Classic Immersion Release',
    summary: 'Full-bodied, forgiving grounds-first immersion steep with an initial bloom stir and smooth valve release.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [14, 18, 20, 24],
    ratio: 15,
    waterTempC: 94,
    recommendedGrind: 'medium-coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom-stir',
        title: 'Bloom & Gentle Stir',
        durationSec: 35,
        waterFraction: 0.25,
        instruction: 'Pour initial water over grounds and stir gently three times to wet every pocket.',
        cue: 'Ensure uniform saturation',
      },
      {
        id: 'steep',
        title: 'Top Up & Steep',
        durationSec: 125,
        waterFraction: 0.75,
        instruction: 'Add remaining water, cover with lid to retain heat, and steep undisturbed.',
        cue: 'Keep valve sealed off server',
      },
      {
        id: 'release',
        title: 'Release & Drawdown',
        durationSec: 50,
        waterFraction: 0,
        instruction: 'Place Clever onto carafe to trigger drawdown and swirl server before pouring.',
        cue: 'Target finish ~03:30',
      },
    ],
  },

  // KALITA WAVE
  {
    id: 'kalita-flatbed',
    methodId: 'kalita',
    name: 'Flat-Bed 4-Pulse',
    summary: 'Balanced Kalita Wave flat-bottom pulse profile harnessing 3-hole flow control for sweet, even extraction.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 32,
    doseStep: 1,
    dosePresets: [15, 18, 22, 26],
    ratio: 16,
    waterTempC: 93,
    recommendedGrind: 'medium',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom',
        durationSec: 45,
        waterFraction: 0.18,
        instruction: 'Wet entire flat coffee bed evenly; let degas until 0:45.',
        cue: 'Keep waves intact',
      },
      {
        id: 'pulse-1',
        title: 'First Pulse',
        durationSec: 35,
        waterFraction: 0.32,
        instruction: 'Pour slowly in tight circles from center outward, stopping before wavy walls.',
        cue: 'Halfway mark reached',
      },
      {
        id: 'pulse-2',
        title: 'Second Pulse',
        durationSec: 35,
        waterFraction: 0.25,
        instruction: 'Once slurry drops 1cm, pour smoothly to maintain consistent water column.',
        cue: 'Steady drip rhythm',
      },
      {
        id: 'pulse-3',
        title: 'Final Pulse & Drain',
        durationSec: 65,
        waterFraction: 0.25,
        instruction: 'Add final water weight, swirl gently to drop wall fines, and let drain cleanly.',
        cue: 'Finish near 03:00',
      },
    ],
  },

  // FRENCH PRESS
  {
    id: 'fp-hoffmann',
    methodId: 'french-press',
    name: 'Clean Immersion',
    summary: 'James Hoffmann’s Ultimate French Press method using boiling water, crust skimming, and gravity settling for a silt-free cup.',
    defaultDose: 30,
    minDose: 15,
    maxDose: 60,
    doseStep: 2,
    dosePresets: [18, 24, 30, 40, 50],
    ratio: 16.67,
    waterTempC: 100,
    recommendedGrind: 'medium-coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'pour',
        title: 'Full Pour & Steep',
        durationSec: 240,
        waterFraction: 1.0,
        instruction: 'Pour all boiling water briskly to wet all grounds, leave lid off, and steep 4 minutes.',
        cue: 'Crust forms on surface',
      },
      {
        id: 'break-skim',
        title: 'Break Crust & Skim',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Stir crust gently to sink grounds, then scoop off floating foam and fines with two spoons.',
        cue: 'Removes bitter fines',
      },
      {
        id: 'settle',
        title: 'Sediment Rest',
        durationSec: 300,
        waterFraction: 0,
        instruction: 'Place lid on top (plunger raised) and wait 5+ minutes undisturbed for fines to settle.',
        cue: 'Patience yields clarity',
      },
      {
        id: 'pour-cup',
        title: 'Surface Plunge & Decant',
        durationSec: 20,
        waterFraction: 0,
        instruction: 'Rest plunger mesh just beneath the liquid surface—do not press down—and pour gently.',
        cue: 'Leave last 15ml behind',
      },
    ],
  },
  {
    id: 'fp-classic-4m',
    methodId: 'french-press',
    name: 'Classic 4-Minute Press',
    summary: 'Rich, velvety everyday café press with bloom stir and smooth full plunge.',
    defaultDose: 24,
    minDose: 14,
    maxDose: 56,
    doseStep: 2,
    dosePresets: [16, 20, 24, 32, 45],
    ratio: 15,
    waterTempC: 94,
    recommendedGrind: 'coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom & Gentle Stir',
        durationSec: 45,
        waterFraction: 0.25,
        instruction: 'Pour first quarter of water, stir once gently with wooden paddle.',
        cue: 'Ensure uniform wetting',
      },
      {
        id: 'steep',
        title: 'Top Up & Steep',
        durationSec: 195,
        waterFraction: 0.75,
        instruction: 'Add remaining water, place lid with plunger raised, and steep undisturbed.',
        cue: 'Total steep 04:00',
      },
      {
        id: 'plunge',
        title: 'Slow Plunge & Serve',
        durationSec: 20,
        waterFraction: 0,
        instruction: 'Press plunger steadily to bottom and decant immediately so extraction halts.',
        cue: 'Do not leave in carafe',
      },
    ],
  },
];

export function getRecipesForMethod(methodId: BrewMethodId): BrewRecipe[] {
  return BREW_RECIPES.filter((r) => r.methodId === methodId);
}

export function getMethodById(methodId: BrewMethodId): BrewMethod {
  return BREW_METHODS.find((m) => m.id === methodId) ?? BREW_METHODS[0];
}

export function getRecipeById(recipeId: string): BrewRecipe {
  return BREW_RECIPES.find((r) => r.id === recipeId) ?? BREW_RECIPES[0];
}

export function getGrindById(grindId: GrindLevelId): GrindLevelSpec {
  return GRIND_LEVELS.find((g) => g.id === grindId) ?? GRIND_LEVELS[2];
}

export function getRecipeDurationSec(recipe: BrewRecipe): number {
  return recipe.steps.reduce((acc, s) => acc + s.durationSec, 0);
}

/**
 * Scales every step's pour weight, cumulative scale target, and step duration
 * to the selected dose, ratio, and optional custom target brew time.
 */
export function calculateBrewSteps(
  recipe: BrewRecipe,
  doseGrams: number,
  ratio: number,
  targetTimeSecOverride?: number
): {
  totalWaterGrams: number;
  totalDurationSec: number;
  steps: CalculatedBrewStep[];
} {
  const totalWaterGrams = Math.max(5, Math.round(doseGrams * ratio));
  let cumulative = 0;

  // Identify the last step that adds water/ice so rounding lands cleanly on totalWaterGrams
  let lastWaterStepIdx = -1;
  recipe.steps.forEach((step, idx) => {
    if (step.waterFraction > 0) {
      lastWaterStepIdx = idx;
    }
  });

  // Compute durations when a custom target time is set:
  // Preserve fixed bloom/pour/steep timings and apply deltas to the final drawdown/extraction step
  // unless clamping the final step below a safe minimum requires proportional fallback.
  const baseDurationSec = getRecipeDurationSec(recipe);
  const desiredTotalSec =
    typeof targetTimeSecOverride === 'number' &&
    Number.isFinite(targetTimeSecOverride) &&
    targetTimeSecOverride >= recipe.steps.length
      ? Math.round(targetTimeSecOverride)
      : baseDurationSec;

  let scaledDurations = recipe.steps.map((step) => step.durationSec);
  const deltaSec = desiredTotalSec - baseDurationSec;

  if (deltaSec !== 0 && scaledDurations.length > 0) {
    const lastIdx = scaledDurations.length - 1;
    const minLastStepSec = Math.min(10, Math.max(1, Math.round(recipe.steps[lastIdx].durationSec * 0.4)));
    const candidateLastSec = scaledDurations[lastIdx] + deltaSec;

    if (candidateLastSec >= minLastStepSec) {
      scaledDurations[lastIdx] = candidateLastSec;
    } else {
      const scaleFactor = baseDurationSec > 0 ? desiredTotalSec / baseDurationSec : 1;
      scaledDurations = recipe.steps.map((step) =>
        Math.max(1, Math.round(step.durationSec * scaleFactor))
      );
      const sumSoFar = scaledDurations.reduce((a, b) => a + b, 0);
      const diff = desiredTotalSec - sumSoFar;
      scaledDurations[lastIdx] = Math.max(1, scaledDurations[lastIdx] + diff);
    }
  }

  let elapsedSec = 0;

  const steps: CalculatedBrewStep[] = recipe.steps.map((step, idx) => {
    let pourGrams = 0;
    if (step.waterFraction > 0) {
      if (idx === lastWaterStepIdx) {
        pourGrams = Math.max(0, totalWaterGrams - cumulative);
      } else {
        const remaining = Math.max(0, totalWaterGrams - cumulative);
        const scaled = Math.max(1, Math.round(totalWaterGrams * step.waterFraction));
        pourGrams = Math.min(remaining, scaled);
      }
      cumulative += pourGrams;
    }

    const durationSec = scaledDurations[idx] ?? step.durationSec;
    const startSec = elapsedSec;
    const endSec = elapsedSec + durationSec;
    elapsedSec = endSec;

    return {
      ...step,
      durationSec,
      stepNumber: idx + 1,
      pourGrams,
      cumulativeGrams: cumulative,
      startSec,
      endSec,
    };
  });

  return {
    totalWaterGrams,
    totalDurationSec: elapsedSec,
    steps,
  };
}

export const INITIAL_SAMPLE_LOGS: BrewLogEntry[] = [];
