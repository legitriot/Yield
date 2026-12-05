import {
  BrewLogEntry,
  BrewMethod,
  BrewMethodId,
  BrewRecipe,
  CalculatedBrewStep,
  CoffeeBean,
  GrindLevelId,
  GrindLevelSpec,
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
  { id: 'french-press', name: 'French Press', shortName: 'Press', category: 'Full Immersion' },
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
  {
    id: 'bean-guji-wamena',
    name: 'Guji Wamena, Ethiopia',
    roaster: 'Xav Coffee Works',
    origin: 'Ethiopia · Landrace · 1950–2100m',
    process: 'anaerobic',
    roast: 'medium',
    tastingNotes: 'Floral, peach, strawberry, honey',
  },
];

export const GRIND_LEVELS: GrindLevelSpec[] = [
  {
    id: 'extra-fine',
    label: 'Extra Fine',
    shortLabel: 'Ex-Fine',
    microns: '200–300 μm',
    defaultClicks: 8,
    clickRange: [4, 11],
  },
  {
    id: 'fine',
    label: 'Fine',
    shortLabel: 'Fine',
    microns: '300–450 μm',
    defaultClicks: 14,
    clickRange: [10, 17],
  },
  {
    id: 'medium-fine',
    label: 'Medium-Fine',
    shortLabel: 'Med-Fine',
    microns: '450–650 μm',
    defaultClicks: 21,
    clickRange: [18, 24],
  },
  {
    id: 'medium',
    label: 'Medium',
    shortLabel: 'Medium',
    microns: '650–850 μm',
    defaultClicks: 26,
    clickRange: [24, 29],
  },
  {
    id: 'medium-coarse',
    label: 'Medium-Coarse',
    shortLabel: 'Med-Coarse',
    microns: '850–1050 μm',
    defaultClicks: 31,
    clickRange: [29, 34],
  },
  {
    id: 'coarse',
    label: 'Coarse',
    shortLabel: 'Coarse',
    microns: '1050–1300 μm',
    defaultClicks: 36,
    clickRange: [34, 42],
  },
];

export const GRIND_ORDER: GrindLevelId[] = GRIND_LEVELS.map((g) => g.id);

export const BREW_RECIPES: BrewRecipe[] = [
  // V60
  {
    id: 'v60-hoffmann-1cup',
    methodId: 'v60',
    name: '5-Pour Single Cup',
    summary: 'High thermal stability with five structured pulse pours for clarity and sweetness.',
    defaultDose: 15,
    minDose: 10,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [12, 15, 18, 22, 30],
    ratio: 16.7,
    waterTempC: 94,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom & Swirl',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Pour evenly to wet all grounds, then give the brewer two gentle swirls.',
        cue: 'Ensure no dry pockets',
      },
      {
        id: 'pour-2',
        title: 'Second Pulse',
        durationSec: 25,
        waterFraction: 0.2,
        instruction: 'Pour in tight concentric circles to lift slurry temperature.',
        cue: 'Steady medium flow',
      },
      {
        id: 'pour-3',
        title: 'Third Pulse',
        durationSec: 20,
        waterFraction: 0.2,
        instruction: 'Allow a 10s pause, then pour smoothly back to bed height.',
        cue: 'Keep kettle spout low',
      },
      {
        id: 'pour-4',
        title: 'Fourth Pulse',
        durationSec: 20,
        waterFraction: 0.2,
        instruction: 'Continue concentric pouring without hitting the paper walls.',
        cue: 'Maintain flat bed',
      },
      {
        id: 'pour-5',
        title: 'Final Pour & Drawdown',
        durationSec: 70,
        waterFraction: 0.2,
        instruction: 'Complete target water weight, give one gentle swirl, and wait for full drawdown.',
        cue: 'Target flat coffee bed',
      },
    ],
  },
  {
    id: 'v60-kasuya-46',
    methodId: 'v60',
    name: '4:6 Balance Method',
    summary: 'Splits brew water 40% for acidity-sweetness balance and 60% for strength.',
    defaultDose: 20,
    minDose: 12,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [15, 18, 20, 24, 30],
    ratio: 15,
    waterTempC: 92,
    recommendedGrind: 'medium-coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'p1',
        title: 'First Pour (Acidity)',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Saturate the bed evenly and allow full drawdown before pouring again.',
        cue: 'Coarser grind keeps flow fast',
      },
      {
        id: 'p2',
        title: 'Second Pour (Sweetness)',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Completes the first 40% phase; let water drain completely through the grounds.',
        cue: 'Defines cup sweetness',
      },
      {
        id: 'p3',
        title: 'Third Pour (Strength I)',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Begin the 60% body phase with a calm center-to-outer spiral.',
        cue: 'Avoid agitating walls',
      },
      {
        id: 'p4',
        title: 'Fourth Pour (Strength II)',
        durationSec: 40,
        waterFraction: 0.2,
        instruction: 'Wait until surface just exposes grounds, then add next equal pulse.',
        cue: 'Consistent pour height',
      },
      {
        id: 'p5',
        title: 'Fifth Pour & Finish',
        durationSec: 35,
        waterFraction: 0.2,
        instruction: 'Pour final fifth of total water and allow complete drawdown.',
        cue: 'Finish near 03:30',
      },
    ],
  },
  {
    id: 'v60-single-pour',
    methodId: 'v60',
    name: 'Continuous Center Pour',
    summary: 'Clean, repeatable two-stage pour-over ideal for high-volume café bar service.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [15, 18, 20, 25],
    ratio: 16,
    waterTempC: 93,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom',
        durationSec: 40,
        waterFraction: 0.18,
        instruction: 'Wet grounds thoroughly in a slow spiral and let CO2 degas.',
        cue: '3x coffee dose approx.',
      },
      {
        id: 'main-pour',
        title: 'Steady Main Pour',
        durationSec: 65,
        waterFraction: 0.82,
        instruction: 'Pour slowly in dime-sized circles at the center, maintaining a steady water level.',
        cue: 'Rate ~3.5g per second',
      },
      {
        id: 'drawdown',
        title: 'Swirl & Drawdown',
        durationSec: 55,
        waterFraction: 0,
        instruction: 'One clockwise swirl to wash high fines off the filter, then drain completely.',
        cue: 'Total time ~02:40',
      },
    ],
  },

  // ORIGAMI
  {
    id: 'origami-wave-sweet',
    methodId: 'origami',
    name: 'Flat-Filter 4-Pour',
    summary: 'Pairs Origami 20-rib airflow with a Kalita wave paper for balanced sweetness and silky body.',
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
        durationSec: 40,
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
        cue: 'Target finish ~02:35',
      },
    ],
  },
  {
    id: 'origami-conical-fast',
    methodId: 'origami',
    name: 'High-Clarity Conical',
    summary: 'Uses conical paper filters in the ribbed Origami cone for brisk flow and expressive aromatics.',
    defaultDose: 16,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [14, 16, 18, 24],
    ratio: 16.5,
    waterTempC: 94,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Bloom & Degas',
        durationSec: 45,
        waterFraction: 0.18,
        instruction: 'Saturate grounds evenly with a tight spiral; allow vigorous CO2 release.',
        cue: 'Fast rib airflow',
      },
      {
        id: 'pour-main',
        title: 'Steady Spiral Pour',
        durationSec: 55,
        waterFraction: 0.52,
        instruction: 'Pour smoothly in tight spirals from center outward to build slurry height.',
        cue: 'Keep spout close to bed',
      },
      {
        id: 'pour-finish',
        title: 'Center Finish & Drain',
        durationSec: 50,
        waterFraction: 0.3,
        instruction: 'Pour remaining water gently in the center and allow a crisp, clean drawdown.',
        cue: 'Finish near 02:30',
      },
    ],
  },

  // CHEMEX
  {
    id: 'chemex-classic',
    methodId: 'chemex',
    name: 'Classic Clean Carafe',
    summary: 'Heavy bonded square paper removes oils and fines for tea-like clarity and bright aromatics.',
    defaultDose: 30,
    minDose: 18,
    maxDose: 60,
    doseStep: 2,
    dosePresets: [20, 24, 30, 40, 50],
    ratio: 16.5,
    waterTempC: 94,
    recommendedGrind: 'medium-coarse',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom',
        title: 'Heavy Paper Bloom',
        durationSec: 45,
        waterFraction: 0.16,
        instruction: 'Pre-rinse filter thoroughly; pour to wet all grounds and swirl gently to release CO2.',
        cue: 'Keep spout channel open',
      },
      {
        id: 'pour-1',
        title: 'First Spiral Pour',
        durationSec: 50,
        waterFraction: 0.34,
        instruction: 'Pour slowly in steady concentric circles from the center, avoiding the thick paper rim.',
        cue: 'Build halfway slurry',
      },
      {
        id: 'pour-2',
        title: 'Second Spiral Pour',
        durationSec: 50,
        waterFraction: 0.3,
        instruction: 'Once slurry drops midway, resume calm circular pouring to maintain brew temperature.',
        cue: 'Steady even flow',
      },
      {
        id: 'drawdown',
        title: 'Final Top-Up & Drawdown',
        durationSec: 95,
        waterFraction: 0.2,
        instruction: 'Add final water weight, give one soft swirl, and allow the thick filter to drain cleanly.',
        cue: 'Target finish ~04:00',
      },
    ],
  },
  {
    id: 'chemex-single',
    methodId: 'chemex',
    name: 'Single-Cup Clarity',
    summary: 'Scaled-down 3-stage Chemex profile for crisp, floral single servings without stalling.',
    defaultDose: 20,
    minDose: 15,
    maxDose: 36,
    doseStep: 1,
    dosePresets: [16, 20, 24, 30],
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
    summary: 'Zero-bypass valve percolation with shower dispersion cap for ultra-even high extraction.',
    defaultDose: 20,
    minDose: 12,
    maxDose: 32,
    doseStep: 1,
    dosePresets: [15, 18, 20, 25],
    ratio: 17,
    waterTempC: 96,
    recommendedGrind: 'medium',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom-closed',
        title: 'Valve-Closed Bloom Steep',
        durationSec: 45,
        waterFraction: 0.2,
        instruction: 'Close valve completely, pour bloom through dispersion cap, and gently WDT or swirl.',
        cue: 'Valve CLOSED for full soak',
      },
      {
        id: 'pulse-1',
        title: 'Open Valve & First Pulse',
        durationSec: 45,
        waterFraction: 0.35,
        instruction: 'Open valve to halfway–full and pour smoothly onto dispersion cap to maintain 1.5cm water column.',
        cue: 'Even shower distribution',
      },
      {
        id: 'pulse-2',
        title: 'Second Pulse',
        durationSec: 40,
        waterFraction: 0.25,
        instruction: 'Wait until liquid nears bed surface, then add next steady pulse through cap.',
        cue: 'Zero wall bypass',
      },
      {
        id: 'finish-drain',
        title: 'Final Pulse & Drawdown',
        durationSec: 70,
        waterFraction: 0.2,
        instruction: 'Pour final water weight, give one calm swirl with valve open, and drain to flat bed.',
        cue: 'Finish near 03:20',
      },
    ],
  },
  {
    id: 'pulsar-hybrid',
    methodId: 'pulsar',
    name: 'Sweet Immersion Hybrid',
    summary: 'Combines an extended valve-closed steep with a slow controlled valve release for syrupy clarity.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [15, 18, 20, 24],
    ratio: 16,
    waterTempC: 94,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom-steep',
        title: 'Closed Bloom Steep',
        durationSec: 40,
        waterFraction: 0.22,
        instruction: 'With valve closed, pour bloom water through cap and give two gentle swirls.',
        cue: 'Valve CLOSED',
      },
      {
        id: 'full-steep',
        title: 'Top-Up Immersion',
        durationSec: 75,
        waterFraction: 0.78,
        instruction: 'Keep valve closed, pour remaining water smoothly through cap, and steep calmly.',
        cue: 'Retains full heat',
      },
      {
        id: 'valve-drawdown',
        title: 'Controlled Valve Release',
        durationSec: 65,
        waterFraction: 0,
        instruction: 'Open valve gradually to half–open for a slow, even percolation drawdown.',
        cue: 'Target finish ~03:00',
      },
    ],
  },

  // ESPRESSO
  {
    id: 'esp-classic-1-2',
    methodId: 'espresso',
    name: 'Classic 1:2 Espresso',
    summary: 'Syrupy body and balanced sweetness pulled at 9 bar with a brief pre-wet.',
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
    summary: 'Coarser grind and lower 6-bar pressure for fast, juicy, high-clarity espresso.',
    defaultDose: 18,
    minDose: 14,
    maxDose: 22,
    doseStep: 0.5,
    dosePresets: [16, 18, 19, 20],
    ratio: 2.8,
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
        cue: 'Zero channeling resistance',
      },
      {
        id: 'flow',
        title: '6-Bar Fast Pull',
        durationSec: 13,
        waterFraction: 0.85,
        instruction: 'Pull briskly to target yield at 6 bar max peak pressure; stop cleanly.',
        cue: 'Bright, tea-like clarity',
      },
    ],
  },
  {
    id: 'esp-blooming',
    methodId: 'espresso',
    name: 'Blooming Light Roast',
    summary: 'Extended soak phase opens dense high-elevation light roasts for high extraction.',
    defaultDose: 19,
    minDose: 15,
    maxDose: 23,
    doseStep: 0.5,
    dosePresets: [17, 18, 19, 20],
    ratio: 2.5,
    waterTempC: 94,
    recommendedGrind: 'extra-fine',
    yieldLabel: 'Yield',
    steps: [
      {
        id: 'fill',
        title: 'Puck Fill',
        durationSec: 5,
        waterFraction: 0.05,
        instruction: 'Fill headspace at low flow until scale registers first 1–2 grams.',
        cue: 'Gentle saturation',
      },
      {
        id: 'bloom-soak',
        title: 'Pause & Bloom',
        durationSec: 15,
        waterFraction: 0.05,
        instruction: 'Drop pressure to zero and allow puck to degas and swell uniformly.',
        cue: 'Hold steady soak',
      },
      {
        id: 'pull',
        title: 'Declining Extraction',
        durationSec: 20,
        waterFraction: 0.9,
        instruction: 'Ramp to 8 bar and gently decline to 6 bar through target beverage weight.',
        cue: 'Sweet, clean finish',
      },
    ],
  },

  // AEROPRESS
  {
    id: 'aero-standard',
    methodId: 'aeropress',
    name: 'Standard Upright',
    summary: 'Clean, rounded filter cup with low agitation and a slow, even air press.',
    defaultDose: 14,
    minDose: 10,
    maxDose: 22,
    doseStep: 1,
    dosePresets: [11, 14, 16, 18],
    ratio: 15.5,
    waterTempC: 91,
    recommendedGrind: 'medium-fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'pour',
        title: 'Full Pour & Seal',
        durationSec: 20,
        waterFraction: 1.0,
        instruction: 'Pour all brew water quickly, then insert plunger 1cm to create vacuum seal.',
        cue: 'Prevents premature drip',
      },
      {
        id: 'steep',
        title: 'Calm Steep',
        durationSec: 100,
        waterFraction: 0,
        instruction: 'Leave undisturbed to extract cleanly without harsh fines.',
        cue: 'Wait until 02:00',
      },
      {
        id: 'swirl-settle',
        title: 'Swirl & Settle',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Hold chamber and mug together, give one gentle swirl, let grounds settle.',
        cue: 'Levels the coffee bed',
      },
      {
        id: 'press',
        title: 'Slow Plunge',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Press gently with steady body weight; stop immediately at the hiss.',
        cue: 'Do not force air',
      },
    ],
  },
  {
    id: 'aero-inverted',
    methodId: 'aeropress',
    name: 'Inverted Concentrate',
    summary: 'Full-bodied, rich extraction brewed inverted for zero bypass before pressing.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 24,
    doseStep: 1,
    dosePresets: [15, 18, 20],
    ratio: 10,
    waterTempC: 88,
    recommendedGrind: 'fine',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'bloom-stir',
        title: 'Bloom & Agitate',
        durationSec: 30,
        waterFraction: 0.35,
        instruction: 'Pour initial water into inverted chamber and stir briskly 5 times.',
        cue: 'Break all dry clumps',
      },
      {
        id: 'top-up',
        title: 'Top Up & Cap',
        durationSec: 45,
        waterFraction: 0.65,
        instruction: 'Add remaining water, wet paper filter in cap, twist cap securely on.',
        cue: 'Press out excess air',
      },
      {
        id: 'flip-press',
        title: 'Flip & Press',
        durationSec: 35,
        waterFraction: 0,
        instruction: 'Invert onto sturdy server and apply smooth, gradual downward pressure.',
        cue: 'Serve neat or dilute',
      },
    ],
  },

  // CLEVER DRIPPER
  {
    id: 'clever-water-first',
    methodId: 'clever',
    name: 'Water-First Clean Steep',
    summary: 'Adding water before ground coffee prevents paper clogging for a fast, sweet drawdown.',
    defaultDose: 15,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [12, 15, 18, 22, 26],
    ratio: 16,
    waterTempC: 94,
    recommendedGrind: 'medium',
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
        instruction: 'Gently fold grounds below the surface with a spoon, place lid on, and steep undisturbed.',
        cue: 'Steep until 02:00',
      },
      {
        id: 'break-settle',
        title: 'Break Crust & Settle',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Give one calm surface stir to sink floating grounds, then rest 30s to form a clean filter bed.',
        cue: 'Wait before releasing valve',
      },
      {
        id: 'release',
        title: 'Place on Server & Drawdown',
        durationSec: 45,
        waterFraction: 0,
        instruction: 'Set Clever onto your carafe to open the bottom valve and let it drain cleanly.',
        cue: 'Target finish ~03:15',
      },
    ],
  },
  {
    id: 'clever-classic',
    methodId: 'clever',
    name: 'Classic Immersion Release',
    summary: 'Full-bodied, forgiving immersion steep with an initial bloom stir and smooth valve release.',
    defaultDose: 18,
    minDose: 12,
    maxDose: 30,
    doseStep: 1,
    dosePresets: [14, 18, 20, 24],
    ratio: 15,
    waterTempC: 93,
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
    summary: 'Even, sweet extraction taking advantage of the Kalita Wave flat bottom and 3-hole flow restriction.',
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
        durationSec: 40,
        waterFraction: 0.18,
        instruction: 'Wet entire flat coffee bed evenly; let rise and settle.',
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
        instruction: 'Add final water weight and allow an undisturbed flat-bed drawdown.',
        cue: 'Finish near 02:55',
      },
    ],
  },

  // FRENCH PRESS
  {
    id: 'fp-hoffmann',
    methodId: 'french-press',
    name: 'Clean Immersion',
    summary: 'Full immersion texture without silt by breaking the crust, skimming foam, and resting.',
    defaultDose: 30,
    minDose: 15,
    maxDose: 60,
    doseStep: 2,
    dosePresets: [18, 24, 30, 40, 50],
    ratio: 16.5,
    waterTempC: 95,
    recommendedGrind: 'medium',
    yieldLabel: 'Water',
    steps: [
      {
        id: 'pour',
        title: 'Full Pour & Steep',
        durationSec: 240,
        waterFraction: 1.0,
        instruction: 'Pour all hot water briskly to wet all grounds, leave lid off, and steep 4 minutes.',
        cue: 'Crust forms on surface',
      },
      {
        id: 'break-skim',
        title: 'Break Crust & Skim',
        durationSec: 30,
        waterFraction: 0,
        instruction: 'Stir surface gently to sink grounds, then scoop off floating foam and oils with two spoons.',
        cue: 'Removes bitter fines',
      },
      {
        id: 'settle',
        title: 'Sediment Rest',
        durationSec: 300,
        waterFraction: 0,
        instruction: 'Wait 5 minutes undisturbed so fine particles settle cleanly to the bottom.',
        cue: 'Patience yields clarity',
      },
      {
        id: 'pour-cup',
        title: 'Surface Plunge & Decant',
        durationSec: 20,
        waterFraction: 0,
        instruction: 'Rest plunger mesh just at the liquid surface—do not plunge down—and pour gently.',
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

  // Compute scaled durations when a custom target time is set
  const baseDurationSec = getRecipeDurationSec(recipe);
  const desiredTotalSec =
    typeof targetTimeSecOverride === 'number' &&
    Number.isFinite(targetTimeSecOverride) &&
    targetTimeSecOverride >= recipe.steps.length
      ? Math.round(targetTimeSecOverride)
      : baseDurationSec;

  const scaleFactor = baseDurationSec > 0 ? desiredTotalSec / baseDurationSec : 1;
  const scaledDurations = recipe.steps.map((step) =>
    Math.max(1, Math.round(step.durationSec * scaleFactor))
  );

  // Adjust final step by any small rounding remainder so total matches desiredTotalSec exactly
  if (scaledDurations.length > 0) {
    const sumSoFar = scaledDurations.reduce((a, b) => a + b, 0);
    const diff = desiredTotalSec - sumSoFar;
    const lastIdx = scaledDurations.length - 1;
    scaledDurations[lastIdx] = Math.max(1, scaledDurations[lastIdx] + diff);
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

export const INITIAL_SAMPLE_LOGS: BrewLogEntry[] = [
  {
    id: 'seed-log-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    methodId: 'v60',
    methodName: 'V60',
    recipeId: 'v60-single-pour',
    recipeName: 'Continuous Center Pour',
    beanId: 'bean-el-naranjo',
    coffeeName: 'El Naranjo, Honduras',
    doseGrams: 18,
    yieldGrams: 270,
    ratio: 15,
    waterTempC: 92,
    grindLevel: 'medium-fine',
    grinderClicks: 22,
    actualTimeSec: 145,
    targetTimeSec: 160,
    balance: 'balanced',
    rating: 4,
    notes: 'Xav Coffee Works · Catuai Natural (Agtron 80). Apple, melon, black tea, dark chocolate. 1:15 at 22 clicks, 92°C finished in 02:25 — re-taste to verify balance.',
  },
  {
    id: 'seed-log-2',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    methodId: 'v60',
    methodName: 'V60',
    recipeId: 'v60-single-pour',
    recipeName: 'Continuous Center Pour',
    beanId: 'bean-guji-wamena',
    coffeeName: 'Guji Wamena, Ethiopia',
    doseGrams: 18,
    yieldGrams: 270,
    ratio: 15,
    waterTempC: 92,
    grindLevel: 'medium',
    grinderClicks: 24,
    actualTimeSec: 150,
    targetTimeSec: 160,
    balance: 'balanced',
    rating: 5,
    notes: 'Xav Coffee Works · Anaerobic Natural (18 days post-roast). Amazing cup — expressive floral, peach, strawberry, and honey at 24 clicks and 92°C.',
  },
  {
    id: 'seed-log-3',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
    methodId: 'clever',
    methodName: 'Clever',
    recipeId: 'clever-classic',
    recipeName: 'Classic Immersion Release',
    beanId: 'bean-el-naranjo',
    coffeeName: 'El Naranjo, Honduras',
    doseGrams: 18,
    yieldGrams: 270,
    ratio: 15,
    waterTempC: 94,
    grindLevel: 'medium-fine',
    grinderClicks: 22,
    actualTimeSec: 150,
    targetTimeSec: 210,
    balance: 'under',
    rating: 3,
    notes: 'Under-extracted with a fast 15s drawdown at 22 clicks. Drop grind to 20 clicks for next immersion.',
  },
  {
    id: 'seed-log-4',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    methodId: 'espresso',
    methodName: 'Espresso',
    recipeId: 'esp-classic-1-2',
    recipeName: 'Classic 1:2 Espresso',
    beanId: 'bean-guji-wamena',
    coffeeName: 'Guji Wamena, Ethiopia',
    doseGrams: 18,
    yieldGrams: 40,
    ratio: 2.2,
    waterTempC: 90,
    grindLevel: 'fine',
    grinderClicks: 11,
    actualTimeSec: 25,
    targetTimeSec: 29,
    balance: 'balanced',
    rating: 5,
    notes: 'Roastery espresso target: 18g in, 40g out at 90°C in 25s. Juicy strawberry, peach, and honey sweetness.',
  },
  {
    id: 'seed-log-5',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    methodId: 'espresso',
    methodName: 'Espresso',
    recipeId: 'esp-classic-1-2',
    recipeName: 'Classic 1:2 Espresso',
    beanId: 'bean-el-naranjo',
    coffeeName: 'El Naranjo, Honduras',
    doseGrams: 17,
    yieldGrams: 36,
    ratio: 2.1,
    waterTempC: 93,
    grindLevel: 'extra-fine',
    grinderClicks: 9,
    actualTimeSec: 10,
    targetTimeSec: 26,
    balance: 'under',
    rating: 2,
    notes: 'Under-extracted at both 9 & 11 clicks (10s vs 26s target) — likely puck channeling. Re-check WDT and tamp prep.',
  },
  {
    id: 'seed-log-6',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 44).toISOString(),
    methodId: 'clever',
    methodName: 'Clever',
    recipeId: 'clever-water-first',
    recipeName: 'Water-First Clean Steep',
    beanId: 'bean-guji-wamena',
    coffeeName: 'Guji Wamena, Ethiopia',
    doseGrams: 15,
    yieldGrams: 255,
    ratio: 17,
    waterTempC: 94,
    grindLevel: 'medium',
    grinderClicks: 24,
    actualTimeSec: 270,
    targetTimeSec: 195,
    balance: 'balanced',
    rating: 5,
    notes: 'Roastery immersion profile (1:17 at 94°C, 04:30 total). Clean honeyed body with bright peach and floral finish.',
  },
  {
    id: 'seed-log-7',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 58).toISOString(),
    methodId: 'v60',
    methodName: 'V60',
    recipeId: 'v60-hoffmann-1cup',
    recipeName: '5-Pour Single Cup',
    beanId: 'bean-guji-wamena',
    coffeeName: 'Guji Wamena, Ethiopia',
    doseGrams: 15,
    yieldGrams: 225,
    ratio: 15,
    waterTempC: 92,
    grindLevel: 'medium-fine',
    grinderClicks: 22,
    actualTimeSec: 172,
    targetTimeSec: 180,
    balance: 'over',
    rating: 4,
    notes: 'Slightly tight drawdown at 22 clicks; opened 2 clicks coarser to 24 for cleaner floral clarity.',
  },
];
