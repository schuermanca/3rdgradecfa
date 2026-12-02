import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';

// ============================================================================
// OPTIONAL CLOUD SYNC (FIREBASE FIRESTORE)
// Paste your Firebase config below so all 7 WRPS schools sync live across
// devices and keep 100% of scores whenever you update code on GitHub.
// Leave apiKey empty ("") to run immediately using browser storage.
// ============================================================================
const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};

let db = null;
if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId) {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    db = getFirestore(app);
  } catch (e) {
    console.error('Firebase init error:', e);
  }
}

const STORAGE_KEY = 'wrps_math_garden_v1';

// ============================================================================
// WRPS DISTRICT & 7 ELEMENTARY SCHOOLS (COLOR-CODED, PICTURE-FREE BADGES)
// ============================================================================
const DISTRICT_SCHOOLS = [
  'Grant Elementary',
  'Grove Elementary',
  'Howe Elementary',
  'Mead Elementary',
  'Think Academy',
  'Washington Elementary',
  'Woodside Elementary'
];

const SCHOOL_THEMES = {
  WRPS: {
    border: '#111827',
    accent: '#E11D24',
    primary: '#E11D24',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-300 text-red-800',
    topText: 'WRPS',
    mainText: 'WISCONSIN RAPIDS',
    subText: 'PUBLIC SCHOOLS'
  },
  'Grant Elementary': {
    border: '#111827',
    accent: '#6B141A',
    primary: '#6B141A',
    secondary: '#111827',
    badgeBg: 'bg-rose-50 border-rose-300 text-rose-950',
    topText: 'GRANT',
    mainText: 'GRANT',
    subText: 'ELEMENTARY'
  },
  'Grove Elementary': {
    border: '#111827',
    accent: '#15803D',
    primary: '#15803D',
    secondary: '#111827',
    badgeBg: 'bg-emerald-50 border-emerald-300 text-emerald-900',
    topText: 'GROVE',
    mainText: 'GROVE',
    subText: 'ELEMENTARY'
  },
  'Howe Elementary': {
    border: '#111827',
    accent: '#B91C1C',
    primary: '#B91C1C',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-300 text-red-900',
    topText: 'HOWE',
    mainText: 'HOWE',
    subText: 'ELEMENTARY'
  },
  'Mead Elementary': {
    border: '#2E4A9E',
    accent: '#FACC15',
    primary: '#2E4A9E',
    secondary: '#111827',
    badgeBg: 'bg-blue-50 border-blue-300 text-blue-900',
    topText: 'MEAD',
    mainText: 'MEAD',
    subText: 'ELEMENTARY'
  },
  'Think Academy': {
    border: '#111827',
    accent: '#EF2323',
    primary: '#EF2323',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-300 text-red-900',
    topText: 'THINK',
    mainText: 'THINK',
    subText: 'ACADEMY'
  },
  'Washington Elementary': {
    border: '#111827',
    accent: '#EAB308',
    primary: '#262B7A',
    secondary: '#111827',
    badgeBg: 'bg-indigo-50 border-indigo-300 text-indigo-950',
    topText: 'WASHINGTON',
    mainText: 'WASHINGTON',
    subText: 'ELEMENTARY'
  },
  'Woodside Elementary': {
    border: '#111827',
    accent: '#B83333',
    primary: '#B83333',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-300 text-red-900',
    topText: 'WOODSIDE',
    mainText: 'WOODSIDE',
    subText: 'ELEMENTARY'
  }
};

function SchoolLogoBadge({ school = 'WRPS', className = 'h-12 w-auto' }) {
  const theme = SCHOOL_THEMES[school] || SCHOOL_THEMES.WRPS;
  const isWrps = school === 'WRPS' || !SCHOOL_THEMES[school];

  return (
    <svg
      viewBox="0 0 240 120"
      className={className}
      role="img"
      aria-label={`${theme.mainText} ${theme.subText}`}
    >
      <rect
        x="3"
        y="3"
        width="234"
        height="114"
        rx="12"
        fill="#FFFFFF"
        stroke={theme.border}
        strokeWidth="4"
      />
      <line x1="16" y1="22" x2="224" y2="22" stroke={theme.accent} strokeWidth="5" />
      <text
        x="120"
        y="66"
        textAnchor="middle"
        fontFamily="Arial Black, Impact, system-ui, sans-serif"
        fontWeight="900"
        fontSize={isWrps ? '19' : theme.mainText.length > 8 ? '23' : '30'}
        letterSpacing="0.8"
        fill={theme.primary}
      >
        {theme.mainText}
      </text>
      <line x1="16" y1="80" x2="224" y2="80" stroke={theme.border} strokeWidth="3.5" />
      <text
        x="120"
        y="103"
        textAnchor="middle"
        fontFamily="Arial Black, system-ui, sans-serif"
        fontWeight="900"
        fontSize="15.5"
        letterSpacing="1.4"
        fill={theme.secondary}
      >
        {theme.subText}
      </text>
    </svg>
  );
}

// ============================================================================
// STUDENT ANIMAL BUDDIES
// ============================================================================
const STUDENT_BUDDIES = [
  { emoji: '🦊', label: 'Fox', bg: 'bg-orange-100 border-orange-300' },
  { emoji: '🦉', label: 'Owl', bg: 'bg-amber-100 border-amber-300' },
  { emoji: '🐢', label: 'Turtle', bg: 'bg-emerald-100 border-emerald-300' },
  { emoji: '🐻', label: 'Bear', bg: 'bg-yellow-100 border-yellow-300' },
  { emoji: '🐬', label: 'Dolphin', bg: 'bg-sky-100 border-sky-300' },
  { emoji: '🦋', label: 'Butterfly', bg: 'bg-purple-100 border-purple-300' },
  { emoji: '🐼', label: 'Panda', bg: 'bg-slate-100 border-slate-300' },
  { emoji: '🦁', label: 'Lion', bg: 'bg-amber-100 border-amber-400' },
  { emoji: '🐸', label: 'Frog', bg: 'bg-lime-100 border-lime-300' },
  { emoji: '🦄', label: 'Unicorn', bg: 'bg-pink-100 border-pink-300' },
  { emoji: '🐶', label: 'Puppy', bg: 'bg-orange-50 border-orange-300' },
  { emoji: '🐧', label: 'Penguin', bg: 'bg-cyan-100 border-cyan-300' }
];

// ============================================================================
// EXACT 4-STAGE "MY MATH GARDEN" GRAPHIC
// ============================================================================
function GardenStageGraphic({ stage = 'not_started', size = 'md' }) {
  const dimClass = size === 'sm' ? 'w-9 h-9' : 'w-16 h-16';

  if (stage === 'mastered') {
    const points = [];
    const spikes = 16;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 30 : 25.5;
      const angle = (i * Math.PI) / spikes;
      points.push(
        `${(36 + r * Math.cos(angle)).toFixed(1)},${(36 + r * Math.sin(angle)).toFixed(1)}`
      );
    }
    return (
      <svg viewBox="0 0 72 72" className={dimClass} aria-hidden="true">
        <polygon
          points={points.join(' ')}
          fill="#FACC15"
          stroke="#EAB308"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="36" cy="36" r="21" fill="#1E3A8A" />
        <path
          d="M26 36.5 L33 43.5 L47 28.5"
          fill="none"
          stroke="#FACC15"
          strokeWidth="4.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 72 72" className={dimClass} aria-hidden="true">
      {(stage === 'growing' || stage === 'almost') && (
        <g>
          <line
            x1="36"
            y1="44"
            x2="36"
            y2={stage === 'almost' ? '22' : '29'}
            stroke="#16A34A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M36 37 C27 37 24 30 27 27 C31 27 35 32 36 37 Z"
            fill="#22C55E"
            stroke="#15803D"
            strokeWidth="1.3"
          />
          <path
            d="M36 35 C45 35 48 28 45 25 C41 25 37 30 36 35 Z"
            fill="#22C55E"
            stroke="#15803D"
            strokeWidth="1.3"
          />
        </g>
      )}

      {stage === 'almost' && (
        <g>
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={36 + 7.2 * Math.cos(rad)}
                cy={16 + 7.2 * Math.sin(rad)}
                r="4.6"
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="1.1"
              />
            );
          })}
          <circle
            cx="36"
            cy="16"
            r="4.6"
            fill="#A16207"
            stroke="#713F12"
            strokeWidth="1.1"
          />
        </g>
      )}

      {stage === 'not_started' && (
        <path
          d="M27 44 Q36 37 45 44 Z"
          fill="#854D27"
          stroke="#5C3419"
          strokeWidth="1.2"
        />
      )}

      <polygon
        points="24,49 48,49 45,67 27,67"
        fill="#C07A4B"
        stroke="#7C4724"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect
        x="21.5"
        y="43.5"
        width="29"
        height="6"
        rx="2"
        fill="#CE8655"
        stroke="#7C4724"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function getPlantStageFromScore(score) {
  if (score === null || score === undefined) return 'not_started';
  if (score >= 80) return 'mastered';
  if (score >= 60) return 'almost';
  return 'growing';
}

// ============================================================================
// BRIDGES 3RD GRADE CURRICULUM (30 MODULES ACROSS UNITS 1-7)
// ============================================================================
const UNIT_TITLES = {
  1: 'Addition & Subtraction Patterns',
  2: 'Introduction to Multiplication',
  3: 'Multi-Digit Addition & Subtraction',
  4: 'Time, Mass, Volume & Data',
  5: 'Multiplication, Division & Area',
  6: 'Geometry',
  7: 'Extending Multiplication & Fractions'
};

const MODULES = [
  // UNIT 1
  {
    id: 'u1_m1',
    unit: 1,
    shortLabel: 'Mod 1',
    title: 'Addition Facts to 20',
    ccss: '3.OA.9 / 2.OA.2',
    manipulatives: 'Double Ten-Frames, Unifix Cubes, Number Rack (Rekenrek)',
    misconception: 'Counting all by ones instead of using Make-Ten or Doubles +1/-1.',
    guidedBridge: 'Build 8 + 5 on a double ten-frame. Slide 2 beads to complete 10, then add 3.',
    enrichment: 'Write two different Make-Ten equations that equal 17 and explain the pattern.'
  },
  {
    id: 'u1_m2',
    unit: 1,
    shortLabel: 'Mod 2',
    title: 'Subtraction Facts to 20',
    ccss: '3.OA.9 / 2.OA.2',
    manipulatives: 'Number Rack, Open Number Line',
    misconception: 'Reversing digits when subtracting (e.g., 14 - 8 = 14) or miscounting jumps.',
    guidedBridge: 'Use Think-Addition on an open number line: start at 8, jump +2 to 10, then +4 to 14.',
    enrichment: 'Create a fact family triangle for 7, 9, and 16 with two subtraction word problems.'
  },
  {
    id: 'u1_m3',
    unit: 1,
    shortLabel: 'Mod 3',
    title: 'Double-Digit Addition',
    ccss: '3.NBT.2',
    manipulatives: 'Base-Ten Pieces, Open Number Line',
    misconception: 'Forgetting to regroup 10 ones into a ten when adding tens and ones.',
    guidedBridge: 'Model 38 + 25 with Base-Ten strips/units; trade 10 units for 1 ten strip.',
    enrichment: 'Solve 47 + 36 using two different Bridges strategies (Split vs. Give & Take).'
  },
  {
    id: 'u1_m4',
    unit: 1,
    shortLabel: 'Mod 4',
    title: 'Adding & Subtracting Strategies',
    ccss: '3.NBT.2',
    manipulatives: 'Open Number Line, 100s Grid',
    misconception: 'Subtracting the smaller digit from the larger digit regardless of position.',
    guidedBridge: 'Use Constant Difference or Finding the Distance on an open number line from 38 to 63.',
    enrichment: 'Explain why 72 - 39 gives the exact same answer as 73 - 40.'
  },
  // UNIT 2
  {
    id: 'u2_m1',
    unit: 2,
    shortLabel: 'Mod 1',
    title: 'Equal Groups',
    ccss: '3.OA.1',
    manipulatives: 'Loop Cards, Tile Counters, Plates & Cubes',
    misconception: 'Adding the number of groups and items per group instead of multiplying.',
    guidedBridge: 'Build 4 loops with 3 cubes inside each; write both repeated addition and 4 × 3.',
    enrichment: 'Draw two different equal-group models that both have a product of 24.'
  },
  {
    id: 'u2_m2',
    unit: 2,
    shortLabel: 'Mod 2',
    title: 'Arrays & Number Lines',
    ccss: '3.OA.1 / 3.OA.3',
    manipulatives: 'Colored Tiles, Grid Paper, Number Line Strips',
    misconception: 'Confusing rows (horizontal) with columns (vertical) or skipping zero on number lines.',
    guidedBridge: 'Build a 3-by-5 tile array, then trace 3 equal jumps of 5 starting at 0.',
    enrichment: 'Rotate a 4 × 6 array 90 degrees and prove why the total tiles stay identical.'
  },
  {
    id: 'u2_m3',
    unit: 2,
    shortLabel: 'Mod 3',
    title: 'Ratio Tables & Known Facts',
    ccss: '3.OA.5 / 3.OA.7',
    manipulatives: 'Ratio Table Strips, Multiplication Grid',
    misconception: 'Adding +1 to the bottom row when the top row increases by +1.',
    guidedBridge: 'Fill in a ratio table for 1, 2, 4, and 5 groups by doubling and adding known rows.',
    enrichment: 'Use 5 × 7 and 2 × 7 in a ratio table to find 7 × 7 and 14 × 7.'
  },
  {
    id: 'u2_m4',
    unit: 2,
    shortLabel: 'Mod 4',
    title: 'Choosing a Strategy',
    ccss: '3.OA.3 / 3.OA.7',
    manipulatives: 'Strategy Anchor Chart, Word Problem Cards',
    misconception: 'Picking an operation from a single keyword without modeling the story action.',
    guidedBridge: 'Act out the story with counters first, identify groups vs. total, then write the equation.',
    enrichment: 'Write a 2-step multiplication and addition story problem with an answer of 34.'
  },
  // UNIT 3 (INCLUDES FOCUS A: ADDITION ONLY & FOCUS B: SUBTRACTION ONLY)
  {
    id: 'u3_m1',
    unit: 3,
    shortLabel: 'Mod 1',
    title: 'Rounding to Nearest 10 & 100',
    ccss: '3.NBT.1',
    manipulatives: 'Number Line with Midpoint Markers (5s and 50s)',
    misconception: 'Rounding down at the exact midpoint (e.g., 45 → 40) or changing the hundreds digit incorrectly.',
    guidedBridge: 'Plot the number between its two benchmark tens/hundreds and circle the midpoint.',
    enrichment: 'Find all whole numbers that round to 300 when rounded to the nearest hundred.'
  },
  {
    id: 'u3_m2',
    unit: 3,
    shortLabel: 'Mod 2',
    title: 'Multi-Digit Addition Strategies',
    ccss: '3.NBT.2',
    manipulatives: 'Base-Ten Pieces, Open Number Line',
    misconception: 'Place-value alignment errors when adding 3-digit numbers with a 2-digit number.',
    guidedBridge: 'Use Give & Take to turn 298 + 145 into 300 + 143 on an open number line.',
    enrichment: 'Compare Give & Take vs. Place-Value Splitting on 467 + 285.'
  },
  {
    id: 'u3_fa',
    unit: 3,
    shortLabel: 'Focus A',
    title: 'Focus A: Addition Only',
    ccss: '3.NBT.2',
    manipulatives: 'Base-Ten Blocks, Place-Value Mats, Open Number Line',
    misconception: 'Forgetting to carry/regroup across both the ones and tens places in 3-digit addition.',
    guidedBridge: 'Add hundreds, tens, and ones in expanded form (partial sums) before combining.',
    enrichment: 'Find the missing digits in a 3-digit addition equation requiring two regroupings.'
  },
  {
    id: 'u3_m3',
    unit: 3,
    shortLabel: 'Mod 3',
    title: 'Multi-Digit Subtraction Strategies',
    ccss: '3.NBT.2',
    manipulatives: 'Open Number Line, Base-Ten Pieces',
    misconception: 'Errors when subtracting across a zero in the tens place (e.g., 403 - 158).',
    guidedBridge: 'Use Constant Difference (+2 to both numbers: 405 - 160) or count up on a number line.',
    enrichment: 'Solve 500 - 267 using two different subtraction strategies and verify with addition.'
  },
  {
    id: 'u3_fb',
    unit: 3,
    shortLabel: 'Focus B',
    title: 'Focus B: Subtraction Only',
    ccss: '3.NBT.2',
    manipulatives: 'Open Number Line, Base-Ten Regrouping Mat',
    misconception: 'Subtracting bottom-from-top in the ones/tens columns instead of trading a hundred/ten.',
    guidedBridge: 'Trade 1 hundred for 10 tens with Base-Ten pieces, or jump up from the subtrahend.',
    enrichment: 'Create a subtraction problem with a difference of 175 where the top number has a zero.'
  },
  {
    id: 'u3_m4',
    unit: 3,
    shortLabel: 'Mod 4',
    title: 'Multi-Step Addition & Subtraction',
    ccss: '3.OA.8 / 3.NBT.2',
    manipulatives: 'Bar Models (Part-Part-Whole Strips), Whiteboard',
    misconception: 'Stopping after Step 1 in a two-step word problem.',
    guidedBridge: 'Draw a two-part bar diagram labeling Step 1 and Step 2 before calculating.',
    enrichment: 'Write a two-step word problem that uses both subtraction and addition.'
  },
  // UNIT 4
  {
    id: 'u4_m1',
    unit: 4,
    shortLabel: 'Mod 1',
    title: 'Telling Time & Elapsed Time',
    ccss: '3.MD.1',
    manipulatives: 'Geared Judy Clocks, Time Number Line',
    misconception: 'Reading the hour hand as the next hour when minutes are between :40 and :59.',
    guidedBridge: 'Trace the hour hand space between numbers on a geared clock; jump to the next hour on a line.',
    enrichment: 'Calculate total elapsed time across two activities that cross from AM to PM.'
  },
  {
    id: 'u4_m2',
    unit: 4,
    shortLabel: 'Mod 2',
    title: 'Mass & Liquid Volume',
    ccss: '3.MD.2',
    manipulatives: 'Pan Balance, Gram/Kilogram Weights, Graduated Beakers',
    misconception: 'Confusing grams with kilograms or misreading beaker interval tick marks.',
    guidedBridge: 'Benchmark 1 gram (paperclip) vs. 1 kilogram (textbook); label every tick on the beaker.',
    enrichment: 'Solve a multi-step capacity problem dividing 2 liters equally among 4 containers in mL.'
  },
  {
    id: 'u4_m3',
    unit: 4,
    shortLabel: 'Mod 3',
    title: 'Scaled Picture & Bar Graphs',
    ccss: '3.MD.3',
    manipulatives: 'Grid Paper, Colored Linking Cubes',
    misconception: 'Counting each picture symbol as 1 instead of multiplying by the key scale.',
    guidedBridge: 'Write the scale value directly on top of each symbol/bar before answering "how many more".',
    enrichment: 'Design a scaled bar graph where each grid line represents 5 votes and includes half-intervals.'
  },
  {
    id: 'u4_m4',
    unit: 4,
    shortLabel: 'Mod 4',
    title: 'Measurement & Line Plots',
    ccss: '3.MD.4',
    manipulatives: 'Inch Rulers (halves & quarters), Sticky Notes',
    misconception: 'Starting measurement at the edge of the ruler instead of 0, or counting X marks as length.',
    guidedBridge: 'Align object at 0 on a magnified quarter-inch ruler; distinguish X count vs. ruler value.',
    enrichment: 'Measure 6 classroom items to the nearest quarter-inch and build a titled line plot.'
  },
  // UNIT 5
  {
    id: 'u5_m1',
    unit: 5,
    shortLabel: 'Mod 1',
    title: 'Sharing & Grouping Division',
    ccss: '3.OA.2 / 3.OA.3',
    manipulatives: 'Counters, Cups/Loops',
    misconception: 'Confusing number of groups with size of each group in word problems.',
    guidedBridge: 'Deal out 24 counters into 4 cups one by one, then group 24 counters by 4s to compare.',
    enrichment: 'Write one sharing division story and one grouping division story for 32 ÷ 8.'
  },
  {
    id: 'u5_m2',
    unit: 5,
    shortLabel: 'Mod 2',
    title: 'Fact Families & Unknown Factors',
    ccss: '3.OA.4 / 3.OA.6',
    manipulatives: 'Fact Family Triangles, Multiplication Table',
    misconception: 'Multiplying the total by the known factor when solving ? × 6 = 42.',
    guidedBridge: 'Cover the top number on a fact triangle to connect 6 × ? = 42 with 42 ÷ 6 = ?.',
    enrichment: 'Solve multi-part missing-factor equations like 4 × ? = 3 × 8.'
  },
  {
    id: 'u5_m3',
    unit: 5,
    shortLabel: 'Mod 3',
    title: 'Area with Unit Squares',
    ccss: '3.MD.5 / 3.MD.6 / 3.MD.7a',
    manipulatives: '1-Inch Square Tiles, Grid Paper',
    misconception: 'Leaving gaps/overlaps when tiling or counting only the outside border.',
    guidedBridge: 'Tile a 4 × 6 rectangle with square tiles, count rows × columns, and label in square units.',
    enrichment: 'Find all possible rectangles with whole-number sides that have an area of 36 sq units.'
  },
  {
    id: 'u5_m4',
    unit: 5,
    shortLabel: 'Mod 4',
    title: 'Decomposing & Multiplying Area',
    ccss: '3.MD.7c / 3.MD.7d',
    manipulatives: 'Two-Color Tile Grids, Scissors & Grid Rectangles',
    misconception: 'Adding side lengths instead of adding the areas of the two smaller rectangles.',
    guidedBridge: 'Slice a 6 × 7 grid into 6 × 5 and 6 × 2, find each area, and add 30 + 12 = 42.',
    enrichment: 'Decompose an L-shaped rectilinear figure in two different ways to verify total area.'
  },
  // UNIT 6
  {
    id: 'u6_m1',
    unit: 6,
    shortLabel: 'Mod 1',
    title: 'Attributes of Polygons',
    ccss: '3.G.1',
    manipulatives: 'Geoboards, Rubber Bands, Pattern Blocks',
    misconception: 'Thinking a tilted square is a "diamond" and not a square, or counting curved shapes as polygons.',
    guidedBridge: 'Build shapes on a geoboard and check three rules: closed, straight sides, exact corner count.',
    enrichment: 'Draw a concave hexagon and a convex hexagon and compare their angles.'
  },
  {
    id: 'u6_m2',
    unit: 6,
    shortLabel: 'Mod 2',
    title: 'Classifying Quadrilaterals',
    ccss: '3.G.1',
    manipulatives: 'Index Card Right-Angle Testers, Quadrilateral Venn Hoops',
    misconception: 'Believing a square is not a rectangle or not a rhombus.',
    guidedBridge: 'Use an index card corner to test 90° angles and sort shapes into nested Venn hoops.',
    enrichment: 'Explain why every square is a rectangle, rhombus, and parallelogram, but not vice versa.'
  },
  {
    id: 'u6_m3',
    unit: 6,
    shortLabel: 'Mod 3',
    title: 'Perimeter of Polygons',
    ccss: '3.MD.8',
    manipulatives: 'Geoboards, String & Rulers, Grid Paper',
    misconception: 'Forgetting to add unlabeled opposite sides on a rectangle.',
    guidedBridge: 'Trace the entire outside boundary with a highlighter and write every side length before adding.',
    enrichment: 'Find a missing side length when a pentagon has a perimeter of 43 cm and 4 known sides.'
  },
  {
    id: 'u6_m4',
    unit: 6,
    shortLabel: 'Mod 4',
    title: 'Area vs. Perimeter Problem Solving',
    ccss: '3.MD.8',
    manipulatives: 'Square Tiles, Grid Paper',
    misconception: 'Assuming two rectangles with the same perimeter must have the same area.',
    guidedBridge: 'Build 1 × 5 and 2 × 4 with 12 perimeter units of border and compare their interior square tiles.',
    enrichment: 'Find the rectangle with the greatest area when the perimeter is fixed at 20 units.'
  },
  // UNIT 7
  {
    id: 'u7_m1',
    unit: 7,
    shortLabel: 'Mod 1',
    title: 'Multiplying by Multiples of 10',
    ccss: '3.NBT.3',
    manipulatives: 'Base-Ten Ten-Strips, Place-Value Chart',
    misconception: 'Adding 10 instead of multiplying by 10 (e.g., 4 × 30 = 43).',
    guidedBridge: 'Build 4 groups of 3 ten-strips = 12 tens = 120 using associative grouping.',
    enrichment: 'Find three different equations of the form __ × __0 = 240.'
  },
  {
    id: 'u7_m2',
    unit: 7,
    shortLabel: 'Mod 2',
    title: 'Distributive Property (1-Digit × 2-Digit)',
    ccss: '3.OA.5',
    manipulatives: 'Base-Ten Area Grids, Ratio Tables',
    misconception: 'Multiplying only the tens digit and forgetting to multiply the ones digit (e.g., 4 × 16 = 40 + 6).',
    guidedBridge: 'Draw a 4 × 16 open area model split into 4 × 10 and 4 × 6, then sum both partial products.',
    enrichment: 'Solve 6 × 18 using both splitting (10 + 8) and doubling/halving (12 × 9).'
  },
  {
    id: 'u7_m3',
    unit: 7,
    shortLabel: 'Mod 3',
    title: 'Unit Fractions & Fraction Bars',
    ccss: '3.NF.1 / 3.NF.3b',
    manipulatives: 'Fraction Bars, Paper Folding Strips',
    misconception: 'Thinking 1/8 is larger than 1/4 because 8 is larger than 4.',
    guidedBridge: 'Fold identical paper strips into halves, fourths, and eighths and stack them vertically.',
    enrichment: 'Find three fractions equivalent to 1/2 using fraction bars and prove why they match.'
  },
  {
    id: 'u7_m4',
    unit: 7,
    shortLabel: 'Mod 4',
    title: 'Fractions on a Number Line & Comparing',
    ccss: '3.NF.2 / 3.NF.3d',
    manipulatives: '0-to-1 Fraction Number Line Strips, Fraction Bars',
    misconception: 'Counting tick marks instead of equal intervals between 0 and 1.',
    guidedBridge: 'Hop the spaces (intervals) from 0 to 1 first to name the denominator before labeling ticks.',
    enrichment: 'Compare 3/4 and 3/6 using same-numerator reasoning and plot both on number lines.'
  }
];

// ============================================================================
// MATHEMATICALLY ACCURATE VISUAL RENDERER (NO HINTS / NO ANSWERS GIVEN AWAY)
// ============================================================================
function MathVisualRenderer({ visual }) {
  if (!visual) return null;

  if (visual.type === 'ten_frame') {
    const count = Math.min(10, Math.max(0, visual.count || 0));
    return (
      <div className="my-3 flex justify-center">
        <div className="grid grid-cols-5 border-2 border-slate-700 bg-white rounded-md overflow-hidden">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="w-9 h-9 border border-slate-400 flex items-center justify-center"
            >
              {i < count && (
                <span
                  className={`w-6 h-6 rounded-full border border-slate-800 ${
                    i < 5 ? 'bg-red-500' : 'bg-amber-400'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'base_ten') {
    const { hundreds = 0, tens = 0, ones = 0 } = visual;
    return (
      <div className="my-3 flex flex-wrap items-end justify-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
        {Array.from({ length: hundreds }).map((_, i) => (
          <div
            key={`h-${i}`}
            className="w-14 h-14 bg-amber-300 border-2 border-amber-700 grid grid-cols-5 grid-rows-5"
            title="100 Flat"
          >
            {Array.from({ length: 25 }).map((__, c) => (
              <div key={c} className="border-[0.5px] border-amber-600/40" />
            ))}
          </div>
        ))}
        <div className="flex gap-1">
          {Array.from({ length: tens }).map((_, i) => (
            <div
              key={`t-${i}`}
              className="w-3 h-14 bg-emerald-400 border border-emerald-800 flex flex-col justify-between"
              title="10 Rod"
            >
              {Array.from({ length: 5 }).map((__, r) => (
                <div key={r} className="border-b border-emerald-700/40 flex-1" />
              ))}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-1">
          {Array.from({ length: ones }).map((_, i) => (
            <div
              key={`o-${i}`}
              className="w-3.5 h-3.5 bg-sky-400 border border-sky-800"
              title="1 Unit"
            />
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'equal_groups') {
    const { groups = 3, perGroup = 4, color = '#2563EB' } = visual;
    return (
      <div className="my-3 flex flex-wrap justify-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
        {Array.from({ length: groups }).map((_, g) => (
          <div
            key={g}
            className="w-20 h-20 rounded-full border-2 border-slate-600 bg-white flex flex-wrap items-center justify-center gap-1.5 p-2.5"
          >
            {Array.from({ length: perGroup }).map((__, d) => (
              <span
                key={d}
                className="w-3.5 h-3.5 rounded-full"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (visual.type === 'array') {
    const { rows = 3, cols = 4 } = visual;
    return (
      <div className="my-3 flex justify-center bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="inline-flex flex-col gap-1.5">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="flex gap-1.5">
              {Array.from({ length: cols }).map((__, c) => (
                <span
                  key={c}
                  className="w-4 h-4 rounded-full bg-indigo-600 border border-indigo-900"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'number_line') {
    const { min = 0, max = 100, ticks = [], jumps = [] } = visual;
    const span = Math.max(1, max - min);
    const toX = (val) => 30 + ((val - min) / span) * 340;
    return (
      <div className="my-3 flex justify-center bg-slate-50 p-2 rounded-xl border border-slate-200">
        <svg viewBox="0 0 400 95" className="w-full max-w-md h-24">
          <line x1="20" y1="66" x2="380" y2="66" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="20,66 27,62 27,70" fill="#1E293B" />
          <polygon points="380,66 373,62 373,70" fill="#1E293B" />
          {ticks.map((t, i) => {
            const x = toX(t);
            return (
              <g key={i}>
                <line x1={x} y1="60" x2={x} y2="72" stroke="#1E293B" strokeWidth="2" />
                <text
                  x={x}
                  y="86"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0F172A"
                >
                  {t}
                </text>
              </g>
            );
          })}
          {jumps.map((j, i) => {
            const x1 = toX(j.from);
            const x2 = toX(j.to);
            const mid = (x1 + x2) / 2;
            return (
              <g key={i}>
                <path
                  d={`M ${x1} 62 Q ${mid} 18 ${x2} 62`}
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2.2"
                />
                <circle cx={x2} cy="62" r="3" fill="#0284C7" />
                <text
                  x={mid}
                  y="32"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#0369A1"
                >
                  {j.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (visual.type === 'clock') {
    const { hour = 3, minute = 15 } = visual;
    const minAngle = (minute * 6 - 90) * (Math.PI / 180);
    const hourAngle = (((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180);
    return (
      <div className="my-3 flex justify-center">
        <svg viewBox="0 0 140 140" className="w-32 h-32">
          <circle cx="70" cy="70" r="62" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
          {Array.from({ length: 60 }).map((_, m) => {
            const a = (m * 6 - 90) * (Math.PI / 180);
            const isHour = m % 5 === 0;
            const r1 = isHour ? 52 : 56;
            const r2 = 60;
            return (
              <line
                key={m}
                x1={70 + r1 * Math.cos(a)}
                y1={70 + r1 * Math.sin(a)}
                x2={70 + r2 * Math.cos(a)}
                y2={70 + r2 * Math.sin(a)}
                stroke="#334155"
                strokeWidth={isHour ? '2' : '0.8'}
              />
            );
          })}
          {Array.from({ length: 12 }).map((_, idx) => {
            const num = idx + 1;
            const a = (num * 30 - 90) * (Math.PI / 180);
            return (
              <text
                key={num}
                x={70 + 42 * Math.cos(a)}
                y={74 + 42 * Math.sin(a)}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#0F172A"
              >
                {num}
              </text>
            );
          })}
          <line
            x1="70"
            y1="70"
            x2={70 + 30 * Math.cos(hourAngle)}
            y2={70 + 30 * Math.sin(hourAngle)}
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="70"
            y1="70"
            x2={70 + 46 * Math.cos(minAngle)}
            y2={70 + 46 * Math.sin(minAngle)}
            stroke="#DC2626"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="70" cy="70" r="3.5" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  if (visual.type === 'beaker') {
    const { ml = 350, maxMl = 500 } = visual;
    const fillH = Math.min(100, Math.max(0, (ml / maxMl) * 100));
    return (
      <div className="my-3 flex justify-center">
        <svg viewBox="0 0 150 140" className="w-32 h-32">
          <rect
            x="45"
            y={120 - fillH}
            width="56"
            height={fillH}
            fill="#7DD3FC"
            opacity="0.85"
          />
          <rect
            x="45"
            y="20"
            width="56"
            height="100"
            fill="none"
            stroke="#1E293B"
            strokeWidth="3"
          />
          {[100, 200, 300, 400, 500].map((mark) => {
            const y = 120 - (mark / maxMl) * 100;
            return (
              <g key={mark}>
                <line x1="45" y1={y} x2="60" y2={y} stroke="#1E293B" strokeWidth="1.8" />
                <text x="106" y={y + 3} fontSize="9.5" fontWeight="700" fill="#1E293B">
                  {mark} mL
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (visual.type === 'bar_graph') {
    const { items = [], scale = 5 } = visual;
    const maxVal = Math.max(...items.map((d) => d.value), scale * 4);
    return (
      <div className="my-3 bg-slate-50 p-3 rounded-xl border border-slate-200 max-w-md mx-auto">
        <div className="text-xs font-bold text-slate-600 mb-2">
          Scale: Each grid step = {scale}
        </div>
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-20 text-xs font-bold text-slate-700 text-right">
                {item.label}
              </span>
              <div className="flex-1 bg-white border border-slate-300 h-5 rounded overflow-hidden">
                <div
                  className="bg-blue-600 h-full"
                  style={{ width: `${(item.value / maxVal) * 100}%` }}
                />
              </div>
              <span className="w-8 text-xs font-extrabold text-slate-800">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'area_grid') {
    const { rows = 3, cols = 5, splitCol = 0 } = visual;
    return (
      <div className="my-3 flex flex-col items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div
          className="grid border-2 border-slate-800"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: rows * cols }).map((_, i) => {
            const colIdx = i % cols;
            const isSecondPart = splitCol > 0 && colIdx >= splitCol;
            return (
              <div
                key={i}
                className={`w-6 h-6 border border-slate-500 ${
                  isSecondPart ? 'bg-amber-200' : 'bg-emerald-200'
                } ${splitCol > 0 && colIdx === splitCol ? 'border-l-4 border-l-red-600' : ''}`}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.type === 'fraction_bar') {
    const { num = 1, denom = 4 } = visual;
    return (
      <div className="my-3 flex justify-center">
        <div className="flex w-64 h-10 border-2 border-slate-800 rounded overflow-hidden bg-white">
          {Array.from({ length: denom }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 border-r last:border-r-0 border-slate-700 ${
                i < num ? 'bg-blue-500' : 'bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'fraction_line') {
    const { num = 2, denom = 4 } = visual;
    const dotX = 30 + (num / denom) * 300;
    return (
      <div className="my-3 flex justify-center bg-slate-50 p-2 rounded-xl border border-slate-200">
        <svg viewBox="0 0 360 72" className="w-full max-w-sm h-18">
          <line x1="30" y1="38" x2="330" y2="38" stroke="#1E293B" strokeWidth="2.5" />
          {Array.from({ length: denom + 1 }).map((_, i) => {
            const x = 30 + (i / denom) * 300;
            return (
              <g key={i}>
                <line x1={x} y1="28" x2={x} y2="48" stroke="#1E293B" strokeWidth="2" />
                {i === 0 && (
                  <text x={x} y="63" textAnchor="middle" fontSize="11" fontWeight="800">
                    0
                  </text>
                )}
                {i === denom && (
                  <text x={x} y="63" textAnchor="middle" fontSize="11" fontWeight="800">
                    1
                  </text>
                )}
              </g>
            );
          })}
          <circle cx={dotX} cy="38" r="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (visual.type === 'polygon') {
    const shapes = {
      triangle: '80,15 25,95 135,95',
      square: '40,20 120,20 120,100 40,100',
      rectangle: '20,30 140,30 140,90 20,90',
      trapezoid: '45,25 115,25 140,95 20,95',
      pentagon: '80,15 138,52 115,105 45,105 22,52',
      hexagon: '50,18 110,18 140,60 110,102 50,102 20,60'
    };
    return (
      <div className="my-3 flex justify-center">
        <svg viewBox="0 0 160 115" className="w-36 h-28">
          <polygon
            points={shapes[visual.shape] || shapes.rectangle}
            fill="#DBEAFE"
            stroke="#1D4ED8"
            strokeWidth="3"
          />
        </svg>
      </div>
    );
  }

  return null;
}

// ============================================================================
// 8-QUESTION GENERATOR FOR EVERY MODULE (FORM A & FORM B, 100% VERIFIED MATH)
// ============================================================================
function buildChoice(id, prompt, correctVal, distractors, visual = null, skillTag = '') {
  const correctStr = String(correctVal);
  const uniqueWrong = [];
  for (const d of distractors) {
    const s = String(d);
    if (s !== correctStr && !uniqueWrong.includes(s)) {
      uniqueWrong.push(s);
    }
    if (uniqueWrong.length === 3) break;
  }
  while (uniqueWrong.length < 3) {
    uniqueWrong.push(`${Number(correctVal) + uniqueWrong.length + 2 || uniqueWrong.length + 1}`);
  }
  const hash = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const correctIndex = hash % 4;
  const options = [...uniqueWrong];
  options.splice(correctIndex, 0, correctStr);
  return { id, prompt, options, correctIndex, visual, skillTag };
}

function getModuleQuestions(moduleId, form = 'A') {
  const mod = MODULES.find((m) => m.id === moduleId) || MODULES[0];
  const f = form === 'B' ? 1 : 0; // Distinct values between Form A and Form B
  const q = (idx, prompt, ans, wrong, vis = null, tag = mod.title) =>
    buildChoice(`${moduleId}_${form}_q${idx}`, prompt, ans, wrong, vis, tag);

  switch (moduleId) {
    case 'u1_m1': {
      const a1 = f ? 7 : 8;
      const b1 = f ? 6 : 5;
      return [
        q(1, `Look at the ten-frame. How many counters are shown in all?`, f ? 9 : 8, [f ? 8 : 7, 10, f ? 7 : 9], { type: 'ten_frame', count: f ? 9 : 8 }, 'Subitizing Ten-Frames'),
        q(2, `Solve using the Make-Ten strategy: ${a1} + ${b1} = ?`, a1 + b1, [a1 + b1 - 1, a1 + b1 + 1, 10], null, 'Make-Ten Strategy'),
        q(3, `Which equation shows a Doubles + 1 fact for ${f ? '6 + 7' : '7 + 8'}?`, f ? '6 + 6 + 1 = 13' : '7 + 7 + 1 = 15', [f ? '6 + 6 = 12' : '7 + 7 = 14', f ? '7 + 7 + 1 = 15' : '8 + 8 + 1 = 17', '10 + 5 = 15'], null, 'Doubles + 1'),
        q(4, `Maya collected ${f ? 9 : 8} acorns before lunch and ${f ? 7 : 6} acorns after lunch. How many acorns did she collect in all?`, f ? 16 : 14, [f ? 15 : 13, f ? 17 : 15, f ? 2 : 2], null, 'Addition Word Problems'),
        q(5, `What number makes this equation true?  ${f ? '8 + __ = 15' : '9 + __ = 16'}`, 7, [6, 8, 9], null, 'Missing Addend'),
        q(6, `How many more counters are needed to fill this ten-frame to 10?`, f ? 3 : 4, [f ? 7 : 6, 2, 5], { type: 'ten_frame', count: f ? 7 : 6 }, 'Partners to 10'),
        q(7, `Find the sum: ${f ? '9 + 8 + 1' : '7 + 6 + 3'} = ?`, f ? 18 : 16, [f ? 17 : 15, f ? 19 : 17, 20], null, 'Three-Addend Sums'),
        q(8, `If ${f ? '6 + 8 = 14' : '5 + 9 = 14'}, what is ${f ? '7 + 8' : '6 + 9'}?`, 15, [13, 14, 16], null, 'Addition Patterns')
      ];
    }

    case 'u1_m2': {
      const top = f ? 15 : 14;
      const sub = f ? 7 : 6;
      return [
        q(1, `Use the open number line jumps to find ${top} - ${sub}.`, top - sub, [top - sub - 1, top - sub + 1, top + sub], { type: 'number_line', min: 0, max: 16, ticks: [0, sub, 10, top], jumps: [{ from: sub, to: 10, label: `+${10 - sub}` }, { from: 10, to: top, label: `+${top - 10}` }] }, 'Finding the Distance'),
        q(2, `Solve: ${f ? '16 - 9' : '15 - 8'} = ?`, 7, [6, 8, 9], null, 'Subtraction Facts to 20'),
        q(3, `Which addition fact helps you solve ${f ? '13 - 5 = ?' : '12 - 4 = ?'}`, f ? '5 + 8 = 13' : '4 + 8 = 12', [f ? '5 + 7 = 12' : '4 + 7 = 11', f ? '13 + 5 = 18' : '12 + 4 = 16', '10 + 3 = 13'], null, 'Think-Addition'),
        q(4, `There were ${f ? 17 : 16} birds on a fence. ${f ? 8 : 9} flew away. How many birds stayed on the fence?`, f ? 9 : 7, [f ? 8 : 8, f ? 10 : 6, 25], null, 'Subtraction Word Problems'),
        q(5, `What number makes the equation true?  ${f ? '14 - __ = 6' : '13 - __ = 7'}`, f ? 8 : 6, [f ? 7 : 5, f ? 9 : 7, 20], null, 'Unknown Subtrahend'),
        q(6, `Solve: ${f ? '18 - 9' : '16 - 8'} = ?`, f ? 9 : 8, [f ? 8 : 7, f ? 10 : 9, 7], null, 'Half-Doubles Subtraction'),
        q(7, `Liam has ${f ? 15 : 14} stickers. Noah has ${f ? 6 : 8} stickers. How many more stickers does Liam have?`, f ? 9 : 6, [f ? 8 : 5, f ? 10 : 7, f ? 21 : 22], null, 'Comparing Differences'),
        q(8, `Which equation is in the same fact family as ${f ? '7 + 9 = 16' : '6 + 8 = 14'}?`, f ? '16 - 9 = 7' : '14 - 8 = 6', [f ? '16 - 6 = 10' : '14 - 7 = 7', f ? '9 - 7 = 2' : '8 - 6 = 2', '10 + 6 = 16'], null, 'Fact Families')
      ];
    }

    case 'u1_m3': {
      const a = f ? 46 : 38;
      const b = f ? 27 : 25;
      return [
        q(1, `What number is shown by these Base-Ten blocks?`, f ? 54 : 43, [f ? 45 : 34, f ? 64 : 53, f ? 50 : 40], { type: 'base_ten', hundreds: 0, tens: f ? 5 : 4, ones: f ? 4 : 3 }, 'Place Value Models'),
        q(2, `Add using place value: ${a} + ${b} = ?`, a + b, [a + b - 10, a + b + 10, a + b - 1], null, 'Double-Digit Addition'),
        q(3, `Use the open number line to find ${f ? '37 + 25' : '45 + 28'}.`, f ? 62 : 73, [f ? 52 : 63, f ? 61 : 72, f ? 72 : 83], { type: 'number_line', min: 30, max: 80, ticks: f ? [37, 57, 62] : [45, 65, 73], jumps: f ? [{ from: 37, to: 57, label: '+20' }, { from: 57, to: 62, label: '+5' }] : [{ from: 45, to: 65, label: '+20' }, { from: 65, to: 73, label: '+8' }] }, 'Open Number Line Addition'),
        q(4, `Using Give & Take, ${f ? '39 + 24' : '49 + 26'} is the same as which friendly problem?`, f ? '40 + 23' : '50 + 25', [f ? '40 + 25' : '50 + 27', f ? '30 + 24' : '40 + 26', f ? '39 + 20' : '49 + 20'], null, 'Give & Take Strategy'),
        q(5, `Our 3rd-grade class read ${f ? 48 : 39} books in September and ${f ? 35 : 44} books in October. How many books in all?`, 83, [73, 93, 82], null, '2-Digit Word Problems'),
        q(6, `Solve: ${f ? '56 + 38' : '64 + 29'} = ?`, f ? 94 : 93, [f ? 84 : 83, f ? 95 : 94, f ? 104 : 103], null, 'Regrouping Tens & Ones'),
        q(7, `What missing number makes this true?  ${f ? '45 + __ = 72' : '36 + __ = 64'}`, f ? 27 : 28, [f ? 37 : 38, f ? 17 : 18, f ? 23 : 22], null, 'Missing Addend'),
        q(8, `Find the sum: ${f ? '28 + 30 + 14' : '25 + 40 + 17'} = ?`, f ? 72 : 82, [f ? 62 : 72, f ? 71 : 81, f ? 82 : 92], null, 'Multi-Term Addition')
      ];
    }

    case 'u1_m4': {
      return [
        q(1, `Use the open number line to find ${f ? '64 - 38' : '72 - 45'}.`, f ? 26 : 27, [f ? 36 : 37, f ? 24 : 23, f ? 34 : 33], { type: 'number_line', min: 30, max: 80, ticks: f ? [38, 40, 64] : [45, 50, 72], jumps: f ? [{ from: 38, to: 40, label: '+2' }, { from: 40, to: 64, label: '+24' }] : [{ from: 45, to: 50, label: '+5' }, { from: 50, to: 72, label: '+22' }] }, 'Number Line Subtraction'),
        q(2, `Solve: ${f ? '73 - 28' : '81 - 36'} = ?`, 45, [55, 35, 47], null, '2-Digit Subtraction'),
        q(3, `Using Constant Difference, ${f ? '62 - 29' : '74 - 39'} has the exact same answer as:`, f ? '63 - 30' : '75 - 40', [f ? '61 - 30' : '73 - 40', f ? '62 - 30' : '74 - 40', f ? '63 - 29' : '75 - 39'], null, 'Constant Difference'),
        q(4, `Ava had ${f ? 80 : 70} craft sticks. She used ${f ? 34 : 26} for a bridge project. How many sticks are left?`, f ? 46 : 44, [f ? 56 : 54, f ? 54 : 56, f ? 44 : 46], null, 'Subtraction Word Problems'),
        q(5, `Solve: ${f ? '52 + 39' : '47 + 46'} = ?`, f ? 91 : 93, [f ? 81 : 83, f ? 90 : 92, f ? 101 : 103], null, 'Mixed Addition & Subtraction'),
        q(6, `What number makes this equation true?  ${f ? '84 - __ = 47' : '92 - __ = 55'}`, 37, [47, 27, 33], null, 'Unknown Change'),
        q(7, `Leo had ${f ? 42 : 35} points. He earned ${f ? 29 : 38} more, then spent ${f ? 15 : 20}. How many points does he have now?`, f ? 56 : 53, [f ? 71 : 73, f ? 46 : 43, f ? 66 : 63], null, 'Two-Step Strategy'),
        q(8, `Which strategy solves ${f ? '90 - 47' : '80 - 36'} accurately?`, f ? '90 - 40 = 50, then 50 - 7 = 43' : '80 - 30 = 50, then 50 - 6 = 44', [f ? '90 - 40 = 50, then 50 + 7 = 57' : '80 - 30 = 50, then 50 + 6 = 56', f ? '47 - 40 = 7' : '36 - 30 = 6', '50 - 10 = 40'], null, 'Explaining Strategies')
      ];
    }

    case 'u2_m1': {
      const g = f ? 4 : 3;
      const p = f ? 5 : 6;
      return [
        q(1, `Which multiplication equation matches the equal groups picture?`, `${g} × ${p} = ${g * p}`, [`${g} + ${p} = ${g + p}`, `${g} × ${p + 1} = ${g * (p + 1)}`, `${g + 1} × ${p} = ${(g + 1) * p}`], { type: 'equal_groups', groups: g, perGroup: p, color: '#2563EB' }, 'Equal Groups Models'),
        q(2, `How many counters are in all in the picture above?`, g * p, [g + p, g * p - 2, g * p + 3], { type: 'equal_groups', groups: g, perGroup: p, color: '#16A34A' }, 'Counting Equal Groups'),
        q(3, `Which repeated addition sentence means the same as ${f ? '5 × 4' : '4 × 6'}?`, f ? '4 + 4 + 4 + 4 + 4' : '6 + 6 + 6 + 6', [f ? '5 + 4' : '4 + 6', f ? '5 + 5 + 5' : '6 + 6 + 6', f ? '4 + 4 + 4 + 4' : '6 + 6 + 6 + 6 + 6'], null, 'Repeated Addition'),
        q(4, `There are ${f ? 6 : 5} baskets. Each basket holds ${f ? 4 : 7} apples. How many apples are there in all?`, f ? 24 : 35, [f ? 10 : 12, f ? 20 : 30, f ? 28 : 42], null, 'Equal Groups Word Problems'),
        q(5, `A tricycle has 3 wheels. How many wheels are on ${f ? 7 : 6} tricycles?`, f ? 21 : 18, [f ? 10 : 9, f ? 24 : 21, f ? 18 : 15], null, 'Equal Groups of 3'),
        q(6, `Which story problem matches 3 × 8?`, '3 bags with 8 marbles in each bag', ['8 marbles plus 3 more marbles', '8 marbles shared by 2 friends', '3 red marbles and 8 blue marbles'], null, 'Interpreting Multiplication'),
        q(7, `Solve: ${f ? '6 × 5' : '7 × 5'} = ?`, f ? 30 : 35, [f ? 11 : 12, f ? 25 : 30, f ? 35 : 40], null, 'Multiplying by 5'),
        q(8, `If 4 × 6 = 24, what is 5 × 6?`, 30, [25, 28, 36], null, 'Adding One More Group')
      ];
    }

    case 'u2_m2': {
      const r = f ? 4 : 3;
      const c = f ? 6 : 5;
      return [
        q(1, `Which multiplication equation describes this dot array?`, `${r} × ${c} = ${r * c}`, [`${r} + ${c} = ${r + c}`, `${r} × ${c - 1} = ${r * (c - 1)}`, `${r + 1} × ${c} = ${(r + 1) * c}`], { type: 'array', rows: r, cols: c }, 'Arrays'),
        q(2, `Which equation matches the equal jumps shown on the number line?`, f ? '4 × 5 = 20' : '3 × 6 = 18', [f ? '5 × 5 = 25' : '4 × 6 = 24', f ? '4 + 5 = 9' : '3 + 6 = 9', f ? '20 - 5 = 15' : '18 - 6 = 12'], { type: 'number_line', min: 0, max: f ? 20 : 18, ticks: f ? [0, 5, 10, 15, 20] : [0, 6, 12, 18], jumps: f ? [{ from: 0, to: 5, label: '+5' }, { from: 5, to: 10, label: '+5' }, { from: 10, to: 15, label: '+5' }, { from: 15, to: 20, label: '+5' }] : [{ from: 0, to: 6, label: '+6' }, { from: 6, to: 12, label: '+6' }, { from: 12, to: 18, label: '+6' }] }, 'Number Line Multiplication'),
        q(3, `A marching band lines up in ${f ? 5 : 4} rows with ${f ? 7 : 8} students in each row. How many students in all?`, f ? 35 : 32, [f ? 12 : 12, f ? 28 : 24, f ? 42 : 40], null, 'Array Word Problems'),
        q(4, `By the Commutative Property, ${f ? '4 × 7' : '3 × 9'} has the same product as:`, f ? '7 × 4' : '9 × 3', [f ? '4 + 7' : '3 + 9', f ? '7 - 4' : '9 - 3', f ? '4 × 8' : '3 × 10'], null, 'Commutative Property'),
        q(5, `How many squares are in a ${f ? '6-by-4' : '5-by-6'} grid array?`, f ? 24 : 30, [f ? 10 : 11, f ? 20 : 25, f ? 28 : 36], null, 'Counting Arrays'),
        q(6, `A frog makes ${f ? 6 : 5} jumps of ${f ? 4 : 4} spaces starting at 0. Where does it land?`, f ? 24 : 20, [f ? 10 : 9, f ? 20 : 16, f ? 28 : 24], null, 'Skip-Counting Jumps'),
        q(7, `What missing number makes this true?  ${f ? '3 × __ = 21' : '4 × __ = 28'}`, 7, [6, 8, 9], null, 'Missing Array Dimension'),
        q(8, `Solve: ${f ? '8 × 2' : '9 × 2'} = ?`, f ? 16 : 18, [f ? 10 : 11, f ? 14 : 16, f ? 18 : 20], null, 'Doubling Facts')
      ];
    }

    case 'u2_m3': {
      return [
        q(1, `1 box holds ${f ? 6 : 7} markers. 2 boxes hold ${f ? 12 : 14} markers. How many markers do 4 boxes hold?`, f ? 24 : 28, [f ? 18 : 21, f ? 16 : 18, f ? 30 : 35], null, 'Doubling Ratio Tables'),
        q(2, `Use known facts: Since 5 × ${f ? 8 : 6} = ${f ? 40 : 30}, what is 6 × ${f ? 8 : 6}?`, f ? 48 : 36, [f ? 41 : 31, f ? 45 : 35, f ? 32 : 24], null, '5s Plus One Group'),
        q(3, `1 spider has 8 legs. How many legs do ${f ? 5 : 4} spiders have?`, f ? 40 : 32, [f ? 13 : 12, f ? 32 : 24, f ? 48 : 40], null, 'Ratio Table Word Problems'),
        q(4, `If 10 × ${f ? 7 : 6} = ${f ? 70 : 60}, how can you find 9 × ${f ? 7 : 6}?`, f ? '70 - 7 = 63' : '60 - 6 = 54', [f ? '70 - 9 = 61' : '60 - 9 = 51', f ? '70 + 7 = 77' : '60 + 6 = 66', f ? '70 - 1 = 69' : '60 - 1 = 59'], null, '10s Minus One Group'),
        q(5, `Solve: ${f ? '4 × 8' : '4 × 7'} = ?`, f ? 32 : 28, [f ? 24 : 21, f ? 36 : 32, f ? 12 : 11], null, 'Double-Double Facts'),
        q(6, `In a ratio table, 3 packs = ${f ? 18 : 21} cards. How many cards are in 6 packs?`, f ? 36 : 42, [f ? 21 : 24, f ? 27 : 30, f ? 54 : 63], null, 'Scaling Ratio Tables'),
        q(7, `Solve: ${f ? '7 × 6' : '8 × 6'} = ?`, f ? 42 : 48, [f ? 36 : 42, f ? 48 : 54, f ? 35 : 40], null, 'Using Known Facts'),
        q(8, `What number completes the pattern: ${f ? '6, 12, 18, 24, __' : '7, 14, 21, 28, __'}?`, f ? 30 : 35, [f ? 25 : 29, f ? 28 : 32, f ? 36 : 42], null, 'Skip-Counting Patterns')
      ];
    }

    case 'u2_m4': {
      return [
        q(1, `Ben bought ${f ? 4 : 3} packs of stickers with ${f ? 6 : 8} stickers in each pack. He gave ${f ? 5 : 4} stickers to his sister. How many stickers does Ben have left?`, f ? 19 : 20, [f ? 24 : 24, f ? 29 : 28, f ? 15 : 15], null, 'Two-Step Multiplication & Subtraction'),
        q(2, `Solve: ${f ? '8 × 5' : '9 × 5'} = ?`, f ? 40 : 45, [f ? 35 : 40, f ? 45 : 50, f ? 13 : 14], null, 'Multiplication Fluency'),
        q(3, `Which equation is TRUE?`, f ? '6 × 4 = 3 × 8' : '4 × 6 = 3 × 8', [f ? '6 × 4 = 6 + 4' : '4 × 6 = 4 + 6', f ? '5 × 3 = 10' : '5 × 4 = 15', '2 × 9 = 16'], null, 'Equivalent Products'),
        q(4, `A garden has ${f ? 5 : 6} rows of tomato plants with ${f ? 6 : 5} plants in each row, plus ${f ? 4 : 7} pepper plants. How many plants in all?`, f ? 34 : 37, [f ? 30 : 30, f ? 15 : 18, f ? 26 : 23], null, 'Two-Step Multiplication & Addition'),
        q(5, `Solve: ${f ? '7 × 4' : '8 × 4'} = ?`, f ? 28 : 32, [f ? 24 : 28, f ? 32 : 36, f ? 11 : 12], null, 'Multiplying by 4'),
        q(6, `Each table in the lunchroom seats ${f ? 8 : 6} students. How many students can sit at ${f ? 4 : 7} tables?`, f ? 32 : 42, [f ? 12 : 13, f ? 24 : 36, f ? 40 : 48], null, 'Multiplication Word Problems'),
        q(7, `What missing factor makes this true?  ${f ? '__ × 5 = 45' : '__ × 5 = 35'}`, f ? 9 : 7, [f ? 8 : 6, f ? 7 : 8, f ? 40 : 30], null, 'Unknown Factor'),
        q(8, `Solve: ${f ? '0 × 9' : '1 × 9'} = ?`, f ? 0 : 9, [f ? 9 : 1, f ? 1 : 10, 90], null, 'Zero & Identity Properties')
      ];
    }

    case 'u3_m1': {
      return [
        q(1, `What is ${f ? 67 : 43} rounded to the nearest 10?`, f ? 70 : 40, [f ? 60 : 50, f ? 65 : 45, 100], { type: 'number_line', min: f ? 60 : 40, max: f ? 70 : 50, ticks: f ? [60, 65, 67, 70] : [40, 43, 45, 50], jumps: [] }, 'Rounding to Nearest 10'),
        q(2, `What is ${f ? 342 : 568} rounded to the nearest 100?`, f ? 300 : 600, [f ? 400 : 500, f ? 340 : 570, f ? 350 : 560], null, 'Rounding to Nearest 100'),
        q(3, `What is ${f ? 85 : 65} rounded to the nearest 10?`, f ? 90 : 70, [f ? 80 : 60, f ? 85 : 65, 100], null, 'Midpoint Rounding'),
        q(4, `What is ${f ? 450 : 750} rounded to the nearest 100?`, f ? 500 : 800, [f ? 400 : 700, f ? 450 : 750, 1000], null, 'Midpoint Hundreds Rounding'),
        q(5, `Which number rounds to ${f ? 400 : 600} when rounded to the nearest 100?`, f ? 382 : 619, [f ? 329 : 675, f ? 461 : 538, f ? 299 : 710], null, 'Identifying Rounded Numbers'),
        q(6, `What is ${f ? 278 : 423} rounded to the nearest 10?`, f ? 280 : 420, [f ? 270 : 430, f ? 300 : 400, f ? 200 : 500], null, '3-Digit Rounding to Nearest 10'),
        q(7, `A school library has ${f ? 489 : 614} fiction books. About how many fiction books is that to the nearest hundred?`, f ? 500 : 600, [f ? 400 : 700, f ? 490 : 610, f ? 480 : 620], null, 'Estimating in Context'),
        q(8, `Which number does NOT round to ${f ? 70 : 50} when rounded to the nearest 10?`, f ? 76 : 57, [f ? 68 : 48, f ? 72 : 53, f ? 65 : 45], null, 'Rounding Boundaries')
      ];
    }

    case 'u3_m2': {
      return [
        q(1, `What 3-digit number is shown by these Base-Ten blocks?`, f ? 245 : 326, [f ? 254 : 362, f ? 145 : 226, f ? 240 : 320], { type: 'base_ten', hundreds: f ? 2 : 3, tens: f ? 4 : 2, ones: f ? 5 : 6 }, '3-Digit Place Value'),
        q(2, `Solve using Give & Take: ${f ? '298 + 156' : '399 + 245'} = ?`, f ? 454 : 644, [f ? 444 : 634, f ? 456 : 646, f ? 354 : 544], null, 'Give & Take Addition'),
        q(3, `Use the open number line to find ${f ? '245 + 132' : '318 + 141'}.`, f ? 377 : 459, [f ? 367 : 449, f ? 387 : 469, f ? 277 : 359], { type: 'number_line', min: 200, max: 500, ticks: f ? [245, 345, 375, 377] : [318, 418, 458, 459], jumps: f ? [{ from: 245, to: 345, label: '+100' }, { from: 345, to: 375, label: '+30' }, { from: 375, to: 377, label: '+2' }] : [{ from: 318, to: 418, label: '+100' }, { from: 418, to: 458, label: '+40' }, { from: 458, to: 459, label: '+1' }] }, 'Number Line 3-Digit Jumps'),
        q(4, `Add by splitting place values: ${f ? '346 + 238' : '427 + 356'} = ?`, f ? 584 : 783, [f ? 574 : 773, f ? 582 : 781, f ? 684 : 883], null, 'Place-Value Splitting'),
        q(5, `Grove Elementary collected ${f ? 265 : 348} cans on Monday and ${f ? 178 : 235} cans on Tuesday. How many cans in all?`, f ? 443 : 583, [f ? 433 : 573, f ? 343 : 483, f ? 453 : 593], null, '3-Digit Addition Word Problems'),
        q(6, `Solve: ${f ? '475 + 268' : '386 + 247'} = ?`, f ? 743 : 633, [f ? 643 : 533, f ? 733 : 623, f ? 753 : 643], null, 'Double Regrouping Addition'),
        q(7, `Which expression equals ${f ? '199 + 243' : '297 + 165'}?`, f ? '200 + 242' : '300 + 162', [f ? '200 + 244' : '300 + 168', f ? '200 + 243' : '300 + 165', f ? '190 + 243' : '290 + 165'], null, 'Landmark Numbers'),
        q(8, `Find the sum: ${f ? '529 + 184' : '468 + 275'} = ?`, f ? 713 : 743, [f ? 613 : 643, f ? 703 : 733, f ? 723 : 753], null, '3-Digit Addition Fluency')
      ];
    }

    case 'u3_fa': {
      // FOCUS A: ADDITION ONLY
      return [
        q(1, `Solve: ${f ? '342 + 235' : '421 + 356'} = ?`, f ? 577 : 777, [f ? 567 : 767, f ? 477 : 677, f ? 587 : 787], null, '3-Digit Addition (No Regrouping)'),
        q(2, `Solve: ${f ? '267 + 128' : '349 + 236'} = ?`, f ? 395 : 585, [f ? 385 : 575, f ? 393 : 583, f ? 495 : 685], null, 'Regrouping Ones'),
        q(3, `Solve: ${f ? '384 + 253' : '472 + 165'} = ?`, 637, [537, 627, 737], null, 'Regrouping Tens'),
        q(4, `Solve: ${f ? '468 + 275' : '389 + 264'} = ?`, f ? 743 : 653, [f ? 643 : 553, f ? 733 : 643, f ? 753 : 663], null, 'Regrouping Ones & Tens'),
        q(5, `Solve: ${f ? '509 + 294' : '608 + 195'} = ?`, 803, [703, 793, 813], null, 'Adding Across Zeros'),
        q(6, `Mead Elementary sold ${f ? 356 : 428} tickets on Friday and ${f ? 287 : 195} tickets on Saturday. How many tickets were sold in all?`, f ? 643 : 623, [f ? 543 : 523, f ? 633 : 613, f ? 653 : 633], null, 'Addition Story Problem'),
        q(7, `What missing number makes this true?  ${f ? '245 + __ = 500' : '325 + __ = 600'}`, f ? 255 : 275, [f ? 355 : 375, f ? 265 : 285, f ? 245 : 265], null, 'Complements to Hundred'),
        q(8, `Find the sum of all three numbers: ${f ? '145 + 230 + 118' : '162 + 210 + 124'} = ?`, f ? 493 : 496, [f ? 393 : 396, f ? 483 : 486, f ? 503 : 506], null, 'Three-Addend 3-Digit Addition')
      ];
    }

    case 'u3_m3': {
      return [
        q(1, `Use the open number line to find ${f ? '425 - 198' : '532 - 297'}.`, f ? 227 : 235, [f ? 237 : 245, f ? 327 : 335, f ? 223 : 229], { type: 'number_line', min: 190, max: 540, ticks: f ? [198, 200, 425] : [297, 300, 532], jumps: f ? [{ from: 198, to: 200, label: '+2' }, { from: 200, to: 425, label: '+225' }] : [{ from: 297, to: 300, label: '+3' }, { from: 300, to: 532, label: '+232' }] }, 'Counting Up on Number Line'),
        q(2, `Using Constant Difference, ${f ? '503 - 198' : '604 - 299'} is equal to:`, f ? '505 - 200' : '605 - 300', [f ? '501 - 200' : '603 - 300', f ? '503 - 200' : '604 - 300', f ? '505 - 198' : '605 - 299'], null, 'Constant Difference Strategy'),
        q(3, `Solve: ${f ? '642 - 285' : '731 - 364'} = ?`, f ? 357 : 367, [f ? 457 : 467, f ? 363 : 373, f ? 347 : 357], null, '3-Digit Subtraction'),
        q(4, `Woodside Elementary had ${f ? 520 : 610} lunches prepared. Students ate ${f ? 368 : 445}. How many lunches were left?`, f ? 152 : 165, [f ? 252 : 265, f ? 162 : 175, f ? 248 : 235], null, 'Subtraction Word Problems'),
        q(5, `Solve: ${f ? '400 - 163' : '500 - 237'} = ?`, f ? 237 : 263, [f ? 337 : 363, f ? 247 : 273, f ? 363 : 337], null, 'Subtracting from Hundreds'),
        q(6, `What missing number makes this true?  ${f ? '615 - __ = 340' : '725 - __ = 450'}`, 275, [375, 265, 285], null, 'Missing Subtrahend'),
        q(7, `Solve: ${f ? '814 - 459' : '912 - 548'} = ?`, f ? 355 : 364, [f ? 455 : 464, f ? 365 : 374, f ? 345 : 354], null, 'Double Regrouping Subtraction'),
        q(8, `Check subtraction with addition: If ${f ? '630 - 275 = 355' : '740 - 385 = 355'}, which equation proves it?`, f ? '355 + 275 = 630' : '355 + 385 = 740', [f ? '630 + 275 = 905' : '740 + 385 = 1125', f ? '355 - 275 = 80' : '385 - 355 = 30', '275 + 275 = 550'], null, 'Inverse Operations')
      ];
    }

    case 'u3_fb': {
      // FOCUS B: SUBTRACTION ONLY
      return [
        q(1, `Solve: ${f ? '689 - 243' : '798 - 352'} = ?`, 446, [546, 436, 456], null, '3-Digit Subtraction (No Regrouping)'),
        q(2, `Solve: ${f ? '562 - 238' : '673 - 349'} = ?`, 324, [334, 424, 314], null, 'Regrouping Tens to Ones'),
        q(3, `Solve: ${f ? '628 - 273' : '739 - 384'} = ?`, 355, [455, 365, 445], null, 'Regrouping Hundreds to Tens'),
        q(4, `Solve: ${f ? '741 - 386' : '832 - 477'} = ?`, 355, [455, 365, 345], null, 'Regrouping Twice'),
        q(5, `Solve: ${f ? '504 - 268' : '603 - 367'} = ?`, 236, [336, 246, 364], null, 'Subtracting Across Zero'),
        q(6, `Solve: ${f ? '700 - 342' : '800 - 442'} = ?`, 358, [458, 368, 442], null, 'Subtracting from Multiple of 100'),
        q(7, `A delivery truck carried ${f ? 645 : 735} boxes. It dropped off ${f ? 289 : 379} boxes. How many boxes remain on the truck?`, 356, [456, 346, 366], null, 'Subtraction Story Problem'),
        q(8, `What number makes this true?  ${f ? '__ - 245 = 378' : '__ - 265 = 358'}`, 623, [133, 523, 613], null, 'Missing Start Number')
      ];
    }

    case 'u3_m4': {
      return [
        q(1, `Grant Elementary had ${f ? 245 : 260} fiction books and ${f ? 180 : 175} nonfiction books. Students checked out ${f ? 130 : 140} books. How many books are left?`, 295, [425, 305, 195], null, 'Add Then Subtract'),
        q(2, `Liam saved $${f ? 320 : 350}. He spent $${f ? 145 : 165} on a bike and then earned $${f ? 65 : 55} mowing lawns. How much money does he have now?`, 240, [175, 250, 310], null, 'Subtract Then Add'),
        q(3, `Maya scored ${f ? 148 : 156} points in Round 1 and ${f ? 175 : 167} points in Round 2. Her goal is 400 points. How many more points does she need?`, 77, [323, 87, 67], null, 'Distance to Goal'),
        q(4, `There are ${f ? 415 : 435} students at Howe Elementary. ${f ? 198 : 218} are in grades K–2. How many more students are in grades 3–5 than K–2?`, 19, [217, 29, 9], null, 'Two-Step Comparison'),
        q(5, `A baker made ${f ? 160 : 180} blueberry muffins and ${f ? 145 : 135} banana muffins. She sold ${f ? 210 : 220} muffins. How many are left?`, 95, [305, 85, 105], null, 'Two-Step Bakery Problem'),
        q(6, `Round to estimate: ${f ? '294 + 412' : '389 + 308'} is closest to which hundred?`, 700, [600, 800, 500], null, 'Estimation Check'),
        q(7, `Bus A carries ${f ? 48 : 52} students. Bus B carries ${f ? 14 : 12} fewer students than Bus A. How many students are on BOTH buses together?`, f ? 82 : 92, [f ? 34 : 40, f ? 62 : 64, f ? 110 : 116], null, 'Two-Step Compare & Combine'),
        q(8, `Solve: ${f ? '500 - (145 + 185)' : '600 - (235 + 195)'} = ?`, 170, [330, 180, 270], null, 'Parentheses First')
      ];
    }

    case 'u4_m1': {
      return [
        q(1, `What time is shown on the analog clock?`, f ? '4:20' : '3:15', [f ? '4:04' : '3:03', f ? '3:20' : '4:15', f ? '5:20' : '2:15'], { type: 'clock', hour: f ? 4 : 3, minute: f ? 20 : 15 }, 'Reading Analog Clocks'),
        q(2, `What time is shown on this clock?`, f ? '7:45' : '8:50', [f ? '8:45' : '9:50', f ? '7:09' : '8:10', f ? '9:35' : '10:40'], { type: 'clock', hour: f ? 7 : 8, minute: f ? 45 : 50 }, 'Minutes Past the Hour'),
        q(3, `Math starts at ${f ? '9:15' : '10:10'} AM and ends at ${f ? '10:00' : '10:55'} AM. How long is math class?`, '45 minutes', ['35 minutes', '55 minutes', '1 hour 15 minutes'], null, 'Elapsed Time Within Hour'),
        q(4, `Recess starts at ${f ? '11:40' : '12:45'} PM and lasts 25 minutes. What time does recess end?`, f ? '12:05 PM' : '1:10 PM', [f ? '11:65 PM' : '12:70 PM', f ? '12:15 PM' : '1:05 PM', f ? '11:15 AM' : '12:20 PM'], null, 'Crossing the Hour'),
        q(5, `Noah arrived at soccer practice at ${f ? '4:15' : '3:20'} PM after a 30-minute bike ride. What time did he leave home?`, f ? '3:45 PM' : '2:50 PM', [f ? '4:45 PM' : '3:50 PM', f ? '3:35 PM' : '2:40 PM', f ? '4:05 PM' : '3:10 PM'], null, 'Finding Start Time'),
        q(6, `How many minutes are in 2 hours and 15 minutes?`, 135, [75, 115, 215], null, 'Converting Hours to Minutes'),
        q(7, `Reading block is 35 minutes and writing is 25 minutes. How many total minutes is that?`, '60 minutes (1 hour)', ['50 minutes', '70 minutes', '45 minutes'], null, 'Combining Time Intervals'),
        q(8, `A train left at ${f ? '2:50' : '1:40'} PM and arrived at ${f ? '3:25' : '2:15'} PM. How many minutes was the trip?`, '35 minutes', ['25 minutes', '45 minutes', '75 minutes'], null, 'Elapsed Time Across Hour')
      ];
    }

    case 'u4_m2': {
      return [
        q(1, `How much water is in the graduated beaker?`, f ? '350 mL' : '250 mL', [f ? '300 mL' : '200 mL', f ? '400 mL' : '300 mL', f ? '35 mL' : '25 mL'], { type: 'beaker', ml: f ? 350 : 250, maxMl: 500 }, 'Reading Liquid Volume'),
        q(2, `Which unit is best for measuring the mass of a single paperclip?`, 'grams (g)', ['kilograms (kg)', 'liters (L)', 'milliliters (mL)'], null, 'Choosing Metric Mass Units'),
        q(3, `Which object has a mass closest to 1 kilogram?`, 'A hardcover chapter book', ['A feather', 'A car', 'A grain of rice'], null, 'Benchmarking 1 Kilogram'),
        q(4, `A pitcher holds ${f ? 900 : 850} mL of lemonade. Maya pours ${f ? 325 : 275} mL into a glass. How much lemonade is left in the pitcher?`, '575 mL', ['625 mL', '475 mL', '1,225 mL'], null, 'Liquid Volume Subtraction'),
        q(5, `One bag of apples has a mass of ${f ? 4 : 3} kilograms. What is the total mass of ${f ? 6 : 7} identical bags?`, f ? '24 kg' : '21 kg', [f ? '10 kg' : '10 kg', f ? '18 kg' : '18 kg', f ? '28 kg' : '28 kg'], null, 'Multiplying Mass'),
        q(6, `A fish tank holds 36 liters of water. If you fill it using a 4-liter bucket, how many buckets of water will it take?`, '9 buckets', ['8 buckets', '32 buckets', '40 buckets'], null, 'Dividing Liquid Volume'),
        q(7, `Which measurement is best for a full bathtub?`, '150 liters', ['150 milliliters', '150 grams', '15 kilograms'], null, 'Benchmarking Liters'),
        q(8, `A watermelon has a mass of ${f ? 420 : 380} grams and a pineapple has a mass of ${f ? 350 : 390} grams. What is their combined mass?`, '770 grams', ['670 grams', '870 grams', '70 grams'], null, 'Adding Grams')
      ];
    }

    case 'u4_m3': {
      const items = f
        ? [{ label: 'Soccer', value: 25 }, { label: 'Swim', value: 15 }, { label: 'Track', value: 30 }]
        : [{ label: 'Apples', value: 20 }, { label: 'Grapes', value: 35 }, { label: 'Bananas', value: 15 }];
      return [
        q(1, `Look at the bar graph. How many more votes did ${f ? 'Track get than Swim' : 'Grapes get than Bananas'}?`, f ? 15 : 20, [f ? 3 : 4, f ? 45 : 50, f ? 10 : 15], { type: 'bar_graph', items, scale: 5 }, 'Comparing Bar Graph Data'),
        q(2, `How many total votes are shown in all three bars on the graph?`, 70, [14, 65, 75], { type: 'bar_graph', items, scale: 5 }, 'Summing Bar Graph Data'),
        q(3, `On a picture graph, each ⭐ stands for ${f ? 4 : 5} books read. If Liam has ${f ? 6 : 7} stars next to his name, how many books did he read?`, f ? 24 : 35, [f ? 10 : 12, f ? 20 : 30, f ? 28 : 40], null, 'Scaled Picture Graphs'),
        q(4, `On the same picture graph (1 ⭐ = ${f ? 4 : 5} books), how many stars are needed to show ${f ? 20 : 30} books?`, f ? 5 : 6, [f ? 4 : 5, f ? 16 : 25, f ? 24 : 35], null, 'Dividing by Graph Scale'),
        q(5, `In a bar graph with a scale of 10, a bar reaches halfway between 30 and 40. What value does the bar show?`, 35, [30, 40, 31], null, 'Half-Interval Bars'),
        q(6, `Ava got 18 votes, Ben got 12 votes, and Sam got 24 votes. How many fewer votes did Ben get than Ava and Sam combined?`, 30, [6, 12, 42], null, 'Two-Step Data Problems'),
        q(7, `If each 🍎 symbol = 2 apples, what does half an apple symbol represent?`, 1, [2, 0, 5], null, 'Half Symbols on Picture Graphs'),
        q(8, `Which scale is best if your largest bar value is 60?`, 'Scale of 10', ['Scale of 1', 'Scale of 100', 'Scale of 60'], null, 'Choosing Graph Scales')
      ];
    }

    case 'u4_m4': {
      return [
        q(1, `A crayon starts at 0 inches and ends halfway between 3 inches and 4 inches. How long is the crayon?`, '3 1/2 inches', ['3 inches', '4 inches', '3 1/4 inches'], null, 'Measuring to Half-Inch'),
        q(2, `Which measurement is equal to ${f ? '2 2/4 inches' : '4 2/4 inches'}?`, f ? '2 1/2 inches' : '4 1/2 inches', [f ? '2 1/4 inches' : '4 1/4 inches', f ? '2 3/4 inches' : '4 3/4 inches', f ? '3 inches' : '5 inches'], null, 'Equivalent Quarter & Half Inches'),
        q(3, `On a line plot, there are ${f ? 4 : 5} X marks above 2 1/2 inches. What does each X stand for?`, '1 measured object', ['2 1/2 inches', '4 inches', '10 objects'], null, 'Interpreting Line Plot Xs'),
        q(4, `A line plot shows ribbons of lengths: 2 in, 2 1/2 in, 2 1/2 in, and 3 in. What is the difference between the longest and shortest ribbon?`, '1 inch', ['1/2 inch', '2 inches', '5 inches'], null, 'Range on a Line Plot'),
        q(5, `If a pencil starts at the 1-inch mark on a broken ruler and ends at the ${f ? '5 1/4' : '6 3/4'}-inch mark, how long is the pencil?`, f ? '4 1/4 inches' : '5 3/4 inches', [f ? '5 1/4 inches' : '6 3/4 inches', f ? '6 1/4 inches' : '7 3/4 inches', f ? '4 inches' : '5 inches'], null, 'Measuring from Non-Zero'),
        q(6, `How many quarter-inches are in 1 whole inch?`, 4, [2, 3, 8], null, 'Quarter-Inch Units'),
        q(7, `Two sticks measure ${f ? '1 1/2' : '2 1/2'} inches and ${f ? '2 1/2' : '1 1/2'} inches. What is their total length end-to-end?`, '4 inches', ['3 inches', '3 1/2 inches', '4 1/2 inches'], null, 'Adding Half-Inches'),
        q(8, `Which length is longest: 3 1/4 in, 3 3/4 in, 3 1/2 in, or 3 in?`, '3 3/4 in', ['3 1/4 in', '3 1/2 in', '3 in'], null, 'Ordering Quarter-Inch Lengths')
      ];
    }

    case 'u5_m1': {
      return [
        q(1, `There are ${f ? 24 : 20} counters shared equally into ${f ? 4 : 5} groups. How many counters are in each group?`, f ? 6 : 4, [f ? 5 : 5, f ? 20 : 15, f ? 28 : 25], { type: 'equal_groups', groups: f ? 4 : 5, perGroup: f ? 6 : 4, color: '#059669' }, 'Sharing Division'),
        q(2, `Solve: ${f ? '32 ÷ 4' : '28 ÷ 4'} = ?`, f ? 8 : 7, [f ? 7 : 6, f ? 9 : 8, f ? 28 : 24], null, 'Division Fluency'),
        q(3, `Maya has ${f ? 30 : 35} stickers. She puts 5 stickers on each page. How many pages does she fill?`, f ? 6 : 7, [f ? 5 : 6, f ? 25 : 30, f ? 35 : 40], null, 'Grouping Division'),
        q(4, `Which story problem matches 18 ÷ 3 = 6?`, '18 cookies shared equally onto 3 plates', ['18 cookies plus 3 more cookies', '18 cookies minus 3 eaten cookies', '3 boxes with 18 cookies in each'], null, 'Division Story Context'),
        q(5, `Solve: ${f ? '42 ÷ 6' : '48 ÷ 6'} = ?`, f ? 7 : 8, [f ? 6 : 7, f ? 8 : 9, f ? 36 : 42], null, 'Dividing by 6'),
        q(6, `27 students are placed into teams of 3. How many teams are formed?`, 9, [8, 24, 30], null, 'Grouping by 3s'),
        q(7, `Solve: ${f ? '45 ÷ 9' : '36 ÷ 9'} = ?`, f ? 5 : 4, [f ? 4 : 3, f ? 6 : 5, f ? 36 : 27], null, 'Dividing by 9'),
        q(8, `If ${f ? 40 : 50} pencils are packed 10 to a box, how many boxes are needed?`, f ? 4 : 5, [f ? 3 : 4, f ? 30 : 40, 10], null, 'Dividing by 10')
      ];
    }

    case 'u5_m2': {
      return [
        q(1, `What unknown factor makes this equation true?  ${f ? '__ × 7 = 42' : '__ × 6 = 48'}`, f ? 6 : 8, [f ? 7 : 7, f ? 5 : 6, f ? 35 : 42], null, 'Unknown Factor'),
        q(2, `Which equation belongs to the same fact family as ${f ? '8 × 6 = 48' : '7 × 8 = 56'}?`, f ? '48 ÷ 8 = 6' : '56 ÷ 7 = 8', [f ? '48 - 8 = 40' : '56 - 7 = 49', f ? '8 + 6 = 14' : '7 + 8 = 15', f ? '48 ÷ 4 = 12' : '56 ÷ 4 = 14'], null, 'Multiplication & Division Fact Families'),
        q(3, `Solve for n:  ${f ? '36 ÷ n = 4' : '32 ÷ n = 4'}`, f ? 9 : 8, [f ? 8 : 7, f ? 32 : 28, f ? 40 : 36], null, 'Unknown Divisor'),
        q(4, `What number goes in the blank?  ${f ? '__ ÷ 5 = 8' : '__ ÷ 5 = 9'}`, f ? 40 : 45, [f ? 13 : 14, f ? 35 : 40, f ? 3 : 4], null, 'Unknown Dividend'),
        q(5, `Which multiplication equation helps you solve ${f ? '54 ÷ 9 = ?' : '63 ÷ 9 = ?'}`, f ? '9 × 6 = 54' : '9 × 7 = 63', [f ? '9 × 5 = 45' : '9 × 6 = 54', f ? '54 + 9 = 63' : '63 + 9 = 72', '9 × 8 = 72'], null, 'Think-Multiplication to Divide'),
        q(6, `Solve: ${f ? '64 ÷ 8' : '72 ÷ 8'} = ?`, f ? 8 : 9, [f ? 7 : 8, f ? 9 : 7, f ? 56 : 64], null, 'Dividing by 8'),
        q(7, `What number makes BOTH equations true?  7 × __ = 35   and   35 ÷ 7 = __`, 5, [4, 6, 28], null, 'Connecting Inverse Operations'),
        q(8, `Solve for the unknown:  ${f ? '4 × 6 = 3 × __' : '6 × 4 = 8 × __'}`, f ? 8 : 3, [f ? 6 : 4, f ? 24 : 24, f ? 7 : 2], null, 'Balancing Equations')
      ];
    }

    case 'u5_m3': {
      const r = f ? 4 : 3;
      const c = f ? 6 : 7;
      return [
        q(1, `Count the unit squares to find the area of this rectangle.`, `${r * c} square units`, [`${2 * (r + c)} square units`, `${r + c} square units`, `${r * c - 2} square units`], { type: 'area_grid', rows: r, cols: c }, 'Counting Unit Squares'),
        q(2, `A rectangular rug is ${f ? 5 : 4} feet wide and ${f ? 8 : 9} feet long. What is its area?`, f ? '40 sq ft' : '36 sq ft', [f ? '26 sq ft' : '26 sq ft', f ? '13 sq ft' : '13 sq ft', f ? '35 sq ft' : '32 sq ft'], null, 'Area = Length × Width'),
        q(3, `Which unit is used to measure area?`, 'Square inches', ['Inches', 'Pounds', 'Liters'], null, 'Square Units'),
        q(4, `A rectangle has an area of ${f ? 32 : 36} square meters. Its width is 4 meters. What is its length?`, f ? '8 meters' : '9 meters', [f ? '7 meters' : '8 meters', f ? '12 meters' : '14 meters', f ? '28 meters' : '32 meters'], null, 'Finding Unknown Side from Area'),
        q(5, `What is the area of a square with side length ${f ? 6 : 7} cm?`, f ? '36 sq cm' : '49 sq cm', [f ? '24 sq cm' : '28 sq cm', f ? '12 sq cm' : '14 sq cm', f ? '30 sq cm' : '42 sq cm'], null, 'Area of a Square'),
        q(6, `Which rectangle has the GREATEST area?`, f ? '5 by 7' : '6 by 6', ['3 by 8', '4 by 6', '2 by 10'], null, 'Comparing Areas'),
        q(7, `How many 1-inch square tiles are needed to completely cover a ${f ? '6-inch by 5-inch' : '7-inch by 4-inch'} photo?`, f ? 30 : 28, [f ? 22 : 22, f ? 11 : 11, f ? 25 : 24], null, 'Tiling Without Gaps'),
        q(8, `A patio has an area of 24 square feet. Which dimensions could the patio have?`, '4 feet by 6 feet', ['4 feet by 8 feet', '12 feet by 12 feet', '3 feet by 7 feet'], null, 'Rectangles with Given Area')
      ];
    }

    case 'u5_m4': {
      return [
        q(1, `The red line splits this ${f ? '4 × 7' : '3 × 8'} grid into two smaller rectangles. Which expression shows the total area?`, f ? '(4 × 5) + (4 × 2)' : '(3 × 5) + (3 × 3)', [f ? '(4 + 5) × (4 + 2)' : '(3 + 5) × (3 + 3)', f ? '(4 × 5) + 2' : '(3 × 5) + 3', f ? '4 + 5 + 2' : '3 + 5 + 3'], { type: 'area_grid', rows: f ? 4 : 3, cols: f ? 7 : 8, splitCol: 5 }, 'Distributive Area Model'),
        q(2, `What is the total area of the split grid shown above?`, f ? 28 : 24, [f ? 20 : 15, f ? 22 : 18, f ? 11 : 11], { type: 'area_grid', rows: f ? 4 : 3, cols: f ? 7 : 8, splitCol: 5 }, 'Summing Partial Areas'),
        q(3, `An L-shaped floor is made of a 4 × 5 rectangle and a 3 × 3 square. What is the total area?`, '29 sq units', ['20 sq units', '9 sq units', '15 sq units'], null, 'Rectilinear L-Shape Area'),
        q(4, `Which equation correctly splits 6 × 8 to find the area?`, '(6 × 5) + (6 × 3)', ['(6 × 5) + (6 × 8)', '(6 + 5) + (6 + 3)', '(3 × 4) + (3 × 4)'], null, 'Splitting Factors'),
        q(5, `Find the area: (5 × 6) + (5 × 3) = ?`, 45, [30, 15, 33], null, 'Evaluating Split Area'),
        q(6, `A large poster is 7 feet by 6 feet. Leo covers a 7-foot by 2-foot section with blue paper. How much area is left uncovered?`, '28 sq ft', ['42 sq ft', '14 sq ft', '35 sq ft'], null, 'Subtracting Areas'),
        q(7, `Which expression is NOT equal to 4 × 9?`, '(4 × 5) + (4 × 5)', ['(4 × 5) + (4 × 4)', '(4 × 6) + (4 × 3)', '(4 × 10) - (4 × 1)'], null, 'Equivalent Area Expressions'),
        q(8, `A hallway is made of two rectangles: 2 m by 8 m and 2 m by 4 m. What is the total area?`, '24 sq m', ['16 sq m', '8 sq m', '18 sq m'], null, 'Combining Rectangular Sections')
      ];
    }

    case 'u6_m1': {
      return [
        q(1, `Name the polygon shown in the picture.`, f ? 'Hexagon' : 'Pentagon', [f ? 'Pentagon' : 'Hexagon', 'Quadrilateral', 'Octagon'], { type: 'polygon', shape: f ? 'hexagon' : 'pentagon' }, 'Identifying Polygons'),
        q(2, `How many sides and vertices does a ${f ? 'hexagon' : 'pentagon'} have?`, f ? '6 sides and 6 vertices' : '5 sides and 5 vertices', [f ? '5 sides and 5 vertices' : '6 sides and 6 vertices', '4 sides and 4 vertices', '8 sides and 8 vertices'], null, 'Sides & Vertices'),
        q(3, `Which attribute is true for ALL polygons?`, 'Closed shape with straight sides', ['Must have 4 equal sides', 'Must have at least one right angle', 'Can have curved sides'], null, 'Defining Attributes of Polygons'),
        q(4, `How many right angles (square corners) does a rectangle have?`, 4, [2, 3, 0], { type: 'polygon', shape: 'rectangle' }, 'Right Angles'),
        q(5, `Which shape is NOT a polygon?`, 'A circle', ['A triangle', 'A trapezoid', 'An octagon'], null, 'Polygons vs. Non-Polygons'),
        q(6, `A stop sign has 8 straight sides and 8 angles. What kind of polygon is it?`, 'Octagon', ['Hexagon', 'Pentagon', 'Heptagon'], null, 'Octagons'),
        q(7, `True or False: A triangle can have more than one right angle.`, 'False, a triangle can have at most 1 right angle', ['True, it can have 3 right angles', 'True, it can have 2 right angles', 'True, all triangles have right angles'], null, 'Triangle Angles'),
        q(8, `What do a square, trapezoid, and rhombus all have in common?`, 'They all have 4 sides (quadrilaterals)', ['They all have 4 right angles', 'They all have 4 equal sides', 'They are all squares'], null, 'Shared Polygon Attributes')
      ];
    }

    case 'u6_m2': {
      return [
        q(1, `Name this quadrilateral with exactly one pair of parallel sides.`, 'Trapezoid', ['Square', 'Rhombus', 'Rectangle'], { type: 'polygon', shape: 'trapezoid' }, 'Trapezoids'),
        q(2, `Which statement is ALWAYS true about every square?`, 'A square is also a rectangle and a rhombus', ['A square has no parallel sides', 'A square is a triangle', 'A square has obtuse angles'], { type: 'polygon', shape: 'square' }, 'Classifying Squares'),
        q(3, `A quadrilateral has 4 equal sides, but NO right angles. What is its best name?`, 'Rhombus', ['Square', 'Rectangle', 'Trapezoid'], null, 'Rhombus Attributes'),
        q(4, `Which quadrilateral ALWAYS has 4 right angles and 2 pairs of parallel sides?`, 'Rectangle', ['Trapezoid', 'Pentagon', 'Any quadrilateral'], null, 'Rectangle Attributes'),
        q(5, `Why is a trapezoid NOT a parallelogram?`, 'It has only 1 pair of parallel sides instead of 2', ['It has 5 sides', 'It has curved lines', 'It has 4 right angles'], null, 'Parallelograms vs. Trapezoids'),
        q(6, `How many pairs of parallel sides does a parallelogram have?`, 2, [1, 0, 4], null, 'Parallel Sides'),
        q(7, `Which shape belongs inside BOTH the "Rectangle" circle and the "Rhombus" circle in a Venn diagram?`, 'Square', ['Trapezoid', 'Triangle', 'Hexagon'], null, 'Quadrilateral Hierarchy'),
        q(8, `A shape has 4 sides and 4 corners, with no equal sides and no right angles. What is its best name?`, 'Quadrilateral', ['Square', 'Rectangle', 'Rhombus'], null, 'General Quadrilaterals')
      ];
    }

    case 'u6_m3': {
      return [
        q(1, `Find the perimeter of a rectangle that is ${f ? '7 cm' : '8 cm'} long and ${f ? '4 cm' : '3 cm'} wide.`, '22 cm', ['11 cm', f ? '28 cm' : '24 cm', '18 cm'], null, 'Perimeter of a Rectangle'),
        q(2, `A square garden has sides that are each ${f ? '6 feet' : '9 feet'} long. What is its perimeter?`, f ? '24 feet' : '36 feet', [f ? '36 feet' : '81 feet', f ? '12 feet' : '18 feet', f ? '18 feet' : '27 feet'], null, 'Perimeter of a Square'),
        q(3, `A triangle has sides measuring ${f ? '5 in, 7 in, and 8 in' : '6 in, 8 in, and 9 in'}. What is its perimeter?`, f ? '20 inches' : '23 inches', [f ? '15 inches' : '17 inches', f ? '25 inches' : '28 inches', f ? '12 inches' : '14 inches'], null, 'Perimeter of a Triangle'),
        q(4, `A rectangle has a perimeter of ${f ? 26 : 30} meters. Its two long sides are each ${f ? 8 : 10} meters. How long is each short side?`, '5 meters', ['10 meters', '18 meters', '13 meters'], null, 'Missing Side from Perimeter'),
        q(5, `A regular pentagon has 5 equal sides, each ${f ? '4 cm' : '5 cm'} long. What is its perimeter?`, f ? '20 cm' : '25 cm', [f ? '9 cm' : '10 cm', f ? '16 cm' : '20 cm', f ? '24 cm' : '30 cm'], null, 'Regular Polygon Perimeter'),
        q(6, `What is the perimeter of a 1-unit by 1-unit square?`, '4 units', ['1 unit', '2 units', '8 units'], null, 'Unit Square Perimeter'),
        q(7, `Sam walks all the way around a rectangular playground that is 20 m by 15 m. How far does Sam walk?`, '70 meters', ['35 meters', '300 meters', '55 meters'], null, 'Perimeter Word Problems'),
        q(8, `A hexagon has 6 sides with lengths 3, 4, 5, 3, 4, and 5 inches. What is its perimeter?`, '24 inches', ['12 inches', '18 inches', '20 inches'], null, 'Summing All Sides')
      ];
    }

    case 'u6_m4': {
      return [
        q(1, `Rectangle A is 3 by 6. Rectangle B is 4 by 5. Which statement is TRUE?`, 'Both have perimeter 18, but Rectangle B has a greater area (20 > 18)', ['Both have the same area and perimeter', 'Rectangle A has a greater area', 'Rectangle B has a greater perimeter'], null, 'Same Perimeter, Different Area'),
        q(2, `A rectangle has an area of 24 sq ft. Which side lengths give the SMALLEST perimeter?`, '4 ft by 6 ft (Perimeter = 20 ft)', ['1 ft by 24 ft (Perimeter = 50 ft)', '2 ft by 12 ft (Perimeter = 28 ft)', '3 ft by 8 ft (Perimeter = 22 ft)'], null, 'Same Area, Different Perimeter'),
        q(3, `Maya wants to put a fence around her ${f ? '5 ft by 8 ft' : '6 ft by 7 ft'} garden. Does she need to find area or perimeter?`, 'Perimeter (26 feet of fencing)', ['Area (40 square feet)', 'Volume (26 liters)', 'Mass (13 kilograms)'], null, 'Area vs. Perimeter in Context'),
        q(4, `Leo wants to buy carpet tiles to cover his ${f ? '5 ft by 8 ft' : '6 ft by 7 ft'} bedroom floor. How many square feet of carpet does he need?`, f ? '40 sq ft' : '42 sq ft', ['26 sq ft', '13 sq ft', '35 sq ft'], null, 'Covering Floors with Area'),
        q(5, `Two rectangles both have an area of 16 sq cm. One is 2 cm by 8 cm. The other is 4 cm by 4 cm. What is the difference in their perimeters?`, '4 cm (20 cm vs. 16 cm)', ['0 cm', '8 cm', '2 cm'], null, 'Comparing Perimeters of Equal Areas'),
        q(6, `If you double all side lengths of a 2 × 3 rectangle to make a 4 × 6 rectangle, what happens to the perimeter?`, 'Perimeter doubles from 10 to 20', ['Perimeter stays 10', 'Perimeter triples to 30', 'Perimeter increases by 2'], null, 'Scaling Perimeter'),
        q(7, `Which rectangle has perimeter 16 units AND area 15 square units?`, '3 units by 5 units', ['4 units by 4 units', '2 units by 6 units', '1 unit by 7 units'], null, 'Solving Area & Perimeter Clues'),
        q(8, `A square has a perimeter of 32 inches. What is its AREA?`, '64 square inches', ['8 square inches', '16 square inches', '32 square inches'], null, 'From Perimeter to Area')
      ];
    }

    case 'u7_m1': {
      return [
        q(1, `Solve: ${f ? '4 × 30' : '3 × 40'} = ?`, 120, [70, 12, 1200], null, 'Multiplying by Multiples of 10'),
        q(2, `Solve: ${f ? '6 × 50' : '5 × 60'} = ?`, 300, [30, 110, 3000], null, 'Multiples of 10 with Zero'),
        q(3, `Each box holds 40 crayons. How many crayons are in ${f ? 7 : 8} boxes?`, f ? 280 : 320, [f ? 28 : 32, f ? 47 : 48, f ? 240 : 360], null, 'Word Problems with Multiples of 10'),
        q(4, `What missing number makes this true?  ${f ? '__ × 60 = 240' : '__ × 70 = 280'}`, 4, [40, 3, 5], null, 'Unknown Factor with Multiples of 10'),
        q(5, `Which expression is equal to ${f ? '8 × 40' : '9 × 30'}?`, f ? '(8 × 4) × 10' : '(9 × 3) × 10', [f ? '(8 + 4) × 10' : '(9 + 3) × 10', f ? '8 × 4 × 100' : '9 × 3 × 100', f ? '80 + 40' : '90 + 30'], null, 'Associative Property with 10'),
        q(6, `Solve: ${f ? '7 × 60' : '8 × 60'} = ?`, f ? 420 : 480, [f ? 42 : 48, f ? 67 : 68, f ? 360 : 420], null, 'Fluent Multiples of 10'),
        q(7, `A train travels 50 miles each hour. How far does it travel in ${f ? 9 : 7} hours?`, f ? 450 : 350, [f ? 45 : 35, f ? 59 : 57, f ? 500 : 400], null, 'Distance with Multiples of 10'),
        q(8, `How many tens are in the product of ${f ? '5 × 80' : '4 × 90'}?`, f ? '40 tens (400)' : '36 tens (360)', [f ? '13 tens (130)' : '13 tens (130)', f ? '4 tens (40)' : '3 tens (30)', '50 tens (500)'], null, 'Place Value of Products')
      ];
    }

    case 'u7_m2': {
      return [
        q(1, `Use the Distributive Property to solve ${f ? '4 × 16' : '3 × 17'}:  (${f ? '4 × 10' : '3 × 10'}) + (${f ? '4 × 6' : '3 × 7'}) = ?`, f ? 64 : 51, [f ? 46 : 37, f ? 54 : 41, f ? 20 : 20], null, '1-Digit × 2-Digit Split'),
        q(2, `Solve: ${f ? '5 × 14' : '6 × 13'} = ?`, f ? 70 : 78, [f ? 54 : 63, f ? 60 : 68, f ? 75 : 84], null, 'Multiplying Teens'),
        q(3, `Which expression equals ${f ? '6 × 15' : '7 × 14'}?`, f ? '(6 × 10) + (6 × 5)' : '(7 × 10) + (7 × 4)', [f ? '(6 × 10) + 5' : '(7 × 10) + 4', f ? '6 + 10 + 5' : '7 + 10 + 4', f ? '(6 × 10) × (6 × 5)' : '(7 × 10) × (7 × 4)'], null, 'Distributive Expressions'),
        q(4, `There are ${f ? 4 : 5} buses. Each bus carries ${f ? 18 : 16} students. How many students in all?`, f ? 72 : 80, [f ? 48 : 56, f ? 62 : 70, f ? 82 : 90], null, '2-Digit Word Problems'),
        q(5, `Solve: ${f ? '3 × 19' : '4 × 19'} = ?`, f ? 57 : 76, [f ? 60 : 80, f ? 39 : 49, f ? 47 : 66], null, 'Over-and-Adjust Strategy'),
        q(6, `What missing number completes:  ${f ? '4 × 17 = (4 × 10) + (4 × __)' : '5 × 18 = (5 × 10) + (5 × __)'}`, f ? 7 : 8, [f ? 10 : 10, f ? 17 : 18, 4], null, 'Missing Partial Product Factor'),
        q(7, `Solve: ${f ? '7 × 13' : '8 × 12'} = ?`, f ? 91 : 96, [f ? 73 : 82, f ? 81 : 86, f ? 101 : 106], null, '2-Digit Multiplication Fluency'),
        q(8, `A bakery packs 15 muffins in each box. How many muffins are in ${f ? 6 : 4} boxes?`, f ? 90 : 60, [f ? 65 : 45, f ? 75 : 50, f ? 105 : 75], null, 'Box Multiplication')
      ];
    }

    case 'u7_m3': {
      const num = f ? 2 : 3;
      const denom = f ? 3 : 4;
      return [
        q(1, `What fraction of the bar is shaded blue?`, `${num}/${denom}`, [`${denom - num}/${denom}`, `${num}/${denom - num}`, `1/${denom}`], { type: 'fraction_bar', num, denom }, 'Naming Fractions'),
        q(2, `Which fraction is equivalent to 1/2?`, f ? '3/6' : '2/4', [f ? '2/6' : '1/4', f ? '4/6' : '3/4', '1/3'], null, 'Equivalent Fractions to 1/2'),
        q(3, `Which unit fraction is GREATER: 1/4 or 1/8?`, '1/4 (fourths are larger pieces than eighths)', ['1/8 (because 8 is bigger than 4)', 'They are equal', '1/8 (because eighths have fewer pieces)'], null, 'Comparing Unit Fractions'),
        q(4, `A pizza is cut into 8 equal slices. Leo eats 3 slices. What fraction of the pizza is LEFT?`, '5/8', ['3/8', '5/3', '8/5'], null, 'Remaining Fractional Parts'),
        q(5, `How many fourths make 1 whole?`, '4/4', ['1/4', '2/4', '4/1'], null, 'Fractions Equal to 1'),
        q(6, `Which fraction is equal to 3 whole pizzas?`, '3/1', ['1/3', '3/3', '1/1'], null, 'Whole Numbers as Fractions'),
        q(7, `If you fold a paper strip in half, and then in half again, what unit fraction is each section?`, '1/4', ['1/2', '1/3', '1/8'], null, 'Paper Folding Fractions'),
        q(8, `Which fraction is equivalent to ${f ? '2/3' : '1/3'}?`, f ? '4/6' : '2/6', [f ? '2/6' : '1/6', f ? '3/6' : '3/6', f ? '5/6' : '4/6'], null, 'Equivalent Thirds & Sixths')
      ];
    }

    case 'u7_m4':
    default: {
      const num = f ? 3 : 2;
      const denom = f ? 4 : 3;
      return [
        q(1, `What fraction is marked by the red dot on the number line from 0 to 1?`, `${num}/${denom}`, [`1/${denom}`, `${denom}/${denom}`, `${num}/${denom + 1}`], { type: 'fraction_line', num, denom }, 'Fractions on a Number Line'),
        q(2, `Compare:  ${f ? '3/4 ___ 1/4' : '2/6 ___ 5/6'}`, f ? '3/4 > 1/4' : '2/6 < 5/6', [f ? '3/4 < 1/4' : '2/6 > 5/6', f ? '3/4 = 1/4' : '2/6 = 5/6', 'Cannot be compared'], null, 'Same-Denominator Comparison'),
        q(3, `Compare:  ${f ? '2/3 ___ 2/6' : '3/4 ___ 3/8'}`, f ? '2/3 > 2/6' : '3/4 > 3/8', [f ? '2/3 < 2/6' : '3/4 < 3/8', f ? '2/3 = 2/6' : '3/4 = 3/8', 'Cannot be compared'], null, 'Same-Numerator Comparison'),
        q(4, `Where is ${f ? '4/4' : '6/6'} located on a number line?`, 'At 1', ['At 0', 'Halfway between 0 and 1', 'At 4'], null, 'Locating 1 Whole on Number Line'),
        q(5, `Which fraction is CLOSEST to 1 on a number line?`, f ? '5/6' : '7/8', ['1/6', '1/2', '2/8'], null, 'Distance to 1 Whole'),
        q(6, `On a number line divided into 8 equal intervals between 0 and 1, how many hops from 0 is 5/8?`, '5 hops', ['8 hops', '3 hops', '1 hop'], null, 'Counting Intervals on Number Line'),
        q(7, `Which fraction is located at the exact same point as 1/2 on a number line?`, '3/6', ['2/6', '4/6', '1/3'], null, 'Equivalent Points on Number Line'),
        q(8, `Order these fractions from LEAST to GREATEST:  1/6, 5/6, 2/6`, '1/6, 2/6, 5/6', ['5/6, 2/6, 1/6', '2/6, 1/6, 5/6', '1/6, 5/6, 2/6'], null, 'Ordering Fractions')
      ];
    }
  }
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  const [classrooms, setClassrooms] = useState([]);
  const [activeClassId, setActiveClassId] = useState('');
  const [viewMode, setViewMode] = useState('student'); // 'student' | 'teacher'
  const [studentPortalLocked, setStudentPortalLocked] = useState(false);

  // Student dashboard state
  const [activeStudentId, setActiveStudentId] = useState('');
  const [studentTab, setStudentTab] = useState('checkins'); // 'checkins' | 'garden'
  const [activeQuiz, setActiveQuiz] = useState(null); // { moduleId, form }
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  // Teacher Hub & Modals state
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Classroom Form State
  const [newSchool, setNewSchool] = useState(DISTRICT_SCHOOLS[0]);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newRosterText, setNewRosterText] = useState('');

  // Teacher Hub Tab & Sub-selections
  const [teacherTab, setTeacherTab] = useState('datawall');
  const [selectedWallModuleId, setSelectedWallModuleId] = useState('u3_fa');
  const [toggleUnitFilter, setToggleUnitFilter] = useState('all');
  const [printModuleId, setPrintModuleId] = useState('u3_fa');
  const [printForm, setPrintForm] = useState('A');
  const [parentMode, setParentMode] = useState('individual');
  const [selectedParentStudentId, setSelectedParentStudentId] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [copiedBanner, setCopiedBanner] = useState('');

  // --------------------------------------------------------------------------
  // LOAD & SYNC CLASSROOMS (FIREBASE + LOCALSTORAGE)
  // --------------------------------------------------------------------------
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramClass = params.get('class');
    const paramPortal = params.get('portal');
    const paramHub = params.get('hub');

    if (paramClass) setActiveClassId(paramClass);
    if (paramPortal === 'student') {
      setStudentPortalLocked(true);
      setViewMode('student');
    } else if (paramHub === '1' && paramClass) {
      setShowPinModal(true);
    }

    if (db) {
      const ref = doc(db, 'wrps_district', 'pilot_state');
      const unsub = onSnapshot(ref, (snap) => {
        if (snap.exists()) {
          const list = snap.data().classrooms || [];
          setClassrooms(list);
          if (!paramClass && list.length > 0) {
            setActiveClassId((prev) => prev || list[0].id);
          }
        }
      });
      return () => unsub();
    } else {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setClassrooms(parsed);
            if (!paramClass && parsed.length > 0) {
              setActiveClassId((prev) => prev || parsed[0].id);
            }
          }
        }
      } catch (err) {
        console.error('LocalStorage load error:', err);
      }
    }
  }, []);

  const persistClassrooms = async (updatedList) => {
    setClassrooms(updatedList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    } catch (err) {
      console.error('LocalStorage save error:', err);
    }
    if (db) {
      try {
        await setDoc(doc(db, 'wrps_district', 'pilot_state'), {
          classrooms: updatedList,
          updatedAt: Date.now()
        });
      } catch (err) {
        console.error('Firestore save error:', err);
      }
    }
  };

  const activeClassroom = useMemo(
    () => classrooms.find((c) => c.id === activeClassId) || classrooms[0] || null,
    [classrooms, activeClassId]
  );

  const activeStudent = useMemo(
    () =>
      activeClassroom?.students?.find((s) => s.id === activeStudentId) || null,
    [activeClassroom, activeStudentId]
  );

  const updateActiveClassroom = (updater) => {
    if (!activeClassroom) return;
    const next = classrooms.map((c) =>
      c.id === activeClassroom.id ? updater(c) : c
    );
    persistClassrooms(next);
  };

  const triggerCopyNotice = (label) => {
    setCopiedBanner(label);
    setTimeout(() => setCopiedBanner(''), 2500);
  };

  const copyText = (text, label) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    triggerCopyNotice(label);
  };

  const getStudentSignInUrl = (classId) => {
    const url = new URL(window.location.href);
    url.search = `?class=${encodeURIComponent(classId)}&portal=student`;
    return url.toString();
  };

  const getTeacherBookmarkUrl = (classId) => {
    const url = new URL(window.location.href);
    url.search = `?class=${encodeURIComponent(classId)}&hub=1`;
    return url.toString();
  };

  // --------------------------------------------------------------------------
  // CLASSROOM CREATION & TEACHER PIN UNLOCK
  // --------------------------------------------------------------------------
  const handleCreateClassroom = (e) => {
    e.preventDefault();
    if (!newTeacherName.trim() || !/^\d{4}$/.test(newPin.trim())) return;

    const names = newRosterText
      .split(/\r?\n|,/)
      .map((n) => n.trim())
      .filter(Boolean);

    const students = names.map((name, idx) => ({
      id: `stu_${Date.now()}_${idx}`,
      name,
      buddyIdx: idx % STUDENT_BUDDIES.length,
      scores: {}
    }));

    const newClass = {
      id: `cls_${Date.now()}`,
      school: newSchool,
      teacherName: newTeacherName.trim(),
      pin: newPin.trim(),
      activeModules: ['u3_fa'],
      students
    };

    const nextList = [...classrooms, newClass];
    persistClassrooms(nextList);
    setActiveClassId(newClass.id);
    setSelectedWallModuleId('u3_fa');
    if (students[0]) setSelectedParentStudentId(students[0].id);

    setNewTeacherName('');
    setNewPin('');
    setNewRosterText('');
    setShowCreateModal(false);
    setShowPinModal(false);
    setViewMode('teacher');
    setTeacherTab('links');
  };

  const handleUnlockTeacherHub = (e) => {
    e.preventDefault();
    if (!activeClassroom) return;
    if (pinInput.trim() === activeClassroom.pin) {
      setPinError('');
      setPinInput('');
      setShowPinModal(false);
      setViewMode('teacher');
      setTeacherTab('datawall');
      const firstToggled = activeClassroom.activeModules?.[0];
      if (firstToggled) setSelectedWallModuleId(firstToggled);
      if (activeClassroom.students?.[0] && !selectedParentStudentId) {
        setSelectedParentStudentId(activeClassroom.students[0].id);
      }
    } else {
      setPinError('Incorrect 4-digit PIN. Please try again.');
    }
  };

  // --------------------------------------------------------------------------
  // STUDENT CHECK-IN SUBMISSION (FORM A -> SKILL FOCUS -> FORM B)
  // --------------------------------------------------------------------------
  const startStudentCheckIn = (moduleId, form) => {
    setActiveQuiz({ moduleId, form });
    setQuizAnswers({});
    setQuizResult(null);
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz || !activeStudent) return;
    const questions = getModuleQuestions(activeQuiz.moduleId, activeQuiz.form);
    let correctCount = 0;
    const missedSkills = [];

    questions.forEach((item, idx) => {
      if (quizAnswers[idx] === item.correctIndex) {
        correctCount += 1;
      } else if (item.skillTag && !missedSkills.includes(item.skillTag)) {
        missedSkills.push(item.skillTag);
      }
    });

    const pct = Math.round((correctCount / questions.length) * 100);

    updateActiveClassroom((cls) => ({
      ...cls,
      students: cls.students.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const prev = stu.scores?.[activeQuiz.moduleId] || {};
        const formKey = activeQuiz.form === 'A' ? 'formA' : 'formB';
        const updatedRecord = {
          ...prev,
          [formKey]: pct,
          best: Math.max(prev.best ?? 0, pct, prev.formA ?? 0, prev.formB ?? 0),
          formBUnlocked: true
        };
        return {
          ...stu,
          scores: {
            ...stu.scores,
            [activeQuiz.moduleId]: updatedRecord
          }
        };
      })
    }));

    setQuizResult({
      pct,
      correctCount,
      total: questions.length,
      missedSkills,
      form: activeQuiz.form,
      moduleId: activeQuiz.moduleId
    });
  };

  // --------------------------------------------------------------------------
  // PRINTABLE 8-QUESTION WORKSHEET (INCLUDES "SHOW YOUR BRIDGES STRATEGY")
  // --------------------------------------------------------------------------
  const handlePrintPaperCfa = (moduleId, form) => {
    const mod = MODULES.find((m) => m.id === moduleId) || MODULES[0];
    const questions = getModuleQuestions(moduleId, form);
    const win = window.open('', '_blank');
    if (!win) return;

    const qHtml = questions
      .map(
        (item, idx) => `
        <div style="border:1.5px solid #cbd5e1; border-radius:8px; padding:12px; margin-bottom:14px; page-break-inside:avoid;">
          <div style="font-weight:700; font-size:14px; margin-bottom:8px;">
            ${idx + 1}. ${item.prompt}
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:13px; margin-bottom:10px;">
            ${item.options
              .map(
                (opt, oIdx) =>
                  `<div><strong>${String.fromCharCode(65 + oIdx)}.</strong> ${opt}</div>`
              )
              .join('')}
          </div>
          <div style="border-top:1px dashed #94a3b8; padding-top:6px; font-size:11px; color:#475569; height:52px;">
            Show your Bridges strategy and work:
          </div>
        </div>
      `
      )
      .join('');

    win.document.write(`
      <html>
        <head>
          <title>WRPS 3rd Grade CFA - ${mod.
