import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Lock,
  Unlock,
  Printer,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Check,
  Link2,
  UserPlus,
  KeyRound,
  Mail,
  FileText,
  HeartHandshake,
  Trash2,
  BookOpen,
  Download,
  Cloud,
  Users
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// ============================================================================
// DISTRICT PILOT CONFIGURATION (WISCONSIN RAPIDS PUBLIC SCHOOLS)
// ============================================================================
const PILOT_VERSION = 'v1.0 Live';
const GOOGLE_SHEETS_WEB_APP_URL = '';
const LOCAL_STORAGE_KEY = 'wrps_3rd_math_garden_live_v1';
const LEGACY_SAMPLE_CLASS_IDS = new Set([
  'class_anderson',
  'class_miller',
  'class_rivera',
  'class_johnson'
]);

// ============================================================================
// STUDENT AVATAR BUDDIES & EXACT "MY MATH GARDEN" PLANT STAGE GRAPHICS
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

const UNIT_TITLES = {
  1: 'Addition & Subtraction Patterns',
  2: 'Introduction to Multiplication',
  3: 'Multi-Digit Addition & Subtraction',
  4: 'Time, Mass, Volume & Data',
  5: 'Multiplication, Division & Area',
  6: 'Geometry',
  7: 'Extending Multiplication & Fractions'
};

// Exact potted-plant & gold-navy checkmark seal SVG stages
function GardenStageGraphic({ stage = 'not_started', size = 'md' }) {
  const dimClass = size === 'sm' ? 'w-9 h-9' : 'w-16 h-16';

  if (stage === 'mastered') {
    const points = [];
    const spikes = 16;
    const outerR = 30;
    const innerR = 25.5;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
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
// CLOUD SYNC INITIALIZATION (GOOGLE SHEETS + FIREBASE + LOCALSTORAGE)
// ============================================================================
let firebaseAuth = null;
let firebaseDb = null;
let appNamespaceId = 'wrps_3rd_math_garden';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const parsedConfig =
      typeof __firebase_config === 'string'
        ? JSON.parse(__firebase_config)
        : __firebase_config;
    const fbApp =
      getApps().length > 0 ? getApps()[0] : initializeApp(parsedConfig);
    firebaseAuth = getAuth(fbApp);
    firebaseDb = getFirestore(fbApp);
  }
  if (typeof __app_id !== 'undefined' && __app_id) {
    appNamespaceId = String(__app_id).replace(/[^a-zA-Z0-9_-]/g, '_');
  }
} catch (err) {
  // Fallback handled automatically
}

function hasAppsScriptHost() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.google && window.google.script && window.google.script.run)
  );
}

function hasGoogleSheetsEndpoint() {
  return Boolean(
    GOOGLE_SHEETS_WEB_APP_URL &&
      GOOGLE_SHEETS_WEB_APP_URL.trim().startsWith('http')
  );
}

async function copyTextSafely(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    // Fall back below
  }
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textArea);
    return ok;
  } catch (e) {
    return false;
  }
}

function downloadCsvForGoogleSheets(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(','))
  ];
  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================================
// DISTRICT CONFIGURATION (WISCONSIN RAPIDS PUBLIC SCHOOLS - 7 SCHOOLS)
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
    primary: '#E11D24',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-200 text-red-900',
    titleText: 'WISCONSIN RAPIDS',
    subtitleText: 'PUBLIC SCHOOLS'
  },
  'Grant Elementary': {
    primary: '#6B141A',
    secondary: '#111827',
    badgeBg: 'bg-rose-50 border-rose-200 text-rose-950',
    titleText: 'GRANT',
    subtitleText: 'ELEMENTARY'
  },
  'Grove Elementary': {
    primary: '#15803D',
    secondary: '#111827',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    titleText: 'GROVE',
    subtitleText: 'ELEMENTARY'
  },
  'Howe Elementary': {
    primary: '#B91C1C',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-200 text-red-950',
    titleText: 'HOWE',
    subtitleText: 'ELEMENTARY'
  },
  'Mead Elementary': {
    primary: '#2E4A9E',
    secondary: '#FACC15',
    badgeBg: 'bg-blue-50 border-blue-200 text-blue-950',
    titleText: 'MEAD',
    subtitleText: 'ELEMENTARY'
  },
  'Think Academy': {
    primary: '#EF2323',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-200 text-red-950',
    titleText: 'THINK',
    subtitleText: 'ACADEMY'
  },
  'Washington Elementary': {
    primary: '#262B7A',
    secondary: '#EAB308',
    badgeBg: 'bg-indigo-50 border-indigo-200 text-indigo-950',
    titleText: 'WASHINGTON',
    subtitleText: 'ELEMENTARY'
  },
  'Woodside Elementary': {
    primary: '#B83333',
    secondary: '#111827',
    badgeBg: 'bg-red-50 border-red-200 text-red-950',
    titleText: 'WOODSIDE',
    subtitleText: 'ELEMENTARY'
  }
};

function SchoolLogoBadge({ school = 'WRPS', compact = false }) {
  const theme = SCHOOL_THEMES[school] || SCHOOL_THEMES.WRPS;

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-extrabold tracking-wide shadow-xs ${theme.badgeBg}`}
      >
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: theme.primary }}
        />
        <span>{theme.titleText}</span>
      </span>
    );
  }

  return (
    <div
      className="inline-flex flex-col items-center justify-center bg-white rounded-xl px-3 py-1.5 shadow-sm select-none shrink-0"
      style={{
        border: `2.5px solid ${theme.primary}`,
        borderBottomWidth: '4px'
      }}
    >
      <div
        className="text-[11px] sm:text-xs font-black tracking-wider leading-none uppercase"
        style={{ color: theme.primary }}
      >
        {theme.titleText}
      </div>
      <div
        className="w-full my-1 h-[2px] rounded-full"
        style={{
          backgroundColor:
            theme.secondary === '#111827' ? theme.primary : theme.secondary
        }}
      />
      <div className="text-[9px] font-extrabold tracking-widest text-slate-900 leading-none uppercase">
        {theme.subtitleText}
      </div>
    </div>
  );
}

// ============================================================================
// ALL 28 BRIDGES IN MATHEMATICS 3RD GRADE MODULES (UNITS 1 - 7)
// 8 STANDARD-ALIGNED QUESTIONS ON FORM A + 8 QUESTIONS ON FORM B (448 TOTAL)
// + BUILT-IN SMALL-GROUP INTERVENTION & RETEACH PLANS
// ============================================================================
const BRIDGES_MODULES = [
  // -------------------- UNIT 1 --------------------
  {
    id: 'u1m1',
    unit: 1,
    moduleNum: 'Mod 1',
    standard: 'CCSS 3.OA.9 • 3.NBT.2',
    shortTitle: 'Addition Facts to 20',
    title: 'Unit 1 • Mod 1: Addition & Subtraction Facts to 20',
    iCan: 'I can use ten-frames, doubles, and make-ten strategies to solve facts fluently.',
    homeTip:
      'Play "Make 20" with playing cards or dice—ask how many more are needed to reach 20.',
    intervention: {
      manipulative: 'Double Ten-Frames & Two-Color Counters + Number Rack (Rekenrek)',
      reteachFocus:
        'Have students build the first addend on the top ten-frame and slide counters up from the bottom frame to complete 10 before counting the leftovers.',
      misconception:
        'Students count all counters by ones instead of decomposing an addend to make a friendly 10.',
      guidedPractice:
        'Use Doubles +/- 1 flash cards (e.g., 7 + 7 = 14, so 7 + 8 = 15) and write all 4 equations in a fact family triangle.',
      enrichment:
        'Challenge students to find all possible two-digit Make-100 pairs ending in 5 or 0 and explain the pattern.'
    },
    forms: {
      A: [
        { id: 'u1m1a1', type: 'single', visual: { type: 'tenframe', filled: 8, added: 5 }, prompt: 'Look at the two ten-frames. Maya moves 2 counters up to make a full ten. What is 8 + 5?', options: ['12', '13', '14', '15'], answer: '13', skillTag: 'Make-Ten Strategy' },
        { id: 'u1m1a2', type: 'single', prompt: 'Leo has 16 stickers. He gives 7 stickers to his friend. Which Doubles Fact helps you find 16 − 7?', options: ['7 + 7 = 14', '8 + 8 = 16', '6 + 6 = 12', '9 + 9 = 18'], answer: '7 + 7 = 14', skillTag: 'Doubles Facts' },
        { id: 'u1m1a3', type: 'numeric', visual: { type: 'numberline_jump', start: 9, jumps: [1, 6] }, prompt: 'Follow the Make-Ten jumps on the open number line: 9 + 1 + 6 = ?', answer: '16', skillTag: 'Open Number Line Jumps' },
        { id: 'u1m1a4', type: 'multi', prompt: 'Check ALL equations that belong to the same fact family as 6 + 8 = 14:', options: ['14 − 6 = 8', '8 + 6 = 14', '14 − 8 = 6', '8 − 6 = 2'], answer: ['14 − 6 = 8', '8 + 6 = 14', '14 − 8 = 6'], skillTag: 'Fact Families' },
        { id: 'u1m1a5', type: 'single', prompt: 'Use Doubles Plus One to solve 7 + 8:', options: ['14', '15', '16', '13'], answer: '15', skillTag: 'Doubles Plus One' },
        { id: 'u1m1a6', type: 'numeric', prompt: 'Solve using Make-Ten: 14 − 9 = ?', answer: '5', skillTag: 'Subtraction Within 20' },
        { id: 'u1m1a7', type: 'numeric', prompt: 'There are 13 birds on a fence. 6 birds fly away. How many birds are still on the fence?', answer: '7', skillTag: 'Subtraction Story Problems' },
        { id: 'u1m1a8', type: 'multi', prompt: 'Check ALL expressions that equal 16:', options: ['8 + 8', '9 + 7', '20 − 4', '10 + 5'], answer: ['8 + 8', '9 + 7', '20 − 4'], skillTag: 'Equivalent Expressions' }
      ],
      B: [
        { id: 'u1m1b1', type: 'single', visual: { type: 'tenframe', filled: 9, added: 6 }, prompt: 'Look at the ten-frames showing 9 + 6. Move 1 counter to make 10. What is the sum?', options: ['14', '15', '16', '17'], answer: '15', skillTag: 'Make-Ten Strategy' },
        { id: 'u1m1b2', type: 'numeric', prompt: 'A basket has 15 apples. 8 are red and the rest are green. How many apples are green?', answer: '7', skillTag: 'Missing Addend' },
        { id: 'u1m1b3', type: 'single', visual: { type: 'numberline_jump', start: 7, jumps: [3, 5] }, prompt: 'Which addition equation matches these number line jumps starting at 7?', options: ['7 + 8 = 15', '7 + 3 = 10', '7 + 5 = 12', '10 + 5 = 15'], answer: '7 + 8 = 15', skillTag: 'Open Number Line Jumps' },
        { id: 'u1m1b4', type: 'multi', prompt: 'Check ALL expressions that equal 12:', options: ['6 + 6', '19 − 7', '8 + 5', '20 − 8'], answer: ['6 + 6', '19 − 7', '20 − 8'], skillTag: 'Equivalent Expressions' },
        { id: 'u1m1b5', type: 'single', prompt: 'Use Doubles Plus One to solve 6 + 7:', options: ['12', '13', '14', '11'], answer: '13', skillTag: 'Doubles Plus One' },
        { id: 'u1m1b6', type: 'numeric', prompt: 'Solve: 17 − 8 = ?', answer: '9', skillTag: 'Subtraction Within 20' },
        { id: 'u1m1b7', type: 'numeric', prompt: 'Maya had 12 crayons and gave 5 to Liam. How many crayons does Maya have left?', answer: '7', skillTag: 'Subtraction Story Problems' },
        { id: 'u1m1b8', type: 'multi', prompt: 'Check ALL expressions that equal 14:', options: ['7 + 7', '9 + 5', '18 − 4', '8 + 5'], answer: ['7 + 7', '9 + 5', '18 − 4'], skillTag: 'Fact Fluency' }
      ]
    }
  },
  {
    id: 'u1m2',
    unit: 1,
    moduleNum: 'Mod 2',
    standard: 'CCSS 3.NBT.2',
    shortTitle: 'Double-Digit Addition',
    title: 'Unit 1 • Mod 2: Double-Digit Addition Strategies',
    iCan: 'I can add two-digit numbers using Base-Ten blocks, splitting by place value, and open number lines.',
    homeTip:
      'Ask your child to add two 2-digit prices at the grocery store by adding tens first, then ones.',
    intervention: {
      manipulative: 'Base-Ten Blocks (Tens & Ones) + Open Number Line Strips',
      reteachFocus:
        'Build both two-digit numbers with Base-Ten rods and units, combine tens first, and physically trade 10 unit cubes for 1 ten rod when ones exceed 9.',
      misconception:
        'Writing 612 instead of 72 when 6 tens and 12 ones are combined without regrouping 10 ones into a ten.',
      guidedPractice:
        'Practice "Get to a Friendly Ten" on an open number line (e.g., 38 + 24 -> 38 + 2 = 40, + 22 = 62).',
      enrichment:
        'Have students solve 48 + 37 using three different Bridges strategies (Splitting, Number Line, Give & Take) and compare efficiency.'
    },
    forms: {
      A: [
        { id: 'u1m2a1', type: 'single', visual: { type: 'baseten', hundreds: 0, tens: 6, ones: 12 }, prompt: 'Look at the Base-Ten blocks: 6 tens and 12 ones. If you trade 10 ones for 1 ten, what number is shown?', options: ['62', '72', '82', '612'], answer: '72', skillTag: 'Regrouping Tens & Ones' },
        { id: 'u1m2a2', type: 'numeric', visual: { type: 'numberline_jump', start: 38, jumps: [20, 4] }, prompt: 'Use the number line jumps to solve 38 + 24:', answer: '62', skillTag: 'Open Number Line Addition' },
        { id: 'u1m2a3', type: 'single', prompt: 'Ava scored 47 points in Round 1 and 36 points in Round 2. How many points did she score in all?', options: ['73', '81', '83', '93'], answer: '83', skillTag: 'Two-Digit Word Problems' },
        { id: 'u1m2a4', type: 'multi', prompt: 'Check ALL ways to solve 29 + 35:', options: ['30 + 34', '20 + 30 + 9 + 5', '29 + 30 + 5', '50 + 13'], answer: ['30 + 34', '20 + 30 + 9 + 5', '29 + 30 + 5'], skillTag: 'Give & Take / Splitting' },
        { id: 'u1m2a5', type: 'single', prompt: 'Use splitting by place value to solve 36 + 48:', options: ['74', '84', '94', '82'], answer: '84', skillTag: 'Splitting by Place Value' },
        { id: 'u1m2a6', type: 'numeric', prompt: 'Solve: 57 + 25 = ?', answer: '82', skillTag: 'Two-Digit Addition' },
        { id: 'u1m2a7', type: 'numeric', prompt: 'Ethan collected 64 shells in the morning and 29 shells in the afternoon. How many shells did he collect in all?', answer: '93', skillTag: 'Friendly Ten Compensation' },
        { id: 'u1m2a8', type: 'multi', prompt: 'Check ALL expressions that equal 75:', options: ['48 + 27', '50 + 25', '39 + 36', '42 + 32'], answer: ['48 + 27', '50 + 25', '39 + 36'], skillTag: 'Equivalent Sums' }
      ],
      B: [
        { id: 'u1m2b1', type: 'single', visual: { type: 'baseten', hundreds: 0, tens: 5, ones: 14 }, prompt: 'Count the Base-Ten blocks: 5 tens and 14 ones. What is the total value?', options: ['54', '64', '74', '514'], answer: '64', skillTag: 'Regrouping Tens & Ones' },
        { id: 'u1m2b2', type: 'numeric', prompt: 'A library shelf has 46 fiction books and 28 nonfiction books. How many books are on the shelf?', answer: '74', skillTag: 'Two-Digit Word Problems' },
        { id: 'u1m2b3', type: 'single', visual: { type: 'numberline_jump', start: 54, jumps: [10, 10, 7] }, prompt: 'Which problem is solved on this open number line?', options: ['54 + 27 = 81', '54 + 17 = 71', '54 + 20 = 74', '54 + 27 = 71'], answer: '54 + 27 = 81', skillTag: 'Open Number Line Addition' },
        { id: 'u1m2b4', type: 'multi', prompt: 'Check ALL equations equal to 91:', options: ['45 + 46', '58 + 33', '62 + 29', '49 + 41'], answer: ['45 + 46', '58 + 33', '62 + 29'], skillTag: 'Equivalent Sums' },
        { id: 'u1m2b5', type: 'single', prompt: 'Solve: 39 + 44 = ?', options: ['73', '83', '93', '85'], answer: '83', skillTag: 'Friendly Ten Compensation' },
        { id: 'u1m2b6', type: 'numeric', prompt: 'What is 28 + 56?', answer: '84', skillTag: 'Two-Digit Addition' },
        { id: 'u1m2b7', type: 'numeric', prompt: 'A class read 67 pages on Monday and 26 pages on Tuesday. How many pages did they read in all?', answer: '93', skillTag: 'Two-Digit Word Problems' },
        { id: 'u1m2b8', type: 'multi', prompt: 'Check ALL expressions equal to 85:', options: ['47 + 38', '60 + 25', '59 + 26', '45 + 35'], answer: ['47 + 38', '60 + 25', '59 + 26'], skillTag: 'Splitting by Place Value' }
      ]
    }
  },
  {
    id: 'u1m3',
    unit: 1,
    moduleNum: 'Mod 3',
    standard: 'CCSS 3.NBT.2',
    shortTitle: 'Subtraction Facts & Strategies',
    title: 'Unit 1 • Mod 3: Two-Digit Subtraction Strategies',
    iCan: 'I can subtract two-digit numbers by finding the difference on a number line or using Constant Difference.',
    homeTip:
      'Practice "adding up" to subtract—for example, from 38 up to 62 (+2 to 40, +20 to 60, +2 to 62 = 24).',
    intervention: {
      manipulative: 'Open Number Line Whiteboards & 120-Number Grid',
      reteachFocus:
        'Model "Finding the Difference" by plotting the smaller number on the left of an open number line and hopping up to the larger number via friendly tens.',
      misconception:
        'Subtracting the smaller ones digit from the larger ones digit regardless of position (e.g., solving 63 − 38 as 35).',
      guidedPractice:
        'Use Constant Difference: shift both numbers by +1 or +2 on a number line to turn 61 − 29 into 62 − 30.',
      enrichment:
        'Have students create two subtraction problems that have a difference of 37 using Constant Difference.'
    },
    forms: {
      A: [
        { id: 'u1m3a1', type: 'single', visual: { type: 'numberline_jump', start: 38, jumps: [2, 20, 3] }, prompt: 'Noah added up from 38 to 63 to solve 63 − 38. What is the difference?', options: ['23', '25', '35', '27'], answer: '25', skillTag: 'Adding Up on a Number Line' },
        { id: 'u1m3a2', type: 'numeric', prompt: 'There are 72 third graders at lunch. 29 students finish eating and go to recess. How many students are still eating?', answer: '43', skillTag: 'Two-Digit Subtraction' },
        { id: 'u1m3a3', type: 'single', prompt: 'What is 84 − 47?', options: ['37', '43', '47', '33'], answer: '37', skillTag: 'Finding the Difference' },
        { id: 'u1m3a4', type: 'multi', prompt: 'Check ALL expressions that have the same difference as 61 − 29:', options: ['62 − 30', '32', '60 − 28', '42'], answer: ['62 − 30', '32', '60 − 28'], skillTag: 'Constant Difference' },
        { id: 'u1m3a5', type: 'single', prompt: 'Solve by adding up: 74 − 38 = ?', options: ['34', '36', '44', '46'], answer: '36', skillTag: 'Adding Up Strategy' },
        { id: 'u1m3a6', type: 'numeric', prompt: 'What is 81 − 45?', answer: '36', skillTag: 'Two-Digit Subtraction' },
        { id: 'u1m3a7', type: 'numeric', prompt: 'A baker had 93 rolls and sold 57 rolls. How many rolls are left?', answer: '36', skillTag: 'Subtraction Word Problems' },
        { id: 'u1m3a8', type: 'multi', prompt: 'Check ALL expressions that equal 45:', options: ['72 − 27', '80 − 35', '64 − 19', '90 − 55'], answer: ['72 − 27', '80 − 35', '64 − 19'], skillTag: 'Constant Difference' }
      ],
      B: [
        { id: 'u1m3b1', type: 'single', visual: { type: 'numberline_jump', start: 47, jumps: [3, 30, 4] }, prompt: 'Look at the jumps from 47 to 84. What is 84 − 47?', options: ['34', '37', '43', '47'], answer: '37', skillTag: 'Adding Up on a Number Line' },
        { id: 'u1m3b2', type: 'numeric', prompt: 'Liam had 65 trading cards. He gave 28 cards to his brother. How many cards does Liam have left?', answer: '37', skillTag: 'Subtraction Word Problems' },
        { id: 'u1m3b3', type: 'single', prompt: 'Solve: 90 − 36', options: ['54', '56', '64', '66'], answer: '54', skillTag: 'Subtracting from Multiples of 10' },
        { id: 'u1m3b4', type: 'multi', prompt: 'Check ALL expressions that equal 26:', options: ['54 − 28', '70 − 44', '63 − 37', '81 − 45'], answer: ['54 − 28', '70 − 44', '63 − 37'], skillTag: 'Constant Difference' },
        { id: 'u1m3b5', type: 'single', prompt: 'What is 82 − 47?', options: ['35', '45', '37', '43'], answer: '35', skillTag: 'Two-Digit Subtraction' },
        { id: 'u1m3b6', type: 'numeric', prompt: 'Solve: 76 − 39 = ?', answer: '37', skillTag: 'Constant Difference' },
        { id: 'u1m3b7', type: 'numeric', prompt: 'There were 91 tickets in a roll. 54 tickets were used. How many tickets remain?', answer: '37', skillTag: 'Subtraction Word Problems' },
        { id: 'u1m3b8', type: 'multi', prompt: 'Check ALL expressions that equal 38:', options: ['65 − 27', '70 − 32', '84 − 46', '75 − 47'], answer: ['65 − 27', '70 − 32', '84 − 46'], skillTag: 'Equivalent Differences' }
      ]
    }
  },
  {
    id: 'u1m4',
    unit: 1,
    moduleNum: 'Mod 4',
    standard: 'CCSS 3.OA.8 • 3.NBT.2',
    shortTitle: 'Adding & Subtracting Strategies',
    title: 'Unit 1 • Mod 4: Two-Step Story Problems',
    iCan: 'I can solve two-step addition and subtraction story problems and check if my answer is reasonable.',
    homeTip:
      'Read a two-step story problem together and ask: "What do we need to find first before we can answer the final question?"',
    intervention: {
      manipulative: 'Bar Model / Part-Part-Whole Strips & Two-Step Story Mats',
      reteachFocus:
        'Read the story without numbers first, act out Step 1 with a part-part-whole strip, record the intermediate answer, and then complete Step 2.',
      misconception:
        'Stopping after the first operation or adding all numbers in the problem without attending to action verbs (gave away, lost, bought).',
      guidedPractice:
        'Have students underline the hidden first question inside each story problem before writing an equation.',
      enrichment:
        'Ask students to write a two-step story problem whose final answer is 35 and swap with a partner.'
    },
    forms: {
      A: [
        { id: 'u1m4a1', type: 'single', prompt: 'Sophia picked 24 strawberries. Her brother picked 18 strawberries. They ate 15 strawberries for a snack. How many strawberries are left?', options: ['27', '42', '57', '23'], answer: '27', skillTag: 'Two-Step Add & Subtract' },
        { id: 'u1m4a2', type: 'numeric', prompt: 'A school bus had 48 students. At the first stop, 14 students got off. At the next stop, 9 students got on. How many students are on the bus now?', answer: '43', skillTag: 'Two-Step Subtract & Add' },
        { id: 'u1m4a3', type: 'single', prompt: 'Ethan wants to buy a book for $16 and a puzzle for $19. He has $50. How much money will he have left?', options: ['$15', '$35', '$25', '$14'], answer: '$15', skillTag: 'Two-Step Money Problems' },
        { id: 'u1m4a4', type: 'order', prompt: 'Tap the steps in order to solve: "Start with 60 crayons, lose 12, then buy a new box of 24."', items: ['Start with 60 crayons', 'Subtract 12 lost crayons (= 48)', 'Add 24 new crayons (= 72)'], answer: ['Start with 60 crayons', 'Subtract 12 lost crayons (= 48)', 'Add 24 new crayons (= 72)'], skillTag: 'Sequencing Two-Step Operations' },
        { id: 'u1m4a5', type: 'single', prompt: 'Maya had 32 stickers. She got 29 more stickers on her birthday, then gave 18 to her cousin. How many stickers does she have now?', options: ['43', '61', '79', '53'], answer: '43', skillTag: 'Two-Step Word Problems' },
        { id: 'u1m4a6', type: 'numeric', prompt: 'A store had 75 apples. They sold 28 in the morning and 19 in the afternoon. How many apples are left?', answer: '28', skillTag: 'Two-Step Subtraction' },
        { id: 'u1m4a7', type: 'numeric', prompt: 'Liam had 45 baseball cards. He traded away 17 cards and then bought a pack of 24 cards. How many cards does he have now?', answer: '52', skillTag: 'Two-Step Word Problems' },
        { id: 'u1m4a8', type: 'multi', prompt: 'Check ALL equations that solve: "40 stickers, give 12 away, then buy 15 more":', options: ['40 − 12 + 15 = 43', '28 + 15 = 43', '40 − 27 = 13', '40 + 12 − 15 = 37'], answer: ['40 − 12 + 15 = 43', '28 + 15 = 43'], skillTag: 'Representing Two-Step Equations' }
      ],
      B: [
        { id: 'u1m4b1', type: 'single', prompt: 'A baker made 36 blueberry muffins and 28 banana muffins. She sold 45 muffins in the morning. How many muffins are left?', options: ['19', '64', '29', '21'], answer: '19', skillTag: 'Two-Step Add & Subtract' },
        { id: 'u1m4b2', type: 'numeric', prompt: 'Harper had 52 beads. She used 19 beads for a necklace and 15 beads for a bracelet. How many beads does she have left?', answer: '18', skillTag: 'Two-Step Subtraction' },
        { id: 'u1m4b3', type: 'single', prompt: 'Lucas collected 35 cans on Monday and 27 cans on Tuesday. His goal is 80 cans. How many more cans does he need?', options: ['18', '62', '28', '12'], answer: '18', skillTag: 'Multi-Step Goal Comparison' },
        { id: 'u1m4b4', type: 'multi', prompt: 'Which equations solve: "50 balloons, 16 pop, then 12 more are blown up"?', options: ['50 − 16 + 12 = 46', '34 + 12 = 46', '50 − 28 = 22', '50 + 16 − 12 = 54'], answer: ['50 − 16 + 12 = 46', '34 + 12 = 46'], skillTag: 'Representing Two-Step Equations' },
        { id: 'u1m4b5', type: 'single', prompt: 'Noah had 27 toy cars. He got 35 more for his birthday, then gave 19 to his little brother. How many cars does he have now?', options: ['43', '62', '53', '33'], answer: '43', skillTag: 'Two-Step Word Problems' },
        { id: 'u1m4b6', type: 'numeric', prompt: 'A library bin held 80 books. Students borrowed 34 books on Monday and 18 books on Tuesday. How many books remain in the bin?', answer: '28', skillTag: 'Two-Step Subtraction' },
        { id: 'u1m4b7', type: 'numeric', prompt: 'Ava had 54 blocks. She used 26 blocks to build a tower and then found 17 more blocks. How many blocks does she have available now?', answer: '45', skillTag: 'Two-Step Word Problems' },
        { id: 'u1m4b8', type: 'order', prompt: 'Tap the steps in order: "Start with 45 marbles, win 18 more, then lose 13."', items: ['Start with 45 marbles', 'Add 18 marbles won (= 63)', 'Subtract 13 marbles lost (= 50)'], answer: ['Start with 45 marbles', 'Add 18 marbles won (= 63)', 'Subtract 13 marbles lost (= 50)'], skillTag: 'Sequencing Two-Step Operations' }
      ]
    }
  },

  // -------------------- UNIT 2 --------------------
  {
    id: 'u2m1',
    unit: 2,
    moduleNum: 'Mod 1',
    standard: 'CCSS 3.OA.1 • 3.OA.3',
    shortTitle: 'Equal Groups',
    title: 'Unit 2 • Mod 1: Equal Groups & Multiplication Meaning',
    iCan: 'I can represent equal groups as repeated addition and multiplication equations.',
    homeTip:
      'Spot equal groups around the house—like 4 packs of 6 yogurt cups or 3 pairs of shoes—and say the multiplication equation.',
    intervention: {
      manipulative: 'Loops & Groups Mats + Unifix Cubes / Counting Bears',
      reteachFocus:
        'Have students place physical circles for the number of groups first, then deal equal cubes into each circle while skip-counting aloud.',
      misconception:
        'Confusing 4 × 3 with 4 + 3 (adding the two factors instead of forming 4 equal groups of 3).',
      guidedPractice:
        'Connect "___ groups of ___" sentence frames directly to repeated addition and multiplication equations.',
      enrichment:
        'Ask students how many different ways they can arrange 24 counters into equal-sized groups and write all equations.'
    },
    forms: {
      A: [
        { id: 'u2m1a1', type: 'single', visual: { type: 'groups', groups: 4, perGroup: 3, emoji: '🍎' }, prompt: 'Look at the picture of apples in baskets. Which multiplication equation matches the picture?', options: ['4 × 3 = 12', '4 + 3 = 7', '3 × 3 = 9', '4 × 4 = 16'], answer: '4 × 3 = 12', skillTag: 'Equal Groups Models' },
        { id: 'u2m1a2', type: 'numeric', visual: { type: 'groups', groups: 5, perGroup: 4, emoji: '⭐' }, prompt: 'How many stars are there in all across these 5 equal groups?', answer: '20', skillTag: 'Skip-Counting Equal Groups' },
        { id: 'u2m1a3', type: 'single', prompt: 'A ladybug has 6 legs. How many legs do 4 ladybugs have altogether?', options: ['10', '18', '24', '28'], answer: '24', skillTag: 'Multiplication Word Problems' },
        { id: 'u2m1a4', type: 'multi', prompt: 'Check ALL ways to show 3 × 5:', options: ['5 + 5 + 5', '3 groups of 5', '3 + 5', '15'], answer: ['5 + 5 + 5', '3 groups of 5', '15'], skillTag: 'Repeated Addition & Multiplication' },
        { id: 'u2m1a5', type: 'single', prompt: 'There are 6 bags with 3 oranges in each bag. How many oranges are there in all?', options: ['9', '15', '18', '21'], answer: '18', skillTag: 'Equal Groups Word Problems' },
        { id: 'u2m1a6', type: 'numeric', prompt: 'A hand has 5 fingers. How many fingers are on 7 hands?', answer: '35', skillTag: 'Multiplying by 5' },
        { id: 'u2m1a7', type: 'numeric', prompt: 'There are 8 pairs of shoes in the closet. How many individual shoes are there?', answer: '16', skillTag: 'Multiplying by 2' },
        { id: 'u2m1a8', type: 'multi', prompt: 'Check ALL ways to represent 5 × 6:', options: ['6 + 6 + 6 + 6 + 6', '5 groups of 6', '30', '5 + 6'], answer: ['6 + 6 + 6 + 6 + 6', '5 groups of 6', '30'], skillTag: 'Multiple Representations' }
      ],
      B: [
        { id: 'u2m1b1', type: 'single', visual: { type: 'groups', groups: 3, perGroup: 6, emoji: '🍪' }, prompt: 'Look at the plates of cookies. Which equation tells how many cookies there are in all?', options: ['3 × 6 = 18', '3 + 6 = 9', '6 × 6 = 36', '3 × 5 = 15'], answer: '3 × 6 = 18', skillTag: 'Equal Groups Models' },
        { id: 'u2m1b2', type: 'numeric', prompt: 'There are 6 vases on a table. Each vase holds 5 flowers. How many flowers are there in all?', answer: '30', skillTag: 'Equal Groups Word Problems' },
        { id: 'u2m1b3', type: 'single', prompt: 'Which story problem matches 7 × 2?', options: ['7 pairs of socks in a drawer', '7 red marbles and 2 blue marbles', '7 cookies shared with 2 friends', '7 − 2 apples left'], answer: '7 pairs of socks in a drawer', skillTag: 'Contextualizing Multiplication' },
        { id: 'u2m1b4', type: 'multi', prompt: 'Check ALL expressions equal to 4 × 6:', options: ['6 + 6 + 6 + 6', '6 × 4', '24', '4 + 6'], answer: ['6 + 6 + 6 + 6', '6 × 4', '24'], skillTag: 'Repeated Addition & Multiplication' },
        { id: 'u2m1b5', type: 'single', prompt: 'There are 4 weeks in a month, and 7 days in each week. How many days are in 4 weeks?', options: ['11', '21', '28', '32'], answer: '28', skillTag: 'Equal Groups Word Problems' },
        { id: 'u2m1b6', type: 'numeric', prompt: '9 bicycles are parked outside. Each bicycle has 2 wheels. How many wheels are there in all?', answer: '18', skillTag: 'Multiplying by 2' },
        { id: 'u2m1b7', type: 'numeric', prompt: 'There are 5 boxes with 8 crayons in each box. How many crayons are there altogether?', answer: '40', skillTag: 'Multiplying by 5' },
        { id: 'u2m1b8', type: 'multi', prompt: 'Check ALL ways to show 3 × 9:', options: ['9 + 9 + 9', '3 groups of 9', '27', '3 + 9'], answer: ['9 + 9 + 9', '3 groups of 9', '27'], skillTag: 'Multiple Representations' }
      ]
    }
  },
  {
    id: 'u2m2',
    unit: 2,
    moduleNum: 'Mod 2',
    standard: 'CCSS 3.OA.1 • 3.OA.5',
    shortTitle: 'Arrays & Number Lines',
    title: 'Unit 2 • Mod 2: Arrays & Commutative Property',
    iCan: 'I can build arrays to model multiplication and use the turn-around (commutative) property.',
    homeTip:
      'Look at muffin tins, egg cartons, or window panes and ask: "How many rows and how many in each row?"',
    intervention: {
      manipulative: '1-Inch Color Tiles & Array Grid Paper',
      reteachFocus:
        'Have students build a 3 × 5 rectangle with color tiles, count the total, and physically rotate the grid paper 90 degrees to prove 5 × 3 has the exact same total.',
      misconception:
        'Double-counting the corner tile when counting rows and columns separately.',
      guidedPractice:
        'Practice skip-counting each row aloud while pointing to the row with a finger.',
      enrichment:
        'Give students 36 tiles and challenge them to build and sketch every possible rectangular array.'
    },
    forms: {
      A: [
        { id: 'u2m2a1', type: 'single', visual: { type: 'array', rows: 3, cols: 5 }, prompt: 'Look at the dot array. How many rows and columns does it show?', options: ['3 rows of 5 (3 × 5 = 15)', '5 rows of 5 (5 × 5 = 25)', '3 rows of 4 (3 × 4 = 12)', '2 rows of 5 (2 × 5 = 10)'], answer: '3 rows of 5 (3 × 5 = 15)', skillTag: 'Reading Arrays' },
        { id: 'u2m2a2', type: 'numeric', visual: { type: 'array', rows: 4, cols: 6 }, prompt: 'How many total dots are in this 4 × 6 array?', answer: '24', skillTag: 'Calculating Array Totals' },
        { id: 'u2m2a3', type: 'single', prompt: 'If you know 7 × 4 = 28, what is 4 × 7?', options: ['11', '24', '28', '32'], answer: '28', skillTag: 'Commutative Property' },
        { id: 'u2m2a4', type: 'multi', prompt: 'Check ALL arrays that have 18 tiles:', options: ['3 rows of 6', '2 rows of 9', '6 rows of 3', '4 rows of 4'], answer: ['3 rows of 6', '2 rows of 9', '6 rows of 3'], skillTag: 'Factor Pairs in Arrays' },
        { id: 'u2m2a5', type: 'single', visual: { type: 'numberline_jump', start: 0, jumps: [4, 4, 4, 4] }, prompt: 'Which multiplication equation matches the equal jumps on this number line?', options: ['4 × 4 = 16', '4 × 3 = 12', '4 + 4 = 8', '5 × 4 = 20'], answer: '4 × 4 = 16', skillTag: 'Multiplication on Number Lines' },
        { id: 'u2m2a6', type: 'numeric', prompt: 'A muffin pan has 3 rows with 4 muffins in each row. How many muffins are in the pan?', answer: '12', skillTag: 'Real-World Arrays' },
        { id: 'u2m2a7', type: 'numeric', prompt: 'If 8 × 3 = 24, what is 3 × 8?', answer: '24', skillTag: 'Commutative Property' },
        { id: 'u2m2a8', type: 'multi', prompt: 'Check ALL arrays that have 20 tiles:', options: ['4 rows of 5', '2 rows of 10', '5 rows of 4', '3 rows of 7'], answer: ['4 rows of 5', '2 rows of 10', '5 rows of 4'], skillTag: 'Factor Pairs in Arrays' }
      ],
      B: [
        { id: 'u2m2b1', type: 'single', visual: { type: 'array', rows: 4, cols: 5 }, prompt: 'Which equation represents this array of dots?', options: ['4 × 5 = 20', '4 + 5 = 9', '3 × 5 = 15', '5 × 5 = 25'], answer: '4 × 5 = 20', skillTag: 'Reading Arrays' },
        { id: 'u2m2b2', type: 'numeric', prompt: 'A marching band lines up in 5 rows with 7 students in each row. How many students are in the band?', answer: '35', skillTag: 'Real-World Arrays' },
        { id: 'u2m2b3', type: 'single', prompt: 'Which equation shows the Commutative (Turn-Around) Property of Multiplication?', options: ['6 × 3 = 3 × 6', '6 × 3 = 10 + 8', '6 + 3 = 9', '6 × 1 = 6'], answer: '6 × 3 = 3 × 6', skillTag: 'Commutative Property' },
        { id: 'u2m2b4', type: 'multi', prompt: 'Check ALL arrays that equal 24:', options: ['4 × 6', '3 × 8', '2 × 12', '5 × 5'], answer: ['4 × 6', '3 × 8', '2 × 12'], skillTag: 'Factor Pairs in Arrays' },
        { id: 'u2m2b5', type: 'single', visual: { type: 'numberline_jump', start: 0, jumps: [5, 5, 5] }, prompt: 'Which multiplication equation matches these jumps on the number line?', options: ['3 × 5 = 15', '5 × 5 = 25', '3 + 5 = 8', '4 × 5 = 20'], answer: '3 × 5 = 15', skillTag: 'Multiplication on Number Lines' },
        { id: 'u2m2b6', type: 'numeric', prompt: 'An egg carton has 2 rows of 6 eggs. How many eggs are in the carton?', answer: '12', skillTag: 'Real-World Arrays' },
        { id: 'u2m2b7', type: 'numeric', prompt: 'If 9 × 4 = 36, what is 4 × 9?', answer: '36', skillTag: 'Commutative Property' },
        { id: 'u2m2b8', type: 'multi', prompt: 'Check ALL arrays that have 16 tiles:', options: ['4 rows of 4', '2 rows of 8', '8 rows of 2', '3 rows of 6'], answer: ['4 rows of 4', '2 rows of 8', '8 rows of 2'], skillTag: 'Factor Pairs in Arrays' }
      ]
    }
  },
  {
    id: 'u2m3',
    unit: 2,
    moduleNum: 'Mod 3',
    standard: 'CCSS 3.OA.5 • 3.OA.7',
    shortTitle: 'Ratio Tables & Known Facts',
    title: 'Unit 2 • Mod 3: Ratio Tables & Known Facts (2s, 5s, 10s)',
    iCan: 'I can use ratio tables and doubling strategies to multiply with 2s, 4s, 5s, and 10s.',
    homeTip:
      'Practice doubling: ask your child to double a 2s fact to find a 4s fact (e.g., 2 × 7 = 14, so 4 × 7 = 28).',
    intervention: {
      manipulative: 'Ratio Table Strips & Nickel/Dime Coin Sets',
      reteachFocus:
        'Build a vertical ratio table (1 pack -> 5, 2 packs -> 10, 4 packs -> 20) so students see that doubling the packs doubles the total.',
      misconception:
        'Adding 2 instead of doubling when moving from a ×2 fact to a ×4 fact.',
      guidedPractice:
        'Use nickels (5¢) and dimes (10¢) to anchor skip-counting patterns and half-of-ten relationships.',
      enrichment:
        'Have students extend a ratio table to 12 groups using 10 groups + 2 groups.'
    },
    forms: {
      A: [
        { id: 'u2m3a1', type: 'single', prompt: '1 pack of markers has 6 markers. 2 packs have 12 markers. How many markers are in 4 packs?', options: ['18', '24', '20', '16'], answer: '24', skillTag: 'Doubling in Ratio Tables' },
        { id: 'u2m3a2', type: 'numeric', prompt: '1 dime is worth 10 cents. How many cents are 8 dimes worth?', answer: '80', skillTag: 'Multiplying by 10' },
        { id: 'u2m3a3', type: 'single', prompt: 'If 5 × 7 = 35, what is 6 × 7? (Add one more group of 7!)', options: ['36', '40', '42', '49'], answer: '42', skillTag: 'Using Known Facts (+1 Group)' },
        { id: 'u2m3a4', type: 'multi', prompt: 'Check ALL true statements about multiples of 5:', options: ['They always end in 0 or 5', '5 × 6 = 30', '5 × 9 = 45', '5 × 4 = 25'], answer: ['They always end in 0 or 5', '5 × 6 = 30', '5 × 9 = 45'], skillTag: 'Multiples of 5 Patterns' },
        { id: 'u2m3a5', type: 'single', prompt: '2 × 8 = 16. Double that product to find 4 × 8:', options: ['24', '32', '28', '36'], answer: '32', skillTag: 'Doubling 2s to Find 4s' },
        { id: 'u2m3a6', type: 'numeric', prompt: '1 box holds 10 pencils. How many pencils are in 9 boxes?', answer: '90', skillTag: 'Multiplying by 10' },
        { id: 'u2m3a7', type: 'numeric', prompt: 'If 5 × 8 = 40, what is 6 × 8?', answer: '48', skillTag: 'Using Known Facts (+1 Group)' },
        { id: 'u2m3a8', type: 'multi', prompt: 'Check ALL equations that are true:', options: ['4 × 6 = 24', '10 × 7 = 70', '5 × 7 = 35', '4 × 9 = 32'], answer: ['4 × 6 = 24', '10 × 7 = 70', '5 × 7 = 35'], skillTag: '2s, 4s, 5s, 10s Fluency' }
      ],
      B: [
        { id: 'u2m3b1', type: 'single', prompt: '2 × 9 = 18. Double that to find 4 × 9:', options: ['27', '32', '36', '38'], answer: '36', skillTag: 'Doubling 2s to Find 4s' },
        { id: 'u2m3b2', type: 'numeric', prompt: 'A nickel is worth 5 cents. How many cents are 9 nickels worth?', answer: '45', skillTag: 'Multiplying by 5' },
        { id: 'u2m3b3', type: 'single', prompt: '10 × 6 = 60. Subtract one group of 6 to find 9 × 6:', options: ['50', '54', '56', '66'], answer: '54', skillTag: '10s Minus 1 Group Strategy' },
        { id: 'u2m3b4', type: 'multi', prompt: 'Check ALL equations that equal 40:', options: ['4 × 10', '5 × 8', '2 × 20', '6 × 7'], answer: ['4 × 10', '5 × 8', '2 × 20'], skillTag: 'Equivalent Products' },
        { id: 'u2m3b5', type: 'single', prompt: '1 bag holds 7 apples. 2 bags hold 14 apples. How many apples do 4 bags hold?', options: ['21', '28', '24', '35'], answer: '28', skillTag: 'Doubling in Ratio Tables' },
        { id: 'u2m3b6', type: 'numeric', prompt: '10 × 8 = ?', answer: '80', skillTag: 'Multiplying by 10' },
        { id: 'u2m3b7', type: 'numeric', prompt: '10 × 7 = 70. Subtract one group of 7 to find 9 × 7:', answer: '63', skillTag: '10s Minus 1 Group Strategy' },
        { id: 'u2m3b8', type: 'multi', prompt: 'Check ALL equations equal to 30:', options: ['3 × 10', '5 × 6', '2 × 15', '4 × 8'], answer: ['3 × 10', '5 × 6', '2 × 15'], skillTag: '2s, 5s, 10s Fluency' }
      ]
    }
  },
  {
    id: 'u2m4',
    unit: 2,
    moduleNum: 'Mod 4',
    standard: 'CCSS 3.OA.3 • 3.OA.8',
    shortTitle: 'Choosing a Strategy',
    title: 'Unit 2 • Mod 4: Multiplication Story Problems & Strategy Choice',
    iCan: 'I can solve multiplication story problems and choose an efficient strategy.',
    homeTip:
      'Ask your child to explain which multiplication strategy (equal groups, array, or doubling) felt fastest for a word problem.',
    intervention: {
      manipulative: 'Strategy Choice Mat (Equal Groups / Array / Ratio Table / Number Line)',
      reteachFocus:
        'Read each story problem and identify the two factors: "How many groups?" and "How many in each group?" before choosing a visual model.',
      misconception:
        'Using the wrong operation when a word problem compares groups or includes an extra step.',
      guidedPractice:
        'Model solving the same story problem two ways (e.g., an array and a ratio table) to verify the product.',
      enrichment:
        'Challenge students to write a two-step problem combining multiplication and addition (e.g., 4 packs of 6 + 5 loose stickers).'
    },
    forms: {
      A: [
        { id: 'u2m4a1', type: 'single', prompt: 'Each picnic table seats 6 people. There are 7 picnic tables at the park. How many people can sit at the tables?', options: ['13', '36', '42', '48'], answer: '42', skillTag: 'Multiplication Story Problems' },
        { id: 'u2m4a2', type: 'numeric', prompt: 'A spider has 8 legs. How many legs do 4 spiders have in all?', answer: '32', skillTag: 'Equal Groups Word Problems' },
        { id: 'u2m4a3', type: 'single', prompt: 'Maya bought 3 packs of pencils with 8 pencils in each pack. She gave 4 pencils to her friend. How many pencils does Maya have left?', options: ['20', '24', '28', '19'], answer: '20', skillTag: 'Two-Step Multiply & Subtract' },
        { id: 'u2m4a4', type: 'multi', prompt: 'Check ALL true equations:', options: ['6 × 6 = 36', '7 × 5 = 35', '8 × 3 = 24', '9 × 4 = 32'], answer: ['6 × 6 = 36', '7 × 5 = 35', '8 × 3 = 24'], skillTag: 'Multiplication Fluency' },
        { id: 'u2m4a5', type: 'single', prompt: 'A shelf has 4 rows of books with 9 books in each row. How many books are on the shelf?', options: ['13', '32', '36', '40'], answer: '36', skillTag: 'Array Word Problems' },
        { id: 'u2m4a6', type: 'numeric', prompt: 'Each tricycle has 3 wheels. How many wheels are on 7 tricycles?', answer: '21', skillTag: 'Equal Groups Word Problems' },
        { id: 'u2m4a7', type: 'numeric', prompt: 'Noah bought 5 packs of cards with 6 cards in each pack, plus 4 extra loose cards. How many cards does he have in all?', answer: '34', skillTag: 'Two-Step Multiply & Add' },
        { id: 'u2m4a8', type: 'multi', prompt: 'Check ALL expressions that equal 36:', options: ['6 × 6', '4 × 9', '3 × 12', '5 × 7'], answer: ['6 × 6', '4 × 9', '3 × 12'], skillTag: 'Equivalent Products' }
      ],
      B: [
        { id: 'u2m4b1', type: 'single', prompt: 'There are 8 rows of chairs in the music room. Each row has 5 chairs. How many chairs are there in all?', options: ['13', '35', '40', '45'], answer: '40', skillTag: 'Array Word Problems' },
        { id: 'u2m4b2', type: 'numeric', prompt: 'A box holds 9 granola bars. Dad buys 4 boxes. How many granola bars does he have?', answer: '36', skillTag: 'Multiplication Story Problems' },
        { id: 'u2m4b3', type: 'single', prompt: 'Leo has 4 bags of 6 marbles and 5 loose marbles in his pocket. How many marbles does Leo have altogether?', options: ['24', '29', '15', '30'], answer: '29', skillTag: 'Two-Step Multiply & Add' },
        { id: 'u2m4b4', type: 'multi', prompt: 'Check ALL expressions equal to 24:', options: ['3 × 8', '4 × 6', '2 × 12', '5 × 5'], answer: ['3 × 8', '4 × 6', '2 × 12'], skillTag: 'Equivalent Products' },
        { id: 'u2m4b5', type: 'single', prompt: 'There are 6 teams with 7 players on each team. How many players are there in all?', options: ['13', '36', '42', '48'], answer: '42', skillTag: 'Multiplication Story Problems' },
        { id: 'u2m4b6', type: 'numeric', prompt: 'A clover has 3 leaves. How many leaves are on 9 clovers?', answer: '27', skillTag: 'Equal Groups Word Problems' },
        { id: 'u2m4b7', type: 'numeric', prompt: 'Ava baked 3 trays of 8 cookies and ate 2 cookies. How many cookies are left?', answer: '22', skillTag: 'Two-Step Multiply & Subtract' },
        { id: 'u2m4b8', type: 'multi', prompt: 'Check ALL true equations:', options: ['7 × 4 = 28', '6 × 8 = 48', '9 × 5 = 45', '8 × 4 = 36'], answer: ['7 × 4 = 28', '6 × 8 = 48', '9 × 5 = 45'], skillTag: 'Multiplication Fluency' }
      ]
    }
  },

  // -------------------- UNIT 3 (INCLUDING FOCUS A ADDITION & FOCUS B SUBTRACTION) --------------------
  {
    id: 'u3m1',
    unit: 3,
    moduleNum: 'Mod 1',
    standard: 'CCSS 3.NBT.1',
    shortTitle: 'Rounding to 10 & 100',
    title: 'Unit 3 • Mod 1: Rounding to the Nearest 10 & 100',
    iCan: 'I can round two- and three-digit numbers to the nearest 10 and nearest 100 using a number line.',
    homeTip:
      'Say a 3-digit number (like 348) and ask: "Which two hundreds is it between, and which one is closer?"',
    intervention: {
      manipulative: '0–1,000 Benchmark Number Lines & Midpoint Cards (5s and 50s)',
      reteachFocus:
        'Identify the two benchmark tens or hundreds first, mark the exact halfway point (ending in 5 or 50), and place the number on the line before rounding.',
      misconception:
        'Dropping the hundreds digit when rounding a 3-digit number to the nearest 10 (e.g., rounding 247 to 50 instead of 250).',
      guidedPractice:
        'Highlight the target place value and underline the neighbor digit to its right to decide whether to stay or round up.',
      enrichment:
        'Ask students to list the smallest and largest whole numbers that round to 400 when rounded to the nearest hundred (350 and 449).'
    },
    forms: {
      A: [
        { id: 'u3m1a1', type: 'single', prompt: 'What is 347 rounded to the nearest 100?', options: ['300', '350', '400', '340'], answer: '300', skillTag: 'Rounding to Nearest 100' },
        { id: 'u3m1a2', type: 'numeric', prompt: 'Round 268 to the nearest 10:', answer: '270', skillTag: 'Rounding 3-Digit Numbers to 10' },
        { id: 'u3m1a3', type: 'single', prompt: 'A library has 452 books. Rounded to the nearest 100, about how many books does the library have?', options: ['400', '450', '500', '460'], answer: '500', skillTag: 'Halfway Rule (50s) Rounding' },
        { id: 'u3m1a4', type: 'multi', prompt: 'Check ALL numbers that round to 400 when rounded to the nearest 100:', options: ['351', '439', '385', '462'], answer: ['351', '439', '385'], skillTag: 'Range of Numbers Rounding to 100' },
        { id: 'u3m1a5', type: 'single', prompt: 'What is 84 rounded to the nearest 10?', options: ['80', '90', '100', '70'], answer: '80', skillTag: 'Rounding to Nearest 10' },
        { id: 'u3m1a6', type: 'numeric', prompt: 'Round 619 to the nearest 100:', answer: '600', skillTag: 'Rounding to Nearest 100' },
        { id: 'u3m1a7', type: 'numeric', prompt: 'Round 535 to the nearest 10:', answer: '540', skillTag: 'Halfway Rule (5s) Rounding' },
        { id: 'u3m1a8', type: 'multi', prompt: 'Check ALL numbers that round to 70 when rounded to the nearest 10:', options: ['65', '74', '68', '76'], answer: ['65', '74', '68'], skillTag: 'Range of Numbers Rounding to 10' }
      ],
      B: [
        { id: 'u3m1b1', type: 'single', prompt: 'What is 682 rounded to the nearest 100?', options: ['600', '680', '700', '800'], answer: '700', skillTag: 'Rounding to Nearest 100' },
        { id: 'u3m1b2', type: 'numeric', prompt: 'Round 434 to the nearest 10:', answer: '430', skillTag: 'Rounding 3-Digit Numbers to 10' },
        { id: 'u3m1b3', type: 'single', prompt: 'Which number rounds to 60 when rounded to the nearest 10?', options: ['52', '57', '66', '68'], answer: '57', skillTag: 'Rounding to Nearest 10' },
        { id: 'u3m1b4', type: 'multi', prompt: 'Check ALL numbers that round to 500 when rounded to the nearest 100:', options: ['450', '548', '491', '555'], answer: ['450', '548', '491'], skillTag: 'Range of Numbers Rounding to 100' },
        { id: 'u3m1b5', type: 'single', prompt: 'What is 296 rounded to the nearest 10?', options: ['290', '300', '200', '295'], answer: '300', skillTag: 'Rounding Across a Hundred' },
        { id: 'u3m1b6', type: 'numeric', prompt: 'Round 749 to the nearest 100:', answer: '700', skillTag: 'Rounding to Nearest 100' },
        { id: 'u3m1b7', type: 'numeric', prompt: 'Round 825 to the nearest 10:', answer: '830', skillTag: 'Halfway Rule (5s) Rounding' },
        { id: 'u3m1b8', type: 'multi', prompt: 'Check ALL numbers that round to 90 when rounded to the nearest 10:', options: ['86', '94', '85', '95'], answer: ['86', '94', '85'], skillTag: 'Range of Numbers Rounding to 10' }
      ]
    }
  },
  {
    id: 'u3m2',
    unit: 3,
    moduleNum: 'Mod 2',
    standard: 'CCSS 3.NBT.2',
    shortTitle: '3-Digit Addition',
    title: 'Unit 3 • Mod 2: Three-Digit Addition Strategies',
    iCan: 'I can add three-digit numbers using Base-Ten blocks, splitting by place value, and open number lines.',
    homeTip:
      'Have your child add hundreds first, then tens, then ones (e.g., 245 + 138 -> 300 + 70 + 13 = 383).',
    intervention: {
      manipulative: 'Base-Ten Flats, Rods, Units + Place-Value Splitting Mats',
      reteachFocus:
        'Have students record partial sums vertically (Hundreds + Tens + Ones) so they see why 10 tens regroup into 1 hundred.',
      misconception:
        'Forgetting to add the regrouped hundred or ten when combining partial sums.',
      guidedPractice:
        'Use Give & Take when one addend is close to a hundred (e.g., 298 + 145 -> 300 + 143 = 443).',
      enrichment:
        'Provide a missing-digit 3-digit addition puzzle where students deduce the missing tens and ones digits.'
    },
    forms: {
      A: [
        { id: 'u3m2a1', type: 'single', visual: { type: 'baseten', hundreds: 3, tens: 11, ones: 4 }, prompt: 'Look at the Base-Ten blocks: 3 hundreds, 11 tens, and 4 ones. Trade 10 tens for 1 hundred. What number is shown?', options: ['314', '414', '404', '3114'], answer: '414', skillTag: 'Regrouping 10 Tens into 1 Hundred' },
        { id: 'u3m2a2', type: 'numeric', prompt: 'Solve: 246 + 138 = ?', answer: '384', skillTag: 'Three-Digit Addition' },
        { id: 'u3m2a3', type: 'single', prompt: 'A school collected 354 cans in October and 268 cans in November. How many cans did they collect in all?', options: ['512', '612', '622', '522'], answer: '622', skillTag: 'Three-Digit Word Problems' },
        { id: 'u3m2a4', type: 'multi', prompt: 'Check ALL ways to solve 298 + 145:', options: ['300 + 143', '443', '200 + 100 + 90 + 40 + 8 + 5', '300 + 147'], answer: ['300 + 143', '443', '200 + 100 + 90 + 40 + 8 + 5'], skillTag: 'Give & Take / Splitting' },
        { id: 'u3m2a5', type: 'single', visual: { type: 'numberline_jump', start: 325, jumps: [100, 40, 8] }, prompt: 'Follow the number line jumps to find 325 + 148:', options: ['463', '473', '483', '425'], answer: '473', skillTag: 'Open Number Line 3-Digit Addition' },
        { id: 'u3m2a6', type: 'numeric', prompt: 'Solve: 475 + 256 = ?', answer: '731', skillTag: 'Double Regrouping Addition' },
        { id: 'u3m2a7', type: 'numeric', prompt: 'A plane flew 389 miles in the morning and 245 miles in the afternoon. How many miles did it fly in all?', answer: '634', skillTag: 'Three-Digit Word Problems' },
        { id: 'u3m2a8', type: 'multi', prompt: 'Check ALL expressions equal to 500:', options: ['245 + 255', '398 + 102', '175 + 325', '260 + 250'], answer: ['245 + 255', '398 + 102', '175 + 325'], skillTag: 'Complements to 500' }
      ],
      B: [
        { id: 'u3m2b1', type: 'single', visual: { type: 'baseten', hundreds: 2, tens: 12, ones: 5 }, prompt: 'Count the Base-Ten blocks: 2 hundreds, 12 tens, and 5 ones. What number is shown?', options: ['225', '325', '315', '2125'], answer: '325', skillTag: 'Regrouping 10 Tens into 1 Hundred' },
        { id: 'u3m2b2', type: 'numeric', prompt: 'Solve: 367 + 254 = ?', answer: '621', skillTag: 'Double Regrouping Addition' },
        { id: 'u3m2b3', type: 'single', prompt: 'Use Give & Take to solve 199 + 346:', options: ['545', '547', '445', '535'], answer: '545', skillTag: 'Give & Take Compensation' },
        { id: 'u3m2b4', type: 'multi', prompt: 'Check ALL expressions equal to 600:', options: ['345 + 255', '499 + 101', '280 + 320', '350 + 260'], answer: ['345 + 255', '499 + 101', '280 + 320'], skillTag: 'Complements to 600' },
        { id: 'u3m2b5', type: 'single', visual: { type: 'numberline_jump', start: 240, jumps: [200, 30, 9] }, prompt: 'Follow the jumps on the open number line: 240 + 239 = ?', options: ['469', '479', '489', '459'], answer: '479', skillTag: 'Open Number Line 3-Digit Addition' },
        { id: 'u3m2b6', type: 'numeric', prompt: 'Solve: 438 + 285 = ?', answer: '723', skillTag: 'Three-Digit Addition' },
        { id: 'u3m2b7', type: 'numeric', prompt: 'A zoo had 426 visitors on Saturday and 387 visitors on Sunday. How many visitors came over the weekend?', answer: '813', skillTag: 'Three-Digit Word Problems' },
        { id: 'u3m2b8', type: 'multi', prompt: 'Check ALL ways to solve 397 + 235:', options: ['400 + 232', '632', '300 + 200 + 90 + 30 + 7 + 5', '400 + 238'], answer: ['400 + 232', '632', '300 + 200 + 90 + 30 + 7 + 5'], skillTag: 'Give & Take / Splitting' }
      ]
    }
  },
  {
    id: 'u3m2_add',
    unit: 3,
    moduleNum: 'Focus A',
    standard: 'CCSS 3.NBT.2',
    shortTitle: 'Addition Only Check-In',
    title: 'Unit 3 • Focus A: Multi-Digit Addition Only',
    iCan: 'I can accurately add two- and three-digit numbers with regrouping using place value and number lines.',
    homeTip:
      'Practice adding 3-digit numbers using expanded form (hundreds + tens + ones) and check if the sum makes sense by rounding.',
    intervention: {
      manipulative: 'Place-Value Chart + Expanded Form Addition Cards',
      reteachFocus:
        'Line up hundreds, tens, and ones clearly and write each partial sum on its own line before combining.',
      misconception:
        'Misaligning tens and ones or losing track of regrouped tens/hundreds.',
      guidedPractice:
        'Estimate the sum first by rounding both addends to the nearest 100 so students catch place-value errors immediately.',
      enrichment:
        'Have students create two 3-digit numbers using the digits 1–6 once each to make the largest possible sum.'
    },
    forms: {
      A: [
        { id: 'u3add_a1', type: 'numeric', prompt: 'Solve: 148 + 235 = ?', answer: '383', skillTag: '3-Digit Addition (Regrouping Ones)' },
        { id: 'u3add_a2', type: 'single', prompt: 'What is 367 + 258?', options: ['515', '615', '625', '635'], answer: '625', skillTag: '3-Digit Addition (Double Regrouping)' },
        { id: 'u3add_a3', type: 'numeric', visual: { type: 'numberline_jump', start: 450, jumps: [100, 50, 25] }, prompt: 'Add the jumps on the open number line: 450 + 175 = ?', answer: '625', skillTag: 'Open Number Line Addition' },
        { id: 'u3add_a4', type: 'numeric', prompt: 'A school library has 284 fiction books and 197 nonfiction books. How many books are there in all?', answer: '481', skillTag: 'Addition Story Problems' },
        { id: 'u3add_a5', type: 'single', prompt: 'Use Give & Take to solve 499 + 276:', options: ['775', '777', '675', '765'], answer: '775', skillTag: 'Give & Take Strategy' },
        { id: 'u3add_a6', type: 'numeric', prompt: 'Solve: 539 + 284 = ?', answer: '823', skillTag: '3-Digit Addition' },
        { id: 'u3add_a7', type: 'multi', prompt: 'Check ALL expressions that equal 750:', options: ['425 + 325', '498 + 252', '560 + 190', '450 + 350'], answer: ['425 + 325', '498 + 252', '560 + 190'], skillTag: 'Equivalent 3-Digit Sums' },
        { id: 'u3add_a8', type: 'numeric', prompt: 'Liam earned 345 points in Game 1 and 468 points in Game 2. How many points did he earn altogether?', answer: '813', skillTag: 'Addition Story Problems' }
      ],
      B: [
        { id: 'u3add_b1', type: 'numeric', prompt: 'Solve: 256 + 139 = ?', answer: '395', skillTag: '3-Digit Addition (Regrouping Ones)' },
        { id: 'u3add_b2', type: 'single', prompt: 'What is 478 + 265?', options: ['633', '733', '743', '753'], answer: '743', skillTag: '3-Digit Addition (Double Regrouping)' },
        { id: 'u3add_b3', type: 'numeric', visual: { type: 'numberline_jump', start: 340, jumps: [200, 60, 15] }, prompt: 'Add the jumps on the number line: 340 + 275 = ?', answer: '615', skillTag: 'Open Number Line Addition' },
        { id: 'u3add_b4', type: 'numeric', prompt: 'A bakery sold 376 muffins on Saturday and 248 muffins on Sunday. How many muffins were sold in all?', answer: '624', skillTag: 'Addition Story Problems' },
        { id: 'u3add_b5', type: 'single', prompt: 'Use Give & Take to solve 398 + 354:', options: ['752', '756', '652', '742'], answer: '752', skillTag: 'Give & Take Strategy' },
        { id: 'u3add_b6', type: 'numeric', prompt: 'Solve: 627 + 286 = ?', answer: '913', skillTag: '3-Digit Addition' },
        { id: 'u3add_b7', type: 'multi', prompt: 'Check ALL expressions that equal 800:', options: ['465 + 335', '599 + 201', '370 + 430', '450 + 450'], answer: ['465 + 335', '599 + 201', '370 + 430'], skillTag: 'Equivalent 3-Digit Sums' },
        { id: 'u3add_b8', type: 'numeric', prompt: 'A bus drove 289 miles on Monday and 357 miles on Tuesday. How many miles did it drive in total?', answer: '646', skillTag: 'Addition Story Problems' }
      ]
    }
  },
  {
    id: 'u3m3',
    unit: 3,
    moduleNum: 'Mod 3',
    standard: 'CCSS 3.NBT.2',
    shortTitle: '3-Digit Subtraction',
    title: 'Unit 3 • Mod 3: Three-Digit Subtraction Strategies',
    iCan: 'I can subtract three-digit numbers using open number lines (adding up) and Constant Difference.',
    homeTip:
      'Use Constant Difference for tricky zeros: 400 − 168 has the exact same difference as 399 − 167 = 232!',
    intervention: {
      manipulative: 'Open Number Line Whiteboards & Constant Difference Slider Cards',
      reteachFocus:
        'Start at the subtrahend on an open number line and jump up to the next 10, next 100, and target number, then add the jumps.',
      misconception:
        'Subtracting up instead of regrouping across zeros (e.g., solving 400 − 168 as 368).',
      guidedPractice:
        'Practice subtracting 1 from both numbers on across-zero problems (e.g., 500 − 246 -> 499 − 245 = 254).',
      enrichment:
        'Ask students to prove why 602 − 298 equals 604 − 300 using an open number line diagram.'
    },
    forms: {
      A: [
        { id: 'u3m3a1', type: 'single', visual: { type: 'numberline_jump', start: 275, jumps: [25, 100, 30] }, prompt: 'Maya added up from 275 to 430 to solve 430 − 275. What is the difference?', options: ['145', '155', '165', '245'], answer: '155', skillTag: 'Adding Up on Open Number Line' },
        { id: 'u3m3a2', type: 'numeric', prompt: 'Solve using Constant Difference (subtract 1 from both numbers!): 400 − 168 = ?', answer: '232', skillTag: 'Constant Difference Across Zeros' },
        { id: 'u3m3a3', type: 'single', prompt: 'A theater has 520 seats. 346 seats are filled. How many seats are empty?', options: ['174', '184', '226', '274'], answer: '174', skillTag: 'Three-Digit Subtraction Word Problems' },
        { id: 'u3m3a4', type: 'multi', prompt: 'Check ALL expressions that have the same difference as 502 − 298:', options: ['504 − 300', '204', '500 − 296', '304'], answer: ['504 − 300', '204', '500 − 296'], skillTag: 'Constant Difference' },
        { id: 'u3m3a5', type: 'single', prompt: 'What is 643 − 278?', options: ['365', '375', '435', '465'], answer: '365', skillTag: 'Three-Digit Subtraction' },
        { id: 'u3m3a6', type: 'numeric', prompt: 'Solve: 700 − 354 = ?', answer: '346', skillTag: 'Subtracting Across Zeros' },
        { id: 'u3m3a7', type: 'numeric', prompt: 'A farmer harvested 615 pumpkins and sold 368 of them. How many pumpkins are left?', answer: '247', skillTag: 'Three-Digit Subtraction Word Problems' },
        { id: 'u3m3a8', type: 'multi', prompt: 'Check ALL expressions equal to 250:', options: ['500 − 250', '625 − 375', '410 − 160', '700 − 550'], answer: ['500 − 250', '625 − 375', '410 − 160'], skillTag: 'Equivalent Differences' }
      ],
      B: [
        { id: 'u3m3b1', type: 'single', visual: { type: 'numberline_jump', start: 185, jumps: [15, 200, 20] }, prompt: 'Look at the jumps from 185 to 420. What is 420 − 185?', options: ['225', '235', '245', '365'], answer: '235', skillTag: 'Adding Up on Open Number Line' },
        { id: 'u3m3b2', type: 'numeric', prompt: 'Solve: 500 − 237 = ?', answer: '263', skillTag: 'Subtracting Across Zeros' },
        { id: 'u3m3b3', type: 'single', prompt: 'A stadium had 635 fans. 278 fans left early. How many fans stayed?', options: ['357', '367', '443', '457'], answer: '357', skillTag: 'Three-Digit Subtraction Word Problems' },
        { id: 'u3m3b4', type: 'multi', prompt: 'Check ALL expressions equal to 305:', options: ['603 − 298', '605 − 300', '500 − 195', '600 − 305'], answer: ['603 − 298', '605 − 300', '500 − 195'], skillTag: 'Constant Difference' },
        { id: 'u3m3b5', type: 'single', prompt: 'What is 724 − 359?', options: ['365', '375', '435', '465'], answer: '365', skillTag: 'Three-Digit Subtraction' },
        { id: 'u3m3b6', type: 'numeric', prompt: 'Solve: 800 − 462 = ?', answer: '338', skillTag: 'Subtracting Across Zeros' },
        { id: 'u3m3b7', type: 'numeric', prompt: 'A book has 542 pages. Maya has read 276 pages. How many pages does she have left to read?', answer: '266', skillTag: 'Three-Digit Subtraction Word Problems' },
        { id: 'u3m3b8', type: 'multi', prompt: 'Check ALL expressions equal to 180:', options: ['400 − 220', '355 − 175', '502 − 322', '600 − 480'], answer: ['400 − 220', '355 − 175', '502 − 322'], skillTag: 'Equivalent Differences' }
      ]
    }
  },
  {
    id: 'u3m3_sub',
    unit: 3,
    moduleNum: 'Focus B',
    standard: 'CCSS 3.NBT.2',
    shortTitle: 'Subtraction Only Check-In',
    title: 'Unit 3 • Focus B: Multi-Digit Subtraction Only',
    iCan: 'I can accurately subtract two- and three-digit numbers using number lines, Constant Difference, and place value.',
    homeTip:
      'Check any subtraction answer by adding the difference back to the smaller number—it should equal the starting total!',
    intervention: {
      manipulative: 'Open Number Line Strips + Addition-Check Verification Cards',
      reteachFocus:
        'Coach students to choose between Adding Up on a Number Line (when numbers are close) or Constant Difference (when subtracting from 100s or 9s).',
      misconception:
        'Subtracting smaller digit from larger digit in the tens or ones column instead of regrouping or finding the distance.',
      guidedPractice:
        'Require students to verify every subtraction answer with the inverse addition equation.',
      enrichment:
        'Challenge students to find two 3-digit numbers with a difference of 248 where both numbers require regrouping.'
    },
    forms: {
      A: [
        { id: 'u3sub_a1', type: 'numeric', prompt: 'Solve: 432 − 178 = ?', answer: '254', skillTag: '3-Digit Subtraction (Regrouping)' },
        { id: 'u3sub_a2', type: 'single', prompt: 'What is 600 − 243?', options: ['357', '367', '443', '457'], answer: '357', skillTag: 'Subtracting Across Zeros' },
        { id: 'u3sub_a3', type: 'numeric', visual: { type: 'numberline_jump', start: 288, jumps: [12, 200, 15] }, prompt: 'Add the jumps from 288 to 515 to find 515 − 288:', answer: '227', skillTag: 'Adding Up on Open Number Line' },
        { id: 'u3sub_a4', type: 'numeric', prompt: 'There were 710 tickets printed for the school play. 465 tickets were sold. How many tickets are left?', answer: '245', skillTag: 'Subtraction Story Problems' },
        { id: 'u3sub_a5', type: 'single', prompt: 'Use Constant Difference to solve 604 − 299:', options: ['305', '303', '315', '395'], answer: '305', skillTag: 'Constant Difference' },
        { id: 'u3sub_a6', type: 'numeric', prompt: 'Solve: 825 − 469 = ?', answer: '356', skillTag: '3-Digit Subtraction' },
        { id: 'u3sub_a7', type: 'multi', prompt: 'Check ALL expressions equal to 275:', options: ['500 − 225', '602 − 327', '450 − 175', '700 − 475'], answer: ['500 − 225', '602 − 327', '450 − 175'], skillTag: 'Equivalent Differences' },
        { id: 'u3sub_a8', type: 'numeric', prompt: 'A delivery truck started with 900 boxes and delivered 538 boxes. How many boxes are still on the truck?', answer: '362', skillTag: 'Subtraction Story Problems' }
      ],
      B: [
        { id: 'u3sub_b1', type: 'numeric', prompt: 'Solve: 541 − 267 = ?', answer: '274', skillTag: '3-Digit Subtraction (Regrouping)' },
        { id: 'u3sub_b2', type: 'single', prompt: 'What is 700 − 328?', options: ['372', '382', '428', '472'], answer: '372', skillTag: 'Subtracting Across Zeros' },
        { id: 'u3sub_b3', type: 'numeric', visual: { type: 'numberline_jump', start: 375, jumps: [25, 200, 40] }, prompt: 'Add the jumps from 375 to 640 to find 640 − 375:', answer: '265', skillTag: 'Adding Up on Open Number Line' },
        { id: 'u3sub_b4', type: 'numeric', prompt: 'A library had 830 books checked out last month and 576 this month. How many more books were checked out last month?', answer: '254', skillTag: 'Comparison Subtraction Word Problems' },
        { id: 'u3sub_b5', type: 'single', prompt: 'Use Constant Difference to solve 703 − 398:', options: ['305', '301', '315', '405'], answer: '305', skillTag: 'Constant Difference' },
        { id: 'u3sub_b6', type: 'numeric', prompt: 'Solve: 914 − 548 = ?', answer: '366', skillTag: '3-Digit Subtraction' },
        { id: 'u3sub_b7', type: 'multi', prompt: 'Check ALL expressions equal to 325:', options: ['600 − 275', '701 − 376', '550 − 225', '800 − 525'], answer: ['600 − 275', '701 − 376', '550 − 225'], skillTag: 'Equivalent Differences' },
        { id: 'u3sub_b8', type: 'numeric', prompt: 'Sofia saved $600 and spent $246 on a bicycle. How much money does she have left?', answer: '354', skillTag: 'Subtraction Story Problems' }
      ]
    }
  },

  // -------------------- UNIT 4 --------------------
  {
    id: 'u4m1',
    unit: 4,
    moduleNum: 'Mod 1',
    standard: 'CCSS 3.MD.1',
    shortTitle: 'Telling Time & Elapsed Time',
    title: 'Unit 4 • Mod 1: Telling Time to the Minute & Elapsed Time',
    iCan: 'I can tell time to the nearest minute and solve elapsed time problems on an open number line.',
    homeTip:
      'Ask your child to read an analog clock to the exact minute and figure out how many minutes until dinner or bedtime.',
    intervention: {
      manipulative: 'Geared Student Judy Clocks & Open Timeline Strips',
      reteachFocus:
        'Distinguish the short hour hand from the long minute hand; count by 5s to the nearest number, then by 1s for individual minute ticks.',
      misconception:
        'Reading the next hour when the minute hand is past :30 (e.g., reading 2:45 as 3:45) or treating an hour as 100 minutes.',
      guidedPractice:
        'Use a timeline with mountains (hours), hills (5 or 10 mins), and rocks (1 min) to bridge across the next hour.',
      enrichment:
        'Solve backwards elapsed time problems (e.g., "The movie ended at 4:15 and lasted 1 hour 35 minutes. When did it start?").'
    },
    forms: {
      A: [
        { id: 'u4m1a1', type: 'single', visual: { type: 'clock', hour: 2, minute: 37 }, prompt: 'Look closely at the analog clock. What exact time does it show?', options: ['2:37', '3:37', '7:12', '2:35'], answer: '2:37', skillTag: 'Reading Analog Clocks to the Minute' },
        { id: 'u4m1a2', type: 'numeric', prompt: 'Soccer practice starts at 4:15 PM and lasts 45 minutes. At what time does practice end? (Type 500 for 5:00)', answer: '500', skillTag: 'Elapsed Time to the Next Hour' },
        { id: 'u4m1a3', type: 'single', prompt: 'Reading time starts at 10:20 AM and ends at 10:55 AM. How many minutes did the class read?', options: ['25 minutes', '35 minutes', '45 minutes', '75 minutes'], answer: '35 minutes', skillTag: 'Finding Elapsed Minutes' },
        { id: 'u4m1a4', type: 'multi', prompt: 'Check ALL times that equal 1 hour and 15 minutes:', options: ['75 minutes', '60 minutes + 15 minutes', '115 minutes', '45 minutes + 30 minutes'], answer: ['75 minutes', '60 minutes + 15 minutes', '45 minutes + 30 minutes'], skillTag: 'Converting Hours & Minutes' },
        { id: 'u4m1a5', type: 'single', visual: { type: 'clock', hour: 8, minute: 14 }, prompt: 'What time is shown on this clock?', options: ['8:14', '8:03', '3:40', '8:16'], answer: '8:14', skillTag: 'Reading Analog Clocks to the Minute' },
        { id: 'u4m1a6', type: 'numeric', prompt: 'A cake goes in the oven at 3:10 PM and bakes for 38 minutes. How many minutes past 3:00 is it done?', answer: '48', skillTag: 'Adding Elapsed Minutes' },
        { id: 'u4m1a7', type: 'numeric', prompt: 'Music class started at 1:40 PM and ended at 2:15 PM. How many minutes long was music class?', answer: '35', skillTag: 'Bridging Across the Hour' },
        { id: 'u4m1a8', type: 'multi', prompt: 'Check ALL true statements about time:', options: ['1 hour = 60 minutes', 'Half an hour = 30 minutes', 'A quarter hour = 15 minutes', '1 hour = 100 minutes'], answer: ['1 hour = 60 minutes', 'Half an hour = 30 minutes', 'A quarter hour = 15 minutes'], skillTag: 'Time Equivalencies' }
      ],
      B: [
        { id: 'u4m1b1', type: 'single', visual: { type: 'clock', hour: 4, minute: 48 }, prompt: 'Look at the hour and minute hands. What time is shown on the clock?', options: ['4:48', '5:48', '9:24', '4:45'], answer: '4:48', skillTag: 'Reading Analog Clocks to the Minute' },
        { id: 'u4m1b2', type: 'numeric', prompt: 'Recess starts at 11:35 AM and lasts 20 minutes. How many minutes past 11:00 does recess end?', answer: '55', skillTag: 'Adding Elapsed Minutes' },
        { id: 'u4m1b3', type: 'single', prompt: 'A bus leaves school at 3:25 PM and arrives at Leo’s stop at 3:52 PM. How long was the bus ride?', options: ['23 minutes', '27 minutes', '33 minutes', '37 minutes'], answer: '27 minutes', skillTag: 'Finding Elapsed Minutes' },
        { id: 'u4m1b4', type: 'multi', prompt: 'Check ALL ways to describe 6:45:', options: ['45 minutes after 6', '15 minutes before 7', 'Quarter to 7', 'Quarter past 6'], answer: ['45 minutes after 6', '15 minutes before 7', 'Quarter to 7'], skillTag: 'Quarter-Hour Time Language' },
        { id: 'u4m1b5', type: 'single', visual: { type: 'clock', hour: 11, minute: 22 }, prompt: 'What time does this clock show?', options: ['11:22', '4:55', '11:04', '11:20'], answer: '11:22', skillTag: 'Reading Analog Clocks to the Minute' },
        { id: 'u4m1b6', type: 'numeric', prompt: 'Art class began at 9:45 AM and finished at 10:25 AM. How many minutes did art class last?', answer: '40', skillTag: 'Bridging Across the Hour' },
        { id: 'u4m1b7', type: 'numeric', prompt: 'How many minutes are in 1 hour and 30 minutes?', answer: '90', skillTag: 'Converting Hours & Minutes' },
        { id: 'u4m1b8', type: 'multi', prompt: 'Check ALL times that are 25 minutes after 1:20:', options: ['1:45', 'Quarter to 2', '45 minutes past 1', '2:05'], answer: ['1:45', 'Quarter to 2', '45 minutes past 1'], skillTag: 'Elapsed Time Equivalence' }
      ]
    }
  },
  {
    id: 'u4m2',
    unit: 4,
    moduleNum: 'Mod 2',
    standard: 'CCSS 3.MD.2',
    shortTitle: 'Mass & Liquid Volume',
    title: 'Unit 4 • Mod 2: Mass (g, kg) & Liquid Volume (mL, L)',
    iCan: 'I can measure and estimate mass in grams and kilograms and liquid volume in milliliters and liters.',
    homeTip:
      'Look at kitchen food labels and water bottles together to spot grams (g), kilograms (kg), milliliters (mL), and liters (L).',
    intervention: {
      manipulative: 'Pan Balance Scale, Gram/Kilogram Weights & Graduated Beakers',
      reteachFocus:
        'Anchor real-world benchmarks: 1 paperclip ≈ 1 gram, 1 hardcover textbook ≈ 1 kilogram, 1 eyedropper ≈ 1 mL, 1 large water bottle ≈ 1 liter.',
      misconception:
        'Confusing mass units (grams/kilograms) with liquid volume units (milliliters/liters).',
      guidedPractice:
        'Read beaker scales carefully by identifying whether each tick mark represents 10 mL, 25 mL, or 50 mL.',
      enrichment:
        'Solve multi-step mass and volume word problems involving equal containers (e.g., 6 bottles of 250 mL).'
    },
    forms: {
      A: [
        { id: 'u4m2a1', type: 'single', visual: { type: 'beaker', level: 350, maxMl: 500 }, prompt: 'Look at the graduated beaker. How many milliliters (mL) of water are inside?', options: ['300 mL', '350 mL', '400 mL', '250 mL'], answer: '350 mL', skillTag: 'Reading Graduated Beakers' },
        { id: 'u4m2a2', type: 'single', prompt: 'Which unit is best for measuring the mass of a large golden retriever dog?', options: ['Grams (g)', 'Kilograms (kg)', 'Milliliters (mL)', 'Liters (L)'], answer: 'Kilograms (kg)', skillTag: 'Choosing Metric Mass Units' },
        { id: 'u4m2a3', type: 'numeric', prompt: 'A watermelon has a mass of 4 kilograms. A pineapple has a mass of 2 kilograms. What is their combined mass in kilograms?', answer: '6', skillTag: 'Mass Word Problems' },
        { id: 'u4m2a4', type: 'multi', prompt: 'Check ALL items that have a mass of about 1 gram:', options: ['A metal paperclip', 'A single raisin', 'A school desk', 'A bowling ball'], answer: ['A metal paperclip', 'A single raisin'], skillTag: 'Gram Benchmarks' },
        { id: 'u4m2a5', type: 'single', prompt: 'A juice pitcher holds 2 liters. How many milliliters (mL) is 2 liters? (1 L = 1,000 mL)', options: ['20 mL', '200 mL', '2,000 mL', '1,002 mL'], answer: '2,000 mL', skillTag: 'Liters & Milliliters' },
        { id: 'u4m2a6', type: 'numeric', prompt: 'A fish tank holds 24 liters of water. If you pour out 9 liters, how many liters are left?', answer: '15', skillTag: 'Liquid Volume Word Problems' },
        { id: 'u4m2a7', type: 'numeric', prompt: 'One bag of apples has a mass of 3 kilograms. What is the total mass of 5 identical bags of apples in kilograms?', answer: '15', skillTag: 'Multiplying Mass' },
        { id: 'u4m2a8', type: 'multi', prompt: 'Check ALL items measured in Liters (L) or Milliliters (mL):', options: ['Milk in a jug', 'Medicine in a spoon', 'Water in a bathtub', 'Mass of an apple'], answer: ['Milk in a jug', 'Medicine in a spoon', 'Water in a bathtub'], skillTag: 'Liquid Volume vs. Mass' }
      ],
      B: [
        { id: 'u4m2b1', type: 'single', visual: { type: 'beaker', level: 250, maxMl: 500 }, prompt: 'Read the scale on the beaker. How much liquid is in the beaker?', options: ['200 mL', '250 mL', '300 mL', '150 mL'], answer: '250 mL', skillTag: 'Reading Graduated Beakers' },
        { id: 'u4m2b2', type: 'single', prompt: 'Which measurement is closest to the liquid volume of a large kitchen sink full of water?', options: ['20 milliliters', '20 liters', '20 grams', '20 kilograms'], answer: '20 liters', skillTag: 'Choosing Liquid Volume Units' },
        { id: 'u4m2b3', type: 'numeric', prompt: 'A baker uses 450 grams of flour for bread and 275 grams of flour for muffins. How many grams of flour did she use in all?', answer: '725', skillTag: 'Mass Word Problems' },
        { id: 'u4m2b4', type: 'multi', prompt: 'Check ALL items that have a mass of about 1 kilogram:', options: ['A thick hardcover dictionary', 'A carton of milk', 'A feather', 'A car'], answer: ['A thick hardcover dictionary', 'A carton of milk'], skillTag: 'Kilogram Benchmarks' },
        { id: 'u4m2b5', type: 'single', prompt: 'A bottle holds 500 mL of water. How many bottles are needed to make 1 liter (1,000 mL)?', options: ['1 bottle', '2 bottles', '5 bottles', '10 bottles'], answer: '2 bottles', skillTag: 'Liters & Milliliters' },
        { id: 'u4m2b6', type: 'numeric', prompt: 'A cooler holds 32 liters of lemonade. It is poured equally into 4 jugs. How many liters are in each jug?', answer: '8', skillTag: 'Dividing Liquid Volume' },
        { id: 'u4m2b7', type: 'numeric', prompt: 'A puppy weighed 4 kilograms in May and 11 kilograms in August. How many kilograms did the puppy gain?', answer: '7', skillTag: 'Mass Word Problems' },
        { id: 'u4m2b8', type: 'multi', prompt: 'Check ALL true statements about metric units:', options: ['Grams and kilograms measure mass', 'Milliliters and liters measure liquid volume', '1 kilogram is heavier than 1 gram', '1 milliliter is larger than 1 liter'], answer: ['Grams and kilograms measure mass', 'Milliliters and liters measure liquid volume', '1 kilogram is heavier than 1 gram'], skillTag: 'Metric Measurement Concepts' }
      ]
    }
  },
  {
    id: 'u4m3',
    unit: 4,
    moduleNum: 'Mod 3',
    standard: 'CCSS 3.MD.3',
    shortTitle: 'Scaled Picture & Bar Graphs',
    title: 'Unit 4 • Mod 3: Scaled Picture & Bar Graphs',
    iCan: 'I can read and create scaled picture graphs and bar graphs to solve one- and two-step comparison problems.',
    homeTip:
      'Whenever you see a chart or graph in a book or newspaper, check the key or scale first to see what each symbol or grid line stands for!',
    intervention: {
      manipulative: 'Scaled Graph Grid Mats & Half-Symbol Cutout Cards',
      reteachFocus:
        'Circle the graph key or y-axis scale interval (e.g., each symbol = 5 students) before counting any bars or icons.',
      misconception:
        'Counting each picture icon or grid square as 1 instead of multiplying by the scale.',
      guidedPractice:
        'Write the numeric total at the top of every bar before answering "how many more" or "how many fewer" questions.',
      enrichment:
        'Have students survey the class and display the same data set using a scale of 2 and a scale of 5.'
    },
    forms: {
      A: [
        { id: 'u4m3a1', type: 'single', visual: { type: 'bargraph', title: 'Favorite Fruits (Scale by 5)', bars: [{ label: 'Apples', val: 20 }, { label: 'Bananas', val: 15 }, { label: 'Grapes', val: 25 }], maxVal: 30, step: 5 }, prompt: 'Look at the scaled bar graph. How many more students chose Grapes than Bananas?', options: ['5', '10', '15', '40'], answer: '10', skillTag: 'Comparison Questions on Bar Graphs' },
        { id: 'u4m3a2', type: 'numeric', visual: { type: 'bargraph', title: 'Books Read (Scale by 4)', bars: [{ label: 'Room A', val: 16 }, { label: 'Room B', val: 24 }, { label: 'Room C', val: 12 }], maxVal: 28, step: 4 }, prompt: 'How many total books were read by Room A, Room B, and Room C combined?', answer: '52', skillTag: 'Combining Data Across Categories' },
        { id: 'u4m3a3', type: 'single', prompt: 'In a picture graph, each ⭐ stands for 4 votes. If Soccer has 6 stars, how many votes did Soccer get?', options: ['10', '20', '24', '28'], answer: '24', skillTag: 'Scaled Picture Graphs' },
        { id: 'u4m3a4', type: 'multi', prompt: 'In a picture graph where 1 🍎 = 10 apples, check ALL true statements:', options: ['3 🍎 = 30 apples', 'Half an 🍎 = 5 apples', '5 🍎 = 50 apples', '2 🍎 = 12 apples'], answer: ['3 🍎 = 30 apples', 'Half an 🍎 = 5 apples', '5 🍎 = 50 apples'], skillTag: 'Half-Symbols in Picture Graphs' },
        { id: 'u4m3a5', type: 'single', prompt: 'A bar graph counts by 2s. If the Dog bar stops halfway between 12 and 14, how many votes did Dog get?', options: ['12', '13', '14', '15'], answer: '13', skillTag: 'Half-Intervals on Bar Graphs' },
        { id: 'u4m3a6', type: 'numeric', prompt: 'Red got 18 votes, Blue got 24 votes, and Green got 12 votes. How many fewer votes did Green get than Blue?', answer: '12', skillTag: 'How Many Fewer Problems' },
        { id: 'u4m3a7', type: 'numeric', prompt: 'Each 🚲 symbol equals 5 bikes. If Monday shows 4 bikes and Tuesday shows 7 bikes, how many bikes were rented in all?', answer: '55', skillTag: 'Two-Step Picture Graph Problems' },
        { id: 'u4m3a8', type: 'multi', prompt: 'Check ALL good scale choices for graphing numbers like 10, 25, 30, and 15:', options: ['Scale of 5', 'Scale of 1', 'Scale of 10', 'Scale of 100'], answer: ['Scale of 5', 'Scale of 10'], skillTag: 'Selecting Appropriate Graph Scales' }
      ],
      B: [
        { id: 'u4m3b1', type: 'single', visual: { type: 'bargraph', title: 'Pets at Home (Scale by 4)', bars: [{ label: 'Dogs', val: 24 }, { label: 'Cats', val: 16 }, { label: 'Fish', val: 8 }], maxVal: 28, step: 4 }, prompt: 'Look at the bar graph. How many more Dogs are there than Fish?', options: ['8', '12', '16', '32'], answer: '16', skillTag: 'Comparison Questions on Bar Graphs' },
        { id: 'u4m3b2', type: 'numeric', visual: { type: 'bargraph', title: 'Points Scored (Scale by 5)', bars: [{ label: 'Team 1', val: 15 }, { label: 'Team 2', val: 25 }, { label: 'Team 3', val: 20 }], maxVal: 30, step: 5 }, prompt: 'What is the total number of points scored by all three teams?', answer: '60', skillTag: 'Combining Data Across Categories' },
        { id: 'u4m3b3', type: 'single', prompt: 'Each 📚 symbol equals 5 books. Maya has 4 full symbols and 1 half symbol. How many books did Maya read?', options: ['20', '22', '25', '45'], answer: '22', skillTag: 'Scaled Picture Graphs' },
        { id: 'u4m3b4', type: 'multi', prompt: 'Check ALL true statements when 1 ⚽ = 6 goals:', options: ['4 ⚽ = 24 goals', 'Half of ⚽ = 3 goals', '5 ⚽ = 30 goals', '3 ⚽ = 9 goals'], answer: ['4 ⚽ = 24 goals', 'Half of ⚽ = 3 goals', '5 ⚽ = 30 goals'], skillTag: 'Half-Symbols in Picture Graphs' },
        { id: 'u4m3b5', type: 'single', prompt: 'A bar graph has gridlines every 10 units. A bar reaches halfway between 30 and 40. What value does it show?', options: ['30', '35', '40', '45'], answer: '35', skillTag: 'Half-Intervals on Bar Graphs' },
        { id: 'u4m3b6', type: 'numeric', prompt: 'Winter got 14 votes and Summer got 29 votes. How many more votes did Summer get than Winter?', answer: '15', skillTag: 'How Many More Problems' },
        { id: 'u4m3b7', type: 'numeric', prompt: 'Each 🌟 stands for 3 stars. Noah earned 5 stars and Ava earned 8 stars. How many stars did they earn together?', answer: '39', skillTag: 'Two-Step Picture Graph Problems' },
        { id: 'u4m3b8', type: 'multi', prompt: 'Check ALL questions you can answer from a favorite sport bar graph:', options: ['Which sport got the most votes', 'How many more votes Soccer got than Baseball', 'Total students who voted', 'What time recess starts'], answer: ['Which sport got the most votes', 'How many more votes Soccer got than Baseball', 'Total students who voted'], skillTag: 'Interpreting Graph Data' }
      ]
    }
  },
  {
    id: 'u4m4',
    unit: 4,
    moduleNum: 'Mod 4',
    standard: 'CCSS 3.MD.4',
    shortTitle: 'Measurement & Line Plots',
    title: 'Unit 4 • Mod 4: Measuring to Quarter-Inches & Line Plots',
    iCan: 'I can measure lengths to the nearest half-inch and quarter-inch and display data on a line plot.',
    homeTip:
      'Use a ruler to measure pencils, spoons, or leaves to the nearest quarter-inch (1/4, 1/2, 3/4).',
    intervention: {
      manipulative: 'Magnified Inch Rulers (Color-Coded 1/4, 1/2, 3/4 Ticks) & Line Plot Strips',
      reteachFocus:
        'Align the object strictly with the 0 mark (not the edge of the ruler), count whole inches first, then count quarter-inch hops past the whole inch.',
      misconception:
        'Starting measurement at the 1-inch mark or confusing the number of X’s on a line plot with the measurement value.',
      guidedPractice:
        'Label 1/4, 2/4 (1/2), and 3/4 on a blown-up paper inch strip before measuring real objects.',
      enrichment:
        'Have students measure 8 classroom items to the nearest 1/4 inch and build a titled line plot with a key.'
    },
    forms: {
      A: [
        { id: 'u4m4a1', type: 'single', visual: { type: 'ruler', lengthInches: 3.5 }, prompt: 'Look at the bar lined up at 0 on the inch ruler. How long is the bar?', options: ['3 inches', '3 1/4 inches', '3 1/2 inches', '4 inches'], answer: '3 1/2 inches', skillTag: 'Measuring to Nearest Half-Inch' },
        { id: 'u4m4a2', type: 'single', visual: { type: 'ruler', lengthInches: 2.75 }, prompt: 'Measure the green bar on the inch ruler to the nearest quarter-inch:', options: ['2 1/4 inches', '2 1/2 inches', '2 3/4 inches', '3 inches'], answer: '2 3/4 inches', skillTag: 'Measuring to Nearest Quarter-Inch' },
        { id: 'u4m4a3', type: 'numeric', visual: { type: 'lineplot', title: 'Leaf Lengths (in inches)', ticks: ['2', '2 1/4', '2 1/2', '2 3/4', '3'], counts: [1, 3, 4, 2, 1] }, prompt: 'Look at the line plot. How many leaves were measured in all? (Count all the X marks!)', answer: '11', skillTag: 'Counting Total Data Points on Line Plots' },
        { id: 'u4m4a4', type: 'single', visual: { type: 'lineplot', title: 'Leaf Lengths (in inches)', ticks: ['2', '2 1/4', '2 1/2', '2 3/4', '3'], counts: [1, 3, 4, 2, 1] }, prompt: 'Which leaf length was the most common on the line plot?', options: ['2 inches', '2 1/4 inches', '2 1/2 inches', '3 inches'], answer: '2 1/2 inches', skillTag: 'Finding Mode on a Line Plot' },
        { id: 'u4m4a5', type: 'multi', prompt: 'Check ALL measurements that equal 2 1/2 inches:', options: ['2 2/4 inches', '2 inches + 2 quarter-inches', '2 1/4 inches', 'Halfway between 2 and 3 inches'], answer: ['2 2/4 inches', '2 inches + 2 quarter-inches', 'Halfway between 2 and 3 inches'], skillTag: 'Half & Quarter Inch Equivalence' },
        { id: 'u4m4a6', type: 'numeric', prompt: 'On a line plot, there are 5 X’s above 4 1/4 inches and 2 X’s above 4 3/4 inches. How many more items measured 4 1/4 inches?', answer: '3', skillTag: 'Comparing Frequencies on Line Plots' },
        { id: 'u4m4a7', type: 'numeric', prompt: 'How many quarter-inches are in 1 whole inch?', answer: '4', skillTag: 'Quarter-Inch Structure' },
        { id: 'u4m4a8', type: 'multi', prompt: 'Check ALL true rules for measuring with a ruler:', options: ['Line up the object with the 0 mark', 'Count whole inches first, then quarter-inches', '1/2 inch is the same as 2/4 inch', 'Always start at the 1-inch mark'], answer: ['Line up the object with the 0 mark', 'Count whole inches first, then quarter-inches', '1/2 inch is the same as 2/4 inch'], skillTag: 'Ruler Measurement Precision' }
      ],
      B: [
        { id: 'u4m4b1', type: 'single', visual: { type: 'ruler', lengthInches: 4.25 }, prompt: 'Look at the inch ruler. What is the exact length of the bar?', options: ['4 inches', '4 1/4 inches', '4 1/2 inches', '4 3/4 inches'], answer: '4 1/4 inches', skillTag: 'Measuring to Nearest Quarter-Inch' },
        { id: 'u4m4b2', type: 'single', visual: { type: 'ruler', lengthInches: 1.5 }, prompt: 'Measure the bar on the inch ruler:', options: ['1 inch', '1 1/4 inches', '1 1/2 inches', '2 inches'], answer: '1 1/2 inches', skillTag: 'Measuring to Nearest Half-Inch' },
        { id: 'u4m4b3', type: 'numeric', visual: { type: 'lineplot', title: 'Pencil Lengths (in inches)', ticks: ['3', '3 1/4', '3 1/2', '3 3/4', '4'], counts: [2, 1, 3, 4, 2] }, prompt: 'Count all the X marks on the line plot. How many pencils were measured?', answer: '12', skillTag: 'Counting Total Data Points on Line Plots' },
        { id: 'u4m4b4', type: 'single', visual: { type: 'lineplot', title: 'Pencil Lengths (in inches)', ticks: ['3', '3 1/4', '3 1/2', '3 3/4', '4'], counts: [2, 1, 3, 4, 2] }, prompt: 'How many pencils measured 3 1/2 inches OR longer?', options: ['3', '7', '9', '12'], answer: '9', skillTag: 'Interpreting Thresholds on Line Plots' },
        { id: 'u4m4b5', type: 'multi', prompt: 'Check ALL measurements between 3 inches and 4 inches:', options: ['3 1/4 inches', '3 1/2 inches', '3 3/4 inches', '4 1/4 inches'], answer: ['3 1/4 inches', '3 1/2 inches', '3 3/4 inches'], skillTag: 'Ordering Quarter-Inch Measurements' },
        { id: 'u4m4b6', type: 'numeric', prompt: 'How many quarter-inches are in 2 whole inches?', answer: '8', skillTag: 'Quarter-Inch Structure' },
        { id: 'u4m4b7', type: 'numeric', prompt: 'A ribbon is 3 3/4 inches long and another is 2 1/4 inches long. What is their combined length in inches?', answer: '6', skillTag: 'Adding Quarter-Inch Lengths' },
        { id: 'u4m4b8', type: 'multi', prompt: 'Check ALL true statements about a line plot:', options: ['Each X stands for 1 item measured', 'Numbers along the bottom go in order like a number line', 'The tallest stack of X’s shows the most common length', 'You can skip numbers on the scale'], answer: ['Each X stands for 1 item measured', 'Numbers along the bottom go in order like a number line', 'The tallest stack of X’s shows the most common length'], skillTag: 'Line Plot Structure' }
      ]
    }
  },

  // -------------------- UNIT 5 --------------------
  {
    id: 'u5m1',
    unit: 5,
    moduleNum: 'Mod 1',
    standard: 'CCSS 3.OA.2 • 3.OA.3',
    shortTitle: 'Sharing & Grouping Division',
    title: 'Unit 5 • Mod 1: Sharing & Grouping Division',
    iCan: 'I can solve sharing and grouping division problems and connect them to multiplication.',
    homeTip:
      'Have your child deal out snacks or playing cards equally among family members and state the division equation.',
    intervention: {
      manipulative: '24 Counters & Partitioning Cups / Loops',
      reteachFocus:
        'Act out both division types physically: Sharing ("deal 24 into 4 cups one by one") vs. Grouping ("make bags of 6 until 24 are gone").',
      misconception:
        'Reversing dividend and divisor (e.g., writing 6 ÷ 24 = 4 instead of 24 ÷ 6 = 4).',
      guidedPractice:
        'Use Think-Multiplication frames: "24 ÷ 4 = ___ because 4 × ___ = 24."',
      enrichment:
        'Have students write one sharing story problem and one grouping story problem for 36 ÷ 6 = 6.'
    },
    forms: {
      A: [
        { id: 'u5m1a1', type: 'single', visual: { type: 'groups', groups: 4, perGroup: 5, emoji: '🍓' }, prompt: '20 strawberries are shared equally onto 4 plates. Which division equation shows how many strawberries are on each plate?', options: ['20 ÷ 4 = 5', '20 − 4 = 16', '4 ÷ 20 = 5', '20 × 4 = 80'], answer: '20 ÷ 4 = 5', skillTag: 'Equal Sharing Division' },
        { id: 'u5m1a2', type: 'numeric', prompt: 'Maya has 24 crayons. She puts 6 crayons into each box. How many boxes does she fill?', answer: '4', skillTag: 'Equal Grouping Division' },
        { id: 'u5m1a3', type: 'single', prompt: 'Which multiplication equation helps you solve 35 ÷ 5 = ?', options: ['5 × 7 = 35', '5 × 6 = 30', '35 × 5 = 175', '5 + 7 = 12'], answer: '5 × 7 = 35', skillTag: 'Think-Multiplication to Divide' },
        { id: 'u5m1a4', type: 'multi', prompt: 'Check ALL true division equations:', options: ['18 ÷ 3 = 6', '28 ÷ 4 = 7', '30 ÷ 5 = 6', '24 ÷ 8 = 4'], answer: ['18 ÷ 3 = 6', '28 ÷ 4 = 7', '30 ÷ 5 = 6'], skillTag: 'Division Fact Fluency' },
        { id: 'u5m1a5', type: 'single', prompt: '32 students line up in 4 equal teams. How many students are on each team?', options: ['6', '7', '8', '9'], answer: '8', skillTag: 'Division Story Problems' },
        { id: 'u5m1a6', type: 'numeric', prompt: 'Solve: 42 ÷ 6 = ?', answer: '7', skillTag: 'Division Facts' },
        { id: 'u5m1a7', type: 'numeric', prompt: 'A baker puts 27 muffins into boxes of 3. How many boxes does the baker need?', answer: '9', skillTag: 'Equal Grouping Division' },
        { id: 'u5m1a8', type: 'multi', prompt: 'Check ALL equations where the missing number is 6:', options: ['24 ÷ ___ = 4', '___ × 5 = 30', '36 ÷ ___ = 6', '18 ÷ ___ = 2'], answer: ['24 ÷ ___ = 4', '___ × 5 = 30', '36 ÷ ___ = 6'], skillTag: 'Unknown Factor & Divisor' }
      ],
      B: [
        { id: 'u5m1b1', type: 'single', visual: { type: 'groups', groups: 3, perGroup: 6, emoji: '🍊' }, prompt: '18 oranges are placed equally into 3 bags. Which equation shows how many oranges are in each bag?', options: ['18 ÷ 3 = 6', '18 + 3 = 21', '3 ÷ 18 = 6', '18 − 3 = 15'], answer: '18 ÷ 3 = 6', skillTag: 'Equal Sharing Division' },
        { id: 'u5m1b2', type: 'numeric', prompt: 'There are 36 books to stack equally onto 4 shelves. How many books go on each shelf?', answer: '9', skillTag: 'Division Story Problems' },
        { id: 'u5m1b3', type: 'single', prompt: 'Which multiplication fact helps you solve 48 ÷ 8 = ?', options: ['8 × 6 = 48', '8 × 7 = 56', '8 × 5 = 40', '6 + 8 = 14'], answer: '8 × 6 = 48', skillTag: 'Think-Multiplication to Divide' },
        { id: 'u5m1b4', type: 'multi', prompt: 'Check ALL true equations:', options: ['21 ÷ 3 = 7', '32 ÷ 8 = 4', '45 ÷ 9 = 5', '27 ÷ 9 = 4'], answer: ['21 ÷ 3 = 7', '32 ÷ 8 = 4', '45 ÷ 9 = 5'], skillTag: 'Division Fact Fluency' },
        { id: 'u5m1b5', type: 'single', prompt: '40 apples are packed 5 to a bag. How many bags are filled?', options: ['6', '7', '8', '9'], answer: '8', skillTag: 'Equal Grouping Division' },
        { id: 'u5m1b6', type: 'numeric', prompt: 'Solve: 54 ÷ 6 = ?', answer: '9', skillTag: 'Division Facts' },
        { id: 'u5m1b7', type: 'numeric', prompt: '28 chairs are placed in 7 equal rows. How many chairs are in each row?', answer: '4', skillTag: 'Array Division' },
        { id: 'u5m1b8', type: 'multi', prompt: 'Check ALL equations where the missing number is 7:', options: ['28 ÷ ___ = 4', '___ × 6 = 42', '35 ÷ ___ = 5', '21 ÷ ___ = 7'], answer: ['28 ÷ ___ = 4', '___ × 6 = 42', '35 ÷ ___ = 5'], skillTag: 'Unknown Factor & Divisor' }
      ]
    }
  },
  {
    id: 'u5m2',
    unit: 5,
    moduleNum: 'Mod 2',
    standard: 'CCSS 3.OA.4 • 3.OA.6',
    shortTitle: 'Fact Families & Unknowns',
    title: 'Unit 5 • Mod 2: Multiplication & Division Fact Families',
    iCan: 'I can find unknown numbers in multiplication and division equations using fact families.',
    homeTip:
      'Pick 3 numbers like 4, 7, and 28 and challenge your child to say all 2 multiplication and 2 division equations.',
    intervention: {
      manipulative: 'Fact Family Triangle Cards & Array Rectangles',
      reteachFocus:
        'Place the largest number (total/product) at the top peak of the triangle and the two factors in the bottom corners to generate all 4 equations.',
      misconception:
        'Using the product as one of the factors in a division equation (e.g., 6 ÷ 42 = 7).',
      guidedPractice:
        'Cover one corner of a fact-family triangle and ask students to write both a multiplication and a division equation to find the covered number.',
      enrichment:
        'Ask students why square numbers like 36 (6 × 6) only have two equations in their fact family instead of four.'
    },
    forms: {
      A: [
        { id: 'u5m2a1', type: 'multi', prompt: 'Check ALL four equations in the fact family for 4, 8, and 32:', options: ['4 × 8 = 32', '8 × 4 = 32', '32 ÷ 4 = 8', '32 ÷ 8 = 4'], answer: ['4 × 8 = 32', '8 × 4 = 32', '32 ÷ 4 = 8', '32 ÷ 8 = 4'], skillTag: 'Complete Fact Families' },
        { id: 'u5m2a2', type: 'numeric', prompt: 'Find the missing number: 7 × ___ = 42', answer: '6', skillTag: 'Unknown Factor' },
        { id: 'u5m2a3', type: 'numeric', prompt: 'Find the missing number: ___ ÷ 5 = 9', answer: '45', skillTag: 'Unknown Dividend' },
        { id: 'u5m2a4', type: 'single', prompt: 'If 6 × 9 = 54, which equation is NOT in the same fact family?', options: ['54 ÷ 6 = 9', '54 ÷ 9 = 6', '9 × 6 = 54', '54 − 6 = 48'], answer: '54 − 6 = 48', skillTag: 'Identifying Fact Family Members' },
        { id: 'u5m2a5', type: 'numeric', prompt: 'Find the missing divisor: 36 ÷ ___ = 4', answer: '9', skillTag: 'Unknown Divisor' },
        { id: 'u5m2a6', type: 'single', prompt: 'Which equation finds the missing number in ___ × 8 = 56?', options: ['56 ÷ 8 = 7', '56 + 8 = 64', '56 − 8 = 48', '8 ÷ 56 = 7'], answer: '56 ÷ 8 = 7', skillTag: 'Related Division Equation' },
        { id: 'u5m2a7', type: 'numeric', prompt: 'Solve: 63 ÷ 7 = ?', answer: '9', skillTag: 'Division Fluency' },
        { id: 'u5m2a8', type: 'multi', prompt: 'Check ALL true equations:', options: ['0 ÷ 7 = 0', '8 ÷ 1 = 8', '9 ÷ 9 = 1', '5 ÷ 0 = 5'], answer: ['0 ÷ 7 = 0', '8 ÷ 1 = 8', '9 ÷ 9 = 1'], skillTag: 'Properties of 0 and 1 in Division' }
      ],
      B: [
        { id: 'u5m2b1', type: 'multi', prompt: 'Check ALL four equations in the fact family for 6, 7, and 42:', options: ['6 × 7 = 42', '7 × 6 = 42', '42 ÷ 6 = 7', '42 ÷ 7 = 6'], answer: ['6 × 7 = 42', '7 × 6 = 42', '42 ÷ 6 = 7', '42 ÷ 7 = 6'], skillTag: 'Complete Fact Families' },
        { id: 'u5m2b2', type: 'numeric', prompt: 'Find the missing number: ___ × 9 = 54', answer: '6', skillTag: 'Unknown Factor' },
        { id: 'u5m2b3', type: 'numeric', prompt: 'Find the missing number: ___ ÷ 4 = 8', answer: '32', skillTag: 'Unknown Dividend' },
        { id: 'u5m2b4', type: 'single', prompt: 'If 8 × 7 = 56, which equation is NOT in the same fact family?', options: ['56 ÷ 8 = 7', '56 ÷ 7 = 8', '7 × 8 = 56', '56 + 7 = 63'], answer: '56 + 7 = 63', skillTag: 'Identifying Fact Family Members' },
        { id: 'u5m2b5', type: 'numeric', prompt: 'Find the missing divisor: 48 ÷ ___ = 6', answer: '8', skillTag: 'Unknown Divisor' },
        { id: 'u5m2b6', type: 'single', prompt: 'Which equation solves 9 × ___ = 72?', options: ['72 ÷ 9 = 8', '72 − 9 = 63', '72 + 9 = 81', '9 ÷ 72 = 8'], answer: '72 ÷ 9 = 8', skillTag: 'Related Division Equation' },
        { id: 'u5m2b7', type: 'numeric', prompt: 'Solve: 64 ÷ 8 = ?', answer: '8', skillTag: 'Division Fluency' },
        { id: 'u5m2b8', type: 'multi', prompt: 'Check ALL true equations:', options: ['0 ÷ 5 = 0', '6 ÷ 1 = 6', '7 ÷ 7 = 1', '1 ÷ 6 = 6'], answer: ['0 ÷ 5 = 0', '6 ÷ 1 = 6', '7 ÷ 7 = 1'], skillTag: 'Properties of 0 and 1 in Division' }
      ]
    }
  },
  {
    id: 'u5m3',
    unit: 5,
    moduleNum: 'Mod 3',
    standard: 'CCSS 3.MD.5 • 3.MD.6 • 3.MD.7',
    shortTitle: 'Area with Unit Squares',
    title: 'Unit 5 • Mod 3: Measuring Area with Unit Squares & Multiplication',
    iCan: 'I can find the area of a rectangle by counting unit squares and multiplying side lengths.',
    homeTip:
      'Count floor or bathroom tiles in a rectangular section and multiply length × width to check the total!',
    intervention: {
      manipulative: '1-Inch Color Tiles & Centimeter Grid Paper',
      reteachFocus:
        'Cover a rectangle completely with no gaps or overlaps, count the tiles in one row, count the rows, and connect repeated addition of rows to length × width.',
      misconception:
        'Confusing area (square units covering the inside) with perimeter (linear units around the outside).',
      guidedPractice:
        'Shade only the top row and left column of a grid rectangle to transition students from counting every square to multiplying side lengths.',
      enrichment:
        'Challenge students to find all rectangles with an area of 24 square units and compare their shapes.'
    },
    forms: {
      A: [
        { id: 'u5m3a1', type: 'single', visual: { type: 'area_grid', rows: 3, cols: 6 }, prompt: 'Count the unit squares or multiply rows × columns. What is the area of this rectangle?', options: ['9 square units', '18 square units', '12 square units', '24 square units'], answer: '18 square units', skillTag: 'Area by Counting & Multiplying' },
        { id: 'u5m3a2', type: 'numeric', visual: { type: 'area_grid', rows: 4, cols: 7 }, prompt: 'What is the area (in square units) of a rectangle that is 4 units wide and 7 units long?', answer: '28', skillTag: 'Area Formula (Length × Width)' },
        { id: 'u5m3a3', type: 'single', prompt: 'A rectangular rug is 6 feet long and 5 feet wide. What is the area of the rug?', options: ['11 square feet', '22 square feet', '30 square feet', '35 square feet'], answer: '30 square feet', skillTag: 'Area Word Problems' },
        { id: 'u5m3a4', type: 'multi', prompt: 'Check ALL rectangles that have an area of 24 square inches:', options: ['4 in × 6 in', '3 in × 8 in', '2 in × 12 in', '5 in × 5 in'], answer: ['4 in × 6 in', '3 in × 8 in', '2 in × 12 in'], skillTag: 'Rectangles with Equal Areas' },
        { id: 'u5m3a5', type: 'numeric', prompt: 'A square garden has side lengths of 6 meters. What is its area in square meters?', answer: '36', skillTag: 'Area of a Square' },
        { id: 'u5m3a6', type: 'single', prompt: 'A rectangle has an area of 32 square feet. One side is 8 feet long. How long is the other side?', options: ['4 feet', '24 feet', '40 feet', '6 feet'], answer: '4 feet', skillTag: 'Finding Unknown Side from Area' },
        { id: 'u5m3a7', type: 'numeric', prompt: 'How many 1-inch square tiles are needed to cover a rectangle that is 5 inches by 9 inches?', answer: '45', skillTag: 'Tiling Area Without Gaps' },
        { id: 'u5m3a8', type: 'multi', prompt: 'Check ALL true statements about area:', options: ['Area measures the space inside a flat shape', 'Area is measured in square units', 'You can multiply length × width to find a rectangle’s area', 'Area is the distance around the outside edge'], answer: ['Area measures the space inside a flat shape', 'Area is measured in square units', 'You can multiply length × width to find a rectangle’s area'], skillTag: 'Conceptual Understanding of Area' }
      ],
      B: [
        { id: 'u5m3b1', type: 'single', visual: { type: 'area_grid', rows: 4, cols: 5 }, prompt: 'What is the area of this gridded rectangle?', options: ['9 square units', '18 square units', '20 square units', '25 square units'], answer: '20 square units', skillTag: 'Area by Counting & Multiplying' },
        { id: 'u5m3b2', type: 'numeric', visual: { type: 'area_grid', rows: 3, cols: 8 }, prompt: 'Find the area in square units of this 3 × 8 rectangle:', answer: '24', skillTag: 'Area Formula (Length × Width)' },
        { id: 'u5m3b3', type: 'single', prompt: 'A tabletop is 7 feet long and 4 feet wide. What is its area?', options: ['11 square feet', '22 square feet', '28 square feet', '32 square feet'], answer: '28 square feet', skillTag: 'Area Word Problems' },
        { id: 'u5m3b4', type: 'multi', prompt: 'Check ALL rectangles with an area of 36 square feet:', options: ['6 ft × 6 ft', '4 ft × 9 ft', '3 ft × 12 ft', '5 ft × 7 ft'], answer: ['6 ft × 6 ft', '4 ft × 9 ft', '3 ft × 12 ft'], skillTag: 'Rectangles with Equal Areas' },
        { id: 'u5m3b5', type: 'numeric', prompt: 'A square tile has sides of 8 inches. What is its area in square inches?', answer: '64', skillTag: 'Area of a Square' },
        { id: 'u5m3b6', type: 'single', prompt: 'A poster has an area of 40 square inches and a width of 5 inches. What is its length?', options: ['8 inches', '35 inches', '45 inches', '7 inches'], answer: '8 inches', skillTag: 'Finding Unknown Side from Area' },
        { id: 'u5m3b7', type: 'numeric', prompt: 'How many 1-foot square tiles cover a closet floor that is 3 feet by 9 feet?', answer: '27', skillTag: 'Tiling Area Without Gaps' },
        { id: 'u5m3b8', type: 'multi', prompt: 'Check ALL true statements about finding area:', options: ['Tiles must not overlap or leave gaps', '3 rows of 7 unit squares = 21 square units', 'Area is measured in square inches or square feet', 'Adding length + width gives area'], answer: ['Tiles must not overlap or leave gaps', '3 rows of 7 unit squares = 21 square units', 'Area is measured in square inches or square feet'], skillTag: 'Conceptual Understanding of Area' }
      ]
    }
  },
  {
    id: 'u5m4',
    unit: 5,
    moduleNum: 'Mod 4',
    standard: 'CCSS 3.MD.7c • 3.MD.7d',
    shortTitle: 'Area of Composite Shapes',
    title: 'Unit 5 • Mod 4: Distributive Property & Area of Composite Figures',
    iCan: 'I can split larger rectangles and L-shaped figures into smaller rectangles to find total area.',
    homeTip:
      'Draw an L-shaped room on paper and ask your child to draw one straight line to split it into two rectangles.',
    intervention: {
      manipulative: 'Scissors, Grid Paper Rectangles & Colored Highlighters',
      reteachFocus:
        'Physically cut an L-shaped figure along a straight line into two rectangles, find the area of each rectangle separately, and add the two areas together.',
      misconception:
        'Multiplying the full outer length by the full outer width of an L-shape without subtracting or splitting.',
      guidedPractice:
        'Model splitting a 4 × 7 rectangle into (4 × 5) + (4 × 2) = 20 + 8 = 28 to reinforce the Distributive Property.',
      enrichment:
        'Have students find the area of the same L-shaped floor plan in two different ways (vertical split vs. horizontal split).'
    },
    forms: {
      A: [
        { id: 'u5m4a1', type: 'single', prompt: 'Maya split a 4 × 8 rectangle into two smaller rectangles: (4 × 5) and (4 × 3). What is the total area?', options: ['20 + 12 = 32 sq units', '9 + 7 = 16 sq units', '20 + 7 = 27 sq units', '4 × 15 = 60 sq units'], answer: '20 + 12 = 32 sq units', skillTag: 'Distributive Property with Area' },
        { id: 'u5m4a2', type: 'numeric', prompt: 'An L-shaped patio is made of a 3 ft × 5 ft rectangle and a 4 ft × 4 ft square. What is the total area in square feet?', answer: '31', skillTag: 'Additive Area of Rectilinear Figures' },
        { id: 'u5m4a3', type: 'single', prompt: 'Which expression uses the Distributive Property to find 6 × 7?', options: ['(6 × 5) + (6 × 2)', '(6 + 5) × (6 + 2)', '(6 × 5) × (6 × 2)', '6 + 5 + 2'], answer: '(6 × 5) + (6 × 2)', skillTag: 'Splitting Factors via Area' },
        { id: 'u5m4a4', type: 'numeric', prompt: 'Room A is 5 m by 6 m. Room B is 4 m by 6 m. What is their combined area in square meters?', answer: '54', skillTag: 'Combining Adjacent Rectangles' },
        { id: 'u5m4a5', type: 'multi', prompt: 'Check ALL ways to split a 5 × 9 rectangle to find its area (45):', options: ['(5 × 5) + (5 × 4)', '(5 × 6) + (5 × 3)', '(5 × 7) + (5 × 2)', '(5 × 5) + (5 × 5)'], answer: ['(5 × 5) + (5 × 4)', '(5 × 6) + (5 × 3)', '(5 × 7) + (5 × 2)'], skillTag: 'Multiple Area Decompositions' },
        { id: 'u5m4a6', type: 'numeric', prompt: 'Solve: (3 × 6) + (3 × 4) = ?', answer: '30', skillTag: 'Evaluating Split Area Expressions' },
        { id: 'u5m4a7', type: 'numeric', prompt: 'A hallway is 2 ft by 9 ft and connects to a 5 ft by 4 ft room. What is the total floor area in square feet?', answer: '38', skillTag: 'Additive Area Word Problems' },
        { id: 'u5m4a8', type: 'single', prompt: 'If you split a 7 × 8 array into 7 × 5 and 7 × 3, what are the two partial areas?', options: ['35 and 21', '12 and 10', '35 and 10', '14 and 24'], answer: '35 and 21', skillTag: 'Partial Products in Area Models' }
      ],
      B: [
        { id: 'u5m4b1', type: 'single', prompt: 'Leo split a 6 × 8 rectangle into (6 × 4) and (6 × 4). What is the total area?', options: ['24 + 24 = 48 sq units', '10 + 10 = 20 sq units', '24 + 10 = 34 sq units', '6 × 16 = 96 sq units'], answer: '24 + 24 = 48 sq units', skillTag: 'Distributive Property with Area' },
        { id: 'u5m4b2', type: 'numeric', prompt: 'A garden is split into a 4 m × 6 m vegetable patch and a 3 m × 5 m flower bed. What is the total area in square meters?', answer: '39', skillTag: 'Additive Area of Rectilinear Figures' },
        { id: 'u5m4b3', type: 'single', prompt: 'Which expression splits 7 × 6 into two easier multiplication facts?', options: ['(7 × 5) + (7 × 1)', '(7 + 5) × (7 + 1)', '(7 × 5) × (7 × 1)', '7 + 5 + 1'], answer: '(7 × 5) + (7 × 1)', skillTag: 'Splitting Factors via Area' },
        { id: 'u5m4b4', type: 'numeric', prompt: 'Part 1 of a deck is 3 ft by 8 ft. Part 2 is 4 ft by 5 ft. What is the total area in square feet?', answer: '44', skillTag: 'Combining Adjacent Rectangles' },
        { id: 'u5m4b5', type: 'multi', prompt: 'Check ALL ways to split a 4 × 9 rectangle (area = 36):', options: ['(4 × 5) + (4 × 4)', '(4 × 6) + (4 × 3)', '(4 × 7) + (4 × 2)', '(4 × 6) + (4 × 4)'], answer: ['(4 × 5) + (4 × 4)', '(4 × 6) + (4 × 3)', '(4 × 7) + (4 × 2)'], skillTag: 'Multiple Area Decompositions' },
        { id: 'u5m4b6', type: 'numeric', prompt: 'Solve: (4 × 7) + (4 × 3) = ?', answer: '40', skillTag: 'Evaluating Split Area Expressions' },
        { id: 'u5m4b7', type: 'numeric', prompt: 'An L-shaped rug is made of a 3 ft × 7 ft piece and a 2 ft × 4 ft piece. What is its total area in square feet?', answer: '29', skillTag: 'Additive Area Word Problems' },
        { id: 'u5m4b8', type: 'single', prompt: 'Split 8 × 6 into (8 × 5) + (8 × 1). What are the two partial areas?', options: ['40 and 8', '13 and 9', '40 and 9', '16 and 48'], answer: '40 and 8', skillTag: 'Partial Products in Area Models' }
      ]
    }
  },

  // -------------------- UNIT 6 --------------------
  {
    id: 'u6m1',
    unit: 6,
    moduleNum: 'Mod 1',
    standard: 'CCSS 3.G.1',
    shortTitle: 'Polygons & Quadrilaterals',
    title: 'Unit 6 • Mod 1: Attributes of Polygons & Quadrilaterals',
    iCan: 'I can identify polygons by their sides, vertices, right angles, and parallel sides.',
    homeTip:
      'Go on a shape hunt at home to find right angles (90-degree square corners) and parallel lines.',
    intervention: {
      manipulative: 'Geoboards, Rubber Bands & Index-Card Right-Angle Checkers',
      reteachFocus:
        'Use the corner of an index card to test every angle for a "square corner" (90° right angle) and trace opposite sides to see if they stay the same distance apart (parallel).',
      misconception:
        'Thinking a square tilted like a diamond is no longer a square or rectangle.',
      guidedPractice:
        'Sort shapes by number of sides first (3 = triangle, 4 = quadrilateral, 5 = pentagon, 6 = hexagon, 8 = octagon).',
      enrichment:
        'Have students draw a quadrilateral with no right angles and only one pair of parallel sides (trapezoid).'
    },
    forms: {
      A: [
        { id: 'u6m1a1', type: 'single', visual: { type: 'shape', kind: 'hexagon' }, prompt: 'Count the sides and vertices of this closed polygon. What shape is it?', options: ['Pentagon (5 sides)', 'Hexagon (6 sides)', 'Octagon (8 sides)', 'Quadrilateral (4 sides)'], answer: 'Hexagon (6 sides)', skillTag: 'Classifying Polygons by Sides' },
        { id: 'u6m1a2', type: 'numeric', visual: { type: 'shape', kind: 'rectangle' }, prompt: 'How many right angles (square corners) does a rectangle have?', answer: '4', skillTag: 'Identifying Right Angles' },
        { id: 'u6m1a3', type: 'multi', prompt: 'Check ALL shapes that are quadrilaterals (4-sided polygons):', options: ['Square', 'Rectangle', 'Trapezoid', 'Pentagon'], answer: ['Square', 'Rectangle', 'Trapezoid'], skillTag: 'Quadrilateral Category' },
        { id: 'u6m1a4', type: 'single', visual: { type: 'shape', kind: 'trapezoid' }, prompt: 'Look at this trapezoid. How many pairs of parallel sides does it have?', options: ['0 pairs', 'Exactly 1 pair', '2 pairs', '4 pairs'], answer: 'Exactly 1 pair', skillTag: 'Parallel Sides in Quadrilaterals' },
        { id: 'u6m1a5', type: 'numeric', prompt: 'How many sides does an octagon have?', answer: '8', skillTag: 'Polygon Vocabulary' },
        { id: 'u6m1a6', type: 'single', prompt: 'Which attribute is true for ALL polygons?', options: ['Closed shape with straight sides', 'Has 4 right angles', 'All sides are the same length', 'Has curved edges'], answer: 'Closed shape with straight sides', skillTag: 'Defining Polygons' },
        { id: 'u6m1a7', type: 'numeric', visual: { type: 'shape', kind: 'pentagon' }, prompt: 'How many vertices (corners) does a pentagon have?', answer: '5', skillTag: 'Sides & Vertices of Polygons' },
        { id: 'u6m1a8', type: 'multi', prompt: 'Check ALL true statements about parallel lines:', options: ['They never cross or meet', 'They stay the same distance apart', 'Opposite sides of a rectangle are parallel', 'They form a right angle when they cross'], answer: ['They never cross or meet', 'They stay the same distance apart', 'Opposite sides of a rectangle are parallel'], skillTag: 'Understanding Parallel Lines' }
      ],
      B: [
        { id: 'u6m1b1', type: 'single', visual: { type: 'shape', kind: 'pentagon' }, prompt: 'How many sides does this polygon have, and what is its name?', options: ['5 sides — Pentagon', '6 sides — Hexagon', '4 sides — Quadrilateral', '8 sides — Octagon'], answer: '5 sides — Pentagon', skillTag: 'Classifying Polygons by Sides' },
        { id: 'u6m1b2', type: 'numeric', visual: { type: 'shape', kind: 'square' }, prompt: 'How many right angles does a square have?', answer: '4', skillTag: 'Identifying Right Angles' },
        { id: 'u6m1b3', type: 'multi', prompt: 'Check ALL shapes that are quadrilaterals:', options: ['Rhombus', 'Parallelogram', 'Square', 'Hexagon'], answer: ['Rhombus', 'Parallelogram', 'Square'], skillTag: 'Quadrilateral Category' },
        { id: 'u6m1b4', type: 'single', visual: { type: 'shape', kind: 'rhombus' }, prompt: 'A rhombus has 4 equal sides. How many pairs of parallel sides does a rhombus have?', options: ['0 pairs', '1 pair', '2 pairs', '3 pairs'], answer: '2 pairs', skillTag: 'Parallel Sides in Quadrilaterals' },
        { id: 'u6m1b5', type: 'numeric', prompt: 'How many sides does a hexagon have?', answer: '6', skillTag: 'Polygon Vocabulary' },
        { id: 'u6m1b6', type: 'single', prompt: 'Why is a circle NOT a polygon?', options: ['It has no straight sides or vertices', 'It is too small', 'It has 4 sides', 'It is a closed shape'], answer: 'It has no straight sides or vertices', skillTag: 'Defining Polygons' },
        { id: 'u6m1b7', type: 'numeric', prompt: 'How many sides does any quadrilateral have?', answer: '4', skillTag: 'Quadrilateral Definition' },
        { id: 'u6m1b8', type: 'multi', prompt: 'Check ALL shapes that always have 4 right angles:', options: ['Square', 'Rectangle', 'Trapezoid', 'Triangle'], answer: ['Square', 'Rectangle'], skillTag: 'Right-Angle Quadrilaterals' }
      ]
    }
  },
  {
    id: 'u6m2',
    unit: 6,
    moduleNum: 'Mod 2',
    standard: 'CCSS 3.G.1',
    shortTitle: 'Classifying Quadrilaterals',
    title: 'Unit 6 • Mod 2: Classifying & Comparing Quadrilaterals',
    iCan: 'I can classify squares, rectangles, rhombuses, parallelograms, and trapezoids by their attributes.',
    homeTip:
      'Ask your child: "Why is every square also a rectangle and a rhombus?" (Because it has 4 right angles AND 4 equal sides!)',
    intervention: {
      manipulative: 'Quadrilateral Venn Diagram Hoops & Attribute Shape Tiles',
      reteachFocus:
        'Check two attributes for every quadrilateral: (1) Are all 4 sides equal? (2) Are all 4 angles right angles? Show how a square passes both tests.',
      misconception:
        'Believing a square cannot also be called a rectangle or a rhombus.',
      guidedPractice:
        'Build a Venn diagram with "4 Equal Sides" on the left and "4 Right Angles" on the right, placing the square in the center overlap.',
      enrichment:
        'Have students draw a quadrilateral that is NOT a parallelogram, NOT a rectangle, and NOT a rhombus.'
    },
    forms: {
      A: [
        { id: 'u6m2a1', type: 'multi', prompt: 'Check ALL names that describe a SQUARE:', options: ['Quadrilateral', 'Rectangle', 'Rhombus', 'Parallelogram'], answer: ['Quadrilateral', 'Rectangle', 'Rhombus', 'Parallelogram'], skillTag: 'Hierarchical Quadrilateral Classification' },
        { id: 'u6m2a2', type: 'single', visual: { type: 'shape', kind: 'rhombus' }, prompt: 'I am a quadrilateral with 4 equal sides, opposite sides parallel, and NO right angles. What am I?', options: ['Rhombus', 'Rectangle', 'Square', 'Pentagon'], answer: 'Rhombus', skillTag: 'Rhombus Attributes' },
        { id: 'u6m2a3', type: 'single', prompt: 'Which statement is ALWAYS true?', options: ['Every square is a rectangle', 'Every rectangle is a square', 'Every trapezoid has 4 right angles', 'Every quadrilateral has 4 equal sides'], answer: 'Every square is a rectangle', skillTag: 'Square vs. Rectangle Relationship' },
        { id: 'u6m2a4', type: 'multi', prompt: 'Check ALL attributes shared by BOTH a rectangle and a square:', options: ['4 sides', '4 right angles', '2 pairs of parallel sides', 'All 4 sides always equal'], answer: ['4 sides', '4 right angles', '2 pairs of parallel sides'], skillTag: 'Comparing Rectangles & Squares' },
        { id: 'u6m2a5', type: 'single', prompt: 'How is a rhombus different from a square?', options: ['A rhombus does not have to have right angles', 'A rhombus has 5 sides', 'A rhombus has curved sides', 'A rhombus has only 1 pair of parallel sides'], answer: 'A rhombus does not have to have right angles', skillTag: 'Comparing Rhombuses & Squares' },
        { id: 'u6m2a6', type: 'numeric', prompt: 'How many pairs of parallel sides does a parallelogram have?', answer: '2', skillTag: 'Parallelogram Attributes' },
        { id: 'u6m2a7', type: 'single', prompt: 'Which shape has 4 sides and ONLY ONE pair of parallel sides?', options: ['Trapezoid', 'Square', 'Rectangle', 'Rhombus'], answer: 'Trapezoid', skillTag: 'Trapezoid Attributes' },
        { id: 'u6m2a8', type: 'multi', prompt: 'Check ALL shapes that are parallelograms (2 pairs of parallel sides):', options: ['Square', 'Rectangle', 'Rhombus', 'Triangle'], answer: ['Square', 'Rectangle', 'Rhombus'], skillTag: 'Parallelogram Subcategories' }
      ],
      B: [
        { id: 'u6m2b1', type: 'multi', prompt: 'Check ALL names that describe a RECTANGLE:', options: ['Quadrilateral', 'Parallelogram', 'Polygon', 'Triangle'], answer: ['Quadrilateral', 'Parallelogram', 'Polygon'], skillTag: 'Rectangle Classification' },
        { id: 'u6m2b2', type: 'single', visual: { type: 'shape', kind: 'square' }, prompt: 'I am a parallelogram with 4 equal sides AND 4 right angles. What am I?', options: ['Square', 'Trapezoid', 'Pentagon', 'Hexagon'], answer: 'Square', skillTag: 'Square Attributes' },
        { id: 'u6m2b3', type: 'single', prompt: 'Why is a rectangle NOT always a square?', options: ['A rectangle does not need 4 equal sides', 'A rectangle has 3 sides', 'A rectangle has no right angles', 'A rectangle is not a polygon'], answer: 'A rectangle does not need 4 equal sides', skillTag: 'Square vs. Rectangle Relationship' },
        { id: 'u6m2b4', type: 'multi', prompt: 'Check ALL attributes of a RHOMBUS:', options: ['4 equal sides', '2 pairs of parallel sides', '4 vertices', 'Must have 4 right angles'], answer: ['4 equal sides', '2 pairs of parallel sides', '4 vertices'], skillTag: 'Rhombus Attributes' },
        { id: 'u6m2b5', type: 'single', prompt: 'Which quadrilateral always has 4 equal sides?', options: ['Rhombus', 'Trapezoid', 'Any rectangle', 'Any pentagon'], answer: 'Rhombus', skillTag: 'Equal-Side Quadrilaterals' },
        { id: 'u6m2b6', type: 'numeric', prompt: 'How many right angles are in a parallelogram that is NOT a rectangle?', answer: '0', skillTag: 'Angles in Parallelograms' },
        { id: 'u6m2b7', type: 'single', visual: { type: 'shape', kind: 'trapezoid' }, prompt: 'What is the best name for a quadrilateral with exactly one pair of parallel sides?', options: ['Trapezoid', 'Square', 'Rhombus', 'Cube'], answer: 'Trapezoid', skillTag: 'Trapezoid Attributes' },
        { id: 'u6m2b8', type: 'multi', prompt: 'Check ALL true statements:', options: ['Every square is a rhombus', 'Every rectangle is a parallelogram', 'Every quadrilateral has 4 sides', 'Every trapezoid is a square'], answer: ['Every square is a rhombus', 'Every rectangle is a parallelogram', 'Every quadrilateral has 4 sides'], skillTag: 'Quadrilateral Logic' }
      ]
    }
  },
  {
    id: 'u6m3',
    unit: 6,
    moduleNum: 'Mod 3',
    standard: 'CCSS 3.MD.8',
    shortTitle: 'Perimeter vs. Area',
    title: 'Unit 6 • Mod 3: Perimeter & Comparing Perimeter with Area',
    iCan: 'I can find the perimeter of polygons, find missing side lengths, and compare perimeter and area.',
    homeTip:
      'Trace the outside edge of a book or table for perimeter (fence), then pat the flat surface for area (grass)!',
    intervention: {
      manipulative: '1-Inch Color Tiles, String/Pipe Cleaners & Grid Paper',
      reteachFocus:
        'Build a rectangle with tiles, wrap a string around the outside edge to measure perimeter, and count the tiles inside for area so students feel the difference.',
      misconception:
        'Only adding two labeled sides of a rectangle (length + width) instead of all four sides.',
      guidedPractice:
        'Label all 4 sides of every rectangle before writing an addition equation for perimeter.',
      enrichment:
        'Build two rectangles that both have an area of 16 square units (e.g., 4×4 and 2×8) and explain why their perimeters are different.'
    },
    forms: {
      A: [
        { id: 'u6m3a1', type: 'numeric', visual: { type: 'shape', kind: 'rectangle' }, prompt: 'A rectangle is 8 inches long and 3 inches wide. What is its PERIMETER in inches?', answer: '22', skillTag: 'Perimeter of a Rectangle' },
        { id: 'u6m3a2', type: 'numeric', visual: { type: 'shape', kind: 'square' }, prompt: 'A square picture frame has sides that are 6 inches long. What is its perimeter in inches?', answer: '24', skillTag: 'Perimeter of a Square' },
        { id: 'u6m3a3', type: 'single', prompt: 'A triangle has side lengths of 7 cm, 9 cm, and 11 cm. What is its perimeter?', options: ['25 cm', '27 cm', '28 cm', '63 cm'], answer: '27 cm', skillTag: 'Perimeter of Polygons' },
        { id: 'u6m3a4', type: 'numeric', prompt: 'A rectangle has a perimeter of 20 feet. Its two long sides are 6 feet each. How many feet long is each short side?', answer: '4', skillTag: 'Finding Unknown Side from Perimeter' },
        { id: 'u6m3a5', type: 'single', prompt: 'Rectangle A is 4 × 4 (Area = 16). Rectangle B is 2 × 8 (Area = 16). Which rectangle has a GREATER perimeter?', options: ['Rectangle B (Perimeter = 20)', 'Rectangle A (Perimeter = 16)', 'They have the same perimeter', 'Neither has a perimeter'], answer: 'Rectangle B (Perimeter = 20)', skillTag: 'Same Area, Different Perimeters' },
        { id: 'u6m3a6', type: 'numeric', prompt: 'A regular pentagon has 5 equal sides of 4 meters each. What is its perimeter in meters?', answer: '20', skillTag: 'Perimeter of Regular Polygons' },
        { id: 'u6m3a7', type: 'numeric', prompt: 'A rectangular garden is 9 feet long and 5 feet wide. How many feet of fencing are needed to go all the way around it?', answer: '28', skillTag: 'Perimeter Word Problems' },
        { id: 'u6m3a8', type: 'multi', prompt: 'Check ALL true statements comparing Area and Perimeter:', options: ['Perimeter is the distance around the outside edge', 'Area is the square units covering the inside', 'Two rectangles can have the same area but different perimeters', 'Perimeter is measured in square units'], answer: ['Perimeter is the distance around the outside edge', 'Area is the square units covering the inside', 'Two rectangles can have the same area but different perimeters'], skillTag: 'Distinguishing Area & Perimeter' }
      ],
      B: [
        { id: 'u6m3b1', type: 'numeric', visual: { type: 'shape', kind: 'rectangle' }, prompt: 'A rug is 7 feet long and 4 feet wide. What is its PERIMETER in feet?', answer: '22', skillTag: 'Perimeter of a Rectangle' },
        { id: 'u6m3b2', type: 'numeric', visual: { type: 'shape', kind: 'square' }, prompt: 'A square tile has sides of 9 centimeters. What is its perimeter in centimeters?', answer: '36', skillTag: 'Perimeter of a Square' },
        { id: 'u6m3b3', type: 'single', prompt: 'A quadrilateral has sides of 5 in, 8 in, 6 in, and 9 in. What is its perimeter?', options: ['26 inches', '28 inches', '30 inches', '24 inches'], answer: '28 inches', skillTag: 'Perimeter of Polygons' },
        { id: 'u6m3b4', type: 'numeric', prompt: 'A square has a perimeter of 32 inches. How many inches long is each side?', answer: '8', skillTag: 'Finding Unknown Side of a Square' },
        { id: 'u6m3b5', type: 'single', prompt: 'Rectangle X is 3 × 6 (Perimeter = 18). Rectangle Y is 4 × 5 (Perimeter = 18). Which rectangle has a GREATER area?', options: ['Rectangle Y (Area = 20)', 'Rectangle X (Area = 18)', 'They have the same area', 'Neither has an area'], answer: 'Rectangle Y (Area = 20)', skillTag: 'Same Perimeter, Different Areas' },
        { id: 'u6m3b6', type: 'numeric', prompt: 'A regular hexagon has 6 equal sides of 5 cm each. What is its perimeter in cm?', answer: '30', skillTag: 'Perimeter of Regular Polygons' },
        { id: 'u6m3b7', type: 'numeric', prompt: 'Leo puts ribbon around a rectangular card that is 6 inches by 4 inches. How many inches of ribbon does he need?', answer: '20', skillTag: 'Perimeter Word Problems' },
        { id: 'u6m3b8', type: 'multi', prompt: 'Check ALL ways to find the perimeter of a 6 × 3 rectangle:', options: ['6 + 3 + 6 + 3', '(2 × 6) + (2 × 3)', '18 inches', '6 × 3'], answer: ['6 + 3 + 6 + 3', '(2 × 6) + (2 × 3)', '18 inches'], skillTag: 'Perimeter Equations' }
      ]
    }
  },

  // -------------------- UNIT 7 --------------------
  {
    id: 'u7m1',
    unit: 7,
    moduleNum: 'Mod 1',
    standard: 'CCSS 3.NBT.3 • 3.OA.5',
    shortTitle: 'Multiples of 10 & 1-by-2 Multiplication',
    title: 'Unit 7 • Mod 1: Multiplying by Multiples of 10 & Split Area Models',
    iCan: 'I can multiply one-digit numbers by multiples of 10 and use split area models for 1-by-2 multiplication.',
    homeTip:
      'Practice patterns like 4 × 3 = 12, so 4 × 30 = 120 (12 tens = 120)!',
    intervention: {
      manipulative: 'Base-Ten Rods (Tens) & Split Area Model Mats',
      reteachFocus:
        'Build 3 × 40 with 3 groups of 4 ten-rods (= 12 ten-rods = 120) so students understand why a zero appears at the end.',
      misconception:
        'Forgetting the extra zero when the basic fact already ends in zero (e.g., solving 5 × 40 as 20 instead of 200).',
      guidedPractice:
        'Split 2-digit numbers into tens and ones inside a two-part box (e.g., 4 × 16 = (4 × 10) + (4 × 6) = 40 + 24 = 64).',
      enrichment:
        'Challenge students to solve 6 × 28 using a split area model and check with repeated addition.'
    },
    forms: {
      A: [
        { id: 'u7m1a1', type: 'single', prompt: 'If 4 × 6 = 24, what is 4 × 60?', options: ['24', '240', '2,400', '64'], answer: '240', skillTag: 'Multiplying by Multiples of 10' },
        { id: 'u7m1a2', type: 'numeric', prompt: 'Solve: 5 × 40 = ?', answer: '200', skillTag: 'Multiples of 10 Ending in Zero' },
        { id: 'u7m1a3', type: 'single', prompt: 'Use a split area model to solve 4 × 16: (4 × 10) + (4 × 6) = ?', options: ['40 + 24 = 64', '40 + 10 = 50', '14 + 24 = 38', '40 + 6 = 46'], answer: '40 + 24 = 64', skillTag: '1-by-2 Split Area Model' },
        { id: 'u7m1a4', type: 'numeric', prompt: 'A box holds 30 crayons. How many crayons are in 7 boxes?', answer: '210', skillTag: 'Multiples of 10 Word Problems' },
        { id: 'u7m1a5', type: 'numeric', prompt: 'Solve: 3 × 18 = (3 × 10) + (3 × 8) = ?', answer: '54', skillTag: 'Distributive Property 1-by-2' },
        { id: 'u7m1a6', type: 'multi', prompt: 'Check ALL expressions equal to 180:', options: ['3 × 60', '2 × 90', '6 × 30', '4 × 40'], answer: ['3 × 60', '2 × 90', '6 × 30'], skillTag: 'Equivalent Multiples of 10' },
        { id: 'u7m1a7', type: 'numeric', prompt: 'Each bus carries 50 students. How many students can ride on 6 buses?', answer: '300', skillTag: 'Multiples of 10 Word Problems' },
        { id: 'u7m1a8', type: 'single', prompt: 'Solve 6 × 14 by splitting 14 into 10 + 4:', options: ['74', '84', '64', '94'], answer: '84', skillTag: '1-by-2 Multiplication' }
      ],
      B: [
        { id: 'u7m1b1', type: 'single', prompt: 'If 3 × 8 = 24, what is 3 × 80?', options: ['24', '240', '2,400', '83'], answer: '240', skillTag: 'Multiplying by Multiples of 10' },
        { id: 'u7m1b2', type: 'numeric', prompt: 'Solve: 5 × 60 = ?', answer: '300', skillTag: 'Multiples of 10 Ending in Zero' },
        { id: 'u7m1b3', type: 'single', prompt: 'Use a split area model to solve 3 × 17: (3 × 10) + (3 × 7) = ?', options: ['30 + 21 = 51', '30 + 10 = 40', '13 + 21 = 34', '30 + 7 = 37'], answer: '30 + 21 = 51', skillTag: '1-by-2 Split Area Model' },
        { id: 'u7m1b4', type: 'numeric', prompt: 'A pack has 40 stickers. How many stickers are in 8 packs?', answer: '320', skillTag: 'Multiples of 10 Word Problems' },
        { id: 'u7m1b5', type: 'numeric', prompt: 'Solve: 4 × 17 = (4 × 10) + (4 × 7) = ?', answer: '68', skillTag: 'Distributive Property 1-by-2' },
        { id: 'u7m1b6', type: 'multi', prompt: 'Check ALL expressions equal to 240:', options: ['4 × 60', '3 × 80', '6 × 40', '5 × 50'], answer: ['4 × 60', '3 × 80', '6 × 40'], skillTag: 'Equivalent Multiples of 10' },
        { id: 'u7m1b7', type: 'numeric', prompt: 'A book has 70 pages. How many pages are in 4 identical books?', answer: '280', skillTag: 'Multiples of 10 Word Problems' },
        { id: 'u7m1b8', type: 'single', prompt: 'Solve 5 × 16 by splitting 16 into 10 + 6:', options: ['70', '80', '90', '66'], answer: '80', skillTag: '1-by-2 Multiplication' }
      ]
    }
  },
  {
    id: 'u7m2',
    unit: 7,
    moduleNum: 'Mod 2',
    standard: 'CCSS 3.NF.1',
    shortTitle: 'Understanding Fractions',
    title: 'Unit 7 • Mod 2: Understanding Unit & Non-Unit Fractions',
    iCan: 'I can partition shapes into equal parts and write unit and non-unit fractions.',
    homeTip:
      'Cut sandwiches, apples, or paper strips into halves, thirds, fourths, sixths, or eighths and name each equal piece!',
    intervention: {
      manipulative: 'Fraction Bars, Folding Paper Strips & Pattern Blocks',
      reteachFocus:
        'Emphasize that ALL parts must be equal in area; count the total equal parts for the denominator (bottom) and shaded parts for the numerator (top).',
      misconception:
        'Writing shaded parts over unshaded parts (e.g., writing 3/1 instead of 3/4) or counting unequal parts as fractions.',
      guidedPractice:
        'Build non-unit fractions by counting unit fractions aloud ("one-fourth, two-fourths, three-fourths = 3/4").',
      enrichment:
        'Have students partition a rectangle into sixths in two different ways and prove each sixth has the same area.'
    },
    forms: {
      A: [
        { id: 'u7m2a1', type: 'single', visual: { type: 'fraction_bar', total: 4, shaded: 3 }, prompt: 'Look at the fraction bar. What fraction of the whole bar is shaded?', options: ['3/1', '3/4', '1/4', '4/3'], answer: '3/4', skillTag: 'Naming Shaded Fractions' },
        { id: 'u7m2a2', type: 'shade', total: 6, prompt: 'Tap the bar below to shade 4/6 of the whole rectangle:', answer: 4, skillTag: 'Building Non-Unit Fractions' },
        { id: 'u7m2a3', type: 'single', prompt: 'A pizza is cut into 8 equal slices. Leo eats 1 slice. What fraction of the pizza did Leo eat?', options: ['1/8', '8/1', '1/7', '7/8'], answer: '1/8', skillTag: 'Unit Fractions' },
        { id: 'u7m2a4', type: 'multi', prompt: 'Check ALL fractions that equal 1 whole:', options: ['4/4', '6/6', '8/8', '1/4'], answer: ['4/4', '6/6', '8/8'], skillTag: 'Fractions Equal to 1 Whole' },
        { id: 'u7m2a5', type: 'single', visual: { type: 'fraction_bar', total: 5, shaded: 2 }, prompt: 'What fraction of this bar is NOT shaded?', options: ['2/5', '3/5', '2/3', '3/2'], answer: '3/5', skillTag: 'Complementary Fraction Parts' },
        { id: 'u7m2a6', type: 'numeric', prompt: 'How many unit fractions of 1/6 are needed to make 5/6?', answer: '5', skillTag: 'Iterating Unit Fractions' },
        { id: 'u7m2a7', type: 'single', prompt: 'In the fraction 3/8, what does the denominator 8 tell you?', options: ['The whole is split into 8 equal parts', '3 parts are shaded', 'There are 8 wholes', '8 parts are unshaded'], answer: 'The whole is split into 8 equal parts', skillTag: 'Meaning of Denominator' },
        { id: 'u7m2a8', type: 'multi', prompt: 'Check ALL true statements about fractions:', options: ['All fractional parts of a whole must be equal in size', '1/3 + 1/3 + 1/3 = 3/3 = 1 whole', 'The top number is the numerator', '1/8 is larger than 1/2'], answer: ['All fractional parts of a whole must be equal in size', '1/3 + 1/3 + 1/3 = 3/3 = 1 whole', 'The top number is the numerator'], skillTag: 'Fraction Concepts' }
      ],
      B: [
        { id: 'u7m2b1', type: 'single', visual: { type: 'fraction_bar', total: 6, shaded: 5 }, prompt: 'What fraction of this fraction bar is shaded?', options: ['5/1', '5/6', '1/6', '6/5'], answer: '5/6', skillTag: 'Naming Shaded Fractions' },
        { id: 'u7m2b2', type: 'shade', total: 8, prompt: 'Tap the bar below to shade 3/8 of the whole rectangle:', answer: 3, skillTag: 'Building Non-Unit Fractions' },
        { id: 'u7m2b3', type: 'single', prompt: 'A ribbon is cut into 6 equal pieces. Maya uses 1 piece. What fraction of the ribbon did she use?', options: ['1/6', '6/1', '1/5', '5/6'], answer: '1/6', skillTag: 'Unit Fractions' },
        { id: 'u7m2b4', type: 'multi', prompt: 'Check ALL fractions equal to 1 whole:', options: ['3/3', '5/5', '2/2', '3/4'], answer: ['3/3', '5/5', '2/2'], skillTag: 'Fractions Equal to 1 Whole' },
        { id: 'u7m2b5', type: 'single', visual: { type: 'fraction_bar', total: 4, shaded: 1 }, prompt: 'What fraction of this bar is NOT shaded?', options: ['1/4', '3/4', '1/3', '4/1'], answer: '3/4', skillTag: 'Complementary Fraction Parts' },
        { id: 'u7m2b6', type: 'numeric', prompt: 'How many unit fractions of 1/8 are needed to make 7/8?', answer: '7', skillTag: 'Iterating Unit Fractions' },
        { id: 'u7m2b7', type: 'single', prompt: 'In the fraction 4/6, what does the numerator 4 tell you?', options: ['4 equal parts are counted or shaded', 'The whole has 4 total parts', 'There are 4 wholes', '4 parts are missing'], answer: '4 equal parts are counted or shaded', skillTag: 'Meaning of Numerator' },
        { id: 'u7m2b8', type: 'multi', prompt: 'Check ALL true statements about unit fractions:', options: ['1/4 is one of 4 equal parts', '1/2 + 1/2 = 1 whole', 'The bottom number is the denominator', '1/6 is larger than 1/3'], answer: ['1/4 is one of 4 equal parts', '1/2 + 1/2 = 1 whole', 'The bottom number is the denominator'], skillTag: 'Fraction Concepts' }
      ]
    }
  },
  {
    id: 'u7m3',
    unit: 7,
    moduleNum: 'Mod 3',
    standard: 'CCSS 3.NF.2',
    shortTitle: 'Fractions on a Number Line',
    title: 'Unit 7 • Mod 3: Locating Fractions on a Number Line',
    iCan: 'I can partition the interval from 0 to 1 on a number line and locate fractions accurately.',
    homeTip:
      'Draw a line from 0 to 1 and count the spaces (intervals) between 0 and 1—not the tick marks—to find the denominator!',
    intervention: {
      manipulative: '0–1 Fraction Number Line Strips & Fraction Bar Overlay Cards',
      reteachFocus:
        'Place a fraction bar directly above the 0–1 number line so students see that the tick marks fall at the end of each equal interval.',
      misconception:
        'Counting tick marks instead of spaces (e.g., seeing 5 tick marks from 0 to 1 and labeling the intervals as fifths instead of fourths).',
      guidedPractice:
        'Hop with a finger from 0 to 1 while counting spaces aloud ("1/4, 2/4, 3/4, 4/4") before labeling any point.',
      enrichment:
        'Extend a number line past 1 to 2 and locate improper fractions like 5/4 and 6/4.'
    },
    forms: {
      A: [
        { id: 'u7m3a1', type: 'single', visual: { type: 'fraction_line', denom: 4, num: 3 }, prompt: 'Look at the red dot on the number line between 0 and 1. Which fraction is at the red dot?', options: ['3/4', '3/5', '2/4', '1/4'], answer: '3/4', skillTag: 'Reading Fractions on a Number Line' },
        { id: 'u7m3a2', type: 'numberline_pick', denom: 6, prompt: 'Tap the tick mark on the number line that shows 4/6:', answer: 4, skillTag: 'Plotting Fractions on a Number Line' },
        { id: 'u7m3a3', type: 'single', visual: { type: 'fraction_line', denom: 3, num: 2 }, prompt: 'How many equal spaces (intervals) are between 0 and 1 on this number line?', options: ['2 spaces (halves)', '3 spaces (thirds)', '4 spaces (fourths)', '1 space'], answer: '3 spaces (thirds)', skillTag: 'Counting Equal Intervals' },
        { id: 'u7m3a4', type: 'multi', prompt: 'Check ALL fractions located halfway between 0 and 1:', options: ['1/2', '2/4', '3/6', '1/4'], answer: ['1/2', '2/4', '3/6'], skillTag: 'Midpoint Fractions on Number Line' },
        { id: 'u7m3a5', type: 'numberline_pick', denom: 4, prompt: 'Tap the tick mark on the number line that shows 1/4:', answer: 1, skillTag: 'Locating Unit Fractions' },
        { id: 'u7m3a6', type: 'single', prompt: 'On a number line divided into eighths, which fraction is at the exact same point as 1?', options: ['8/8', '1/8', '4/8', '7/8'], answer: '8/8', skillTag: 'Locating 1 Whole on Number Line' },
        { id: 'u7m3a7', type: 'numeric', prompt: 'A number line from 0 to 1 is split into 6 equal spaces. If you start at 0 and jump 5 spaces, what is the numerator of your fraction (___/6)?', answer: '5', skillTag: 'Counting Jumps from Zero' },
        { id: 'u7m3a8', type: 'multi', prompt: 'Check ALL true statements about fractions on a number line:', options: ['Count the equal spaces between 0 and 1 to find the denominator', '0/4 is at 0 and 4/4 is at 1', '3/4 is closer to 1 than to 0', 'You count the 0 tick mark as 1/4'], answer: ['Count the equal spaces between 0 and 1 to find the denominator', '0/4 is at 0 and 4/4 is at 1', '3/4 is closer to 1 than to 0'], skillTag: 'Number Line Fraction Principles' }
      ],
      B: [
        { id: 'u7m3b1', type: 'single', visual: { type: 'fraction_line', denom: 6, num: 5 }, prompt: 'Which fraction is marked by the red dot on this number line?', options: ['5/6', '5/7', '4/6', '1/6'], answer: '5/6', skillTag: 'Reading Fractions on a Number Line' },
        { id: 'u7m3b2', type: 'numberline_pick', denom: 4, prompt: 'Tap the tick mark on the number line that shows 2/4:', answer: 2, skillTag: 'Plotting Fractions on a Number Line' },
        { id: 'u7m3b3', type: 'single', visual: { type: 'fraction_line', denom: 8, num: 3 }, prompt: 'Look at the red dot on the eighths number line. What fraction does it show?', options: ['3/8', '3/9', '4/8', '5/8'], answer: '3/8', skillTag: 'Reading Eighths on a Number Line' },
        { id: 'u7m3b4', type: 'multi', prompt: 'Check ALL fractions located at the 1/2 mark on a number line:', options: ['1/2', '2/4', '4/8', '3/4'], answer: ['1/2', '2/4', '4/8'], skillTag: 'Midpoint Fractions on Number Line' },
        { id: 'u7m3b5', type: 'numberline_pick', denom: 3, prompt: 'Tap the tick mark on the number line that shows 2/3:', answer: 2, skillTag: 'Plotting Thirds on a Number Line' },
        { id: 'u7m3b6', type: 'single', prompt: 'On a number line divided into sixths, which fraction is at 1?', options: ['6/6', '1/6', '3/6', '5/6'], answer: '6/6', skillTag: 'Locating 1 Whole on Number Line' },
        { id: 'u7m3b7', type: 'numeric', prompt: 'A number line from 0 to 1 has 8 equal spaces. How many spaces from 0 is the fraction 7/8?', answer: '7', skillTag: 'Counting Jumps from Zero' },
        { id: 'u7m3b8', type: 'multi', prompt: 'Check ALL true statements:', options: ['1/3 is one space past 0 on a thirds line', '2/4 is halfway between 0 and 1', '6/6 is located at 1', '1/6 is closer to 1 than 5/6'], answer: ['1/3 is one space past 0 on a thirds line', '2/4 is halfway between 0 and 1', '6/6 is located at 1'], skillTag: 'Number Line Fraction Principles' }
      ]
    }
  },
  {
    id: 'u7m4',
    unit: 7,
    moduleNum: 'Mod 4',
    standard: 'CCSS 3.NF.3',
    shortTitle: 'Equivalent & Comparing Fractions',
    title: 'Unit 7 • Mod 4: Equivalent Fractions & Comparing Fractions',
    iCan: 'I can generate simple equivalent fractions and compare fractions with the same numerator or same denominator.',
    homeTip:
      'Ask: "Would you rather have 1/2 of a pizza or 1/8 of the same pizza?" Help your child explain why fewer cuts mean bigger slices!',
    intervention: {
      manipulative: 'Fraction Wall Strips & Same-Size Whole Comparison Cards',
      reteachFocus:
        'Line up two same-length fraction strips vertically to verify equivalent fractions (1/2 = 2/4 = 3/6) and compare piece sizes.',
      misconception:
        'Thinking 1/8 > 1/4 because 8 > 4, or comparing fractions drawn on different-sized wholes.',
      guidedPractice:
        'Teach the two golden rules: (1) Same denominator -> more pieces is larger (3/8 < 5/8). (2) Same numerator -> larger pieces is larger (1/3 > 1/6).',
      enrichment:
        'Have students find three different fractions equivalent to 2/3 using fraction strips or number lines.'
    },
    forms: {
      A: [
        { id: 'u7m4a1', type: 'single', prompt: 'Which fraction is equivalent to 1/2?', options: ['2/4', '1/4', '2/3', '3/4'], answer: '2/4', skillTag: 'Equivalent Fractions to 1/2' },
        { id: 'u7m4a2', type: 'single', prompt: 'Compare 3/8 and 5/8 (same denominator):', options: ['3/8 < 5/8', '3/8 > 5/8', '3/8 = 5/8', 'Cannot compare'], answer: '3/8 < 5/8', skillTag: 'Comparing Fractions with Same Denominator' },
        { id: 'u7m4a3', type: 'single', prompt: 'Compare 1/3 and 1/6 of the same-size brownie (same numerator):', options: ['1/3 > 1/6', '1/3 < 1/6', '1/3 = 1/6', '1/6 is bigger because 6 > 3'], answer: '1/3 > 1/6', skillTag: 'Comparing Fractions with Same Numerator' },
        { id: 'u7m4a4', type: 'multi', prompt: 'Check ALL fractions equivalent to 1/2:', options: ['2/4', '3/6', '4/8', '2/6'], answer: ['2/4', '3/6', '4/8'], skillTag: 'Multiple Equivalent Fractions' },
        { id: 'u7m4a5', type: 'single', prompt: 'Compare 2/3 and 2/6:', options: ['2/3 > 2/6', '2/3 < 2/6', '2/3 = 2/6', '2/6 is larger'], answer: '2/3 > 2/6', skillTag: 'Same Numerator Comparison' },
        { id: 'u7m4a6', type: 'numeric', prompt: 'Complete the equivalent fraction: 1/3 = ___/6', answer: '2', skillTag: 'Generating Equivalent Fractions' },
        { id: 'u7m4a7', type: 'single', prompt: 'Which whole number is equal to 6/2?', options: ['3', '6', '2', '12'], answer: '3', skillTag: 'Whole Numbers as Fractions' },
        { id: 'u7m4a8', type: 'multi', prompt: 'Check ALL true fraction comparisons:', options: ['3/4 > 1/4', '1/2 > 1/4', '2/4 = 1/2', '1/8 > 1/2'], answer: ['3/4 > 1/4', '1/2 > 1/4', '2/4 = 1/2'], skillTag: 'Fraction Comparison Reasoning' }
      ],
      B: [
        { id: 'u7m4b1', type: 'single', prompt: 'Which fraction is equivalent to 2/3?', options: ['4/6', '2/6', '3/4', '1/3'], answer: '4/6', skillTag: 'Equivalent Fractions' },
        { id: 'u7m4b2', type: 'single', prompt: 'Compare 4/6 and 2/6:', options: ['4/6 > 2/6', '4/6 < 2/6', '4/6 = 2/6', '2/6 is greater'], answer: '4/6 > 2/6', skillTag: 'Comparing Fractions with Same Denominator' },
        { id: 'u7m4b3', type: 'single', prompt: 'Compare 1/4 and 1/8 of the same sandwich:', options: ['1/4 > 1/8', '1/4 < 1/8', '1/4 = 1/8', '1/8 is greater'], answer: '1/4 > 1/8', skillTag: 'Comparing Fractions with Same Numerator' },
        { id: 'u7m4b4', type: 'multi', prompt: 'Check ALL fractions equivalent to 3/4:', options: ['6/8', '3/8', '1/2', '9/12'], answer: ['6/8', '9/12'], skillTag: 'Equivalent Fractions to 3/4' },
        { id: 'u7m4b5', type: 'single', prompt: 'Compare 3/4 and 3/8:', options: ['3/4 > 3/8', '3/4 < 3/8', '3/4 = 3/8', '3/8 is greater'], answer: '3/4 > 3/8', skillTag: 'Same Numerator Comparison' },
        { id: 'u7m4b6', type: 'numeric', prompt: 'Complete the equivalent fraction: 1/2 = ___/8', answer: '4', skillTag: 'Generating Equivalent Fractions' },
        { id: 'u7m4b7', type: 'single', prompt: 'Which whole number is equal to 8/4?', options: ['2', '4', '8', '32'], answer: '2', skillTag: 'Whole Numbers as Fractions' },
        { id: 'u7m4b8', type: 'multi', prompt: 'Check ALL true statements:', options: ['5/6 > 3/6', '1/3 > 1/4', '3/6 = 1/2', '2/8 > 2/4'], answer: ['5/6 > 3/6', '1/3 > 1/4', '3/6 = 1/2'], skillTag: 'Fraction Comparison Reasoning' }
      ]
    }
  }
];

// ============================================================================
// MATHEMATICALLY ACCURATE VISUAL & PICTURE RENDERER
// ============================================================================
function QuestionVisualRenderer({ visual }) {
  if (!visual) return null;

  if (visual.type === 'tenframe') {
    const totalSlots = 20;
    return (
      <div className="my-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 inline-block">
        <div className="grid grid-cols-10 gap-1.5">
          {Array.from({ length: totalSlots }).map((_, idx) => {
            const isFirst = idx < visual.filled;
            const isSecond =
              idx >= visual.filled && idx < visual.filled + visual.added;
            return (
              <div
                key={idx}
                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center ${
                  idx === 4 || idx === 14 ? 'mr-2' : ''
                } border-slate-400 bg-white`}
              >
                {isFirst && (
                  <span className="w-5 h-5 rounded-full bg-rose-500 shadow-xs" />
                )}
                {isSecond && (
                  <span className="w-5 h-5 rounded-full bg-amber-400 shadow-xs" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.type === 'baseten') {
    return (
      <div className="my-3 p-3 bg-indigo-50/60 rounded-2xl border border-indigo-200 flex flex-wrap items-end gap-4">
        {visual.hundreds > 0 && (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: visual.hundreds }).map((_, i) => (
              <div
                key={i}
                className="w-16 h-16 bg-emerald-400 border-2 border-emerald-700 grid grid-cols-5 grid-rows-5"
                title="1 Hundred"
              >
                {Array.from({ length: 25 }).map((__, c) => (
                  <div
                    key={c}
                    className="border-[0.5px] border-emerald-600/40"
                  />
                ))}
              </div>
            ))}
          </div>
        )}
        {visual.tens > 0 && (
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: visual.tens }).map((_, i) => (
              <div
                key={i}
                className="w-3 h-16 bg-sky-400 border border-sky-700 flex flex-col justify-between"
                title="1 Ten"
              >
                {Array.from({ length: 10 }).map((__, r) => (
                  <div
                    key={r}
                    className="border-b border-sky-600/40 flex-1"
                  />
                ))}
              </div>
            ))}
          </div>
        )}
        {visual.ones > 0 && (
          <div className="grid grid-cols-5 gap-1">
            {Array.from({ length: visual.ones }).map((_, i) => (
              <div
                key={i}
                className="w-3.5 h-3.5 bg-amber-400 border border-amber-700"
                title="1 One"
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (visual.type === 'numberline_jump') {
    const points = [visual.start];
    visual.jumps.forEach((j) => points.push(points[points.length - 1] + j));
    const minVal = points[0];
    const maxVal = points[points.length - 1];
    const span = Math.max(1, maxVal - minVal);
    const pad = 34;
    const width = 420;
    const innerW = width - pad * 2;
    const toX = (val) => pad + ((val - minVal) / span) * innerW;

    return (
      <div className="my-3 p-3 bg-sky-50/60 rounded-2xl border border-sky-200 max-w-lg">
        <svg viewBox={`0 0 ${width} 95`} className="w-full h-auto">
          <line
            x1={pad - 12}
            y1="64"
            x2={width - pad + 12}
            y2="64"
            stroke="#334155"
            strokeWidth="2.5"
          />
          {visual.jumps.map((j, idx) => {
            const x1 = toX(points[idx]);
            const x2 = toX(points[idx + 1]);
            const midX = (x1 + x2) / 2;
            const arcH = Math.min(34, Math.max(18, (x2 - x1) * 0.35));
            return (
              <g key={idx}>
                <path
                  d={`M ${x1} 62 Q ${midX} ${62 - arcH * 1.6} ${x2} 62`}
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                />
                <text
                  x={midX}
                  y={Math.max(14, 54 - arcH)}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill="#0369A1"
                >
                  +{j}
                </text>
              </g>
            );
          })}
          {points.map((pt, idx) => {
            const x = toX(pt);
            const isLast = idx === points.length - 1;
            return (
              <g key={idx}>
                <line
                  x1={x}
                  y1="57"
                  x2={x}
                  y2="71"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
                <text
                  x={x}
                  y="86"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill={isLast ? '#B45309' : '#0F172A'}
                >
                  {isLast ? '?' : pt}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (visual.type === 'groups') {
    return (
      <div className="my-3 flex flex-wrap gap-2.5">
        {Array.from({ length: visual.groups }).map((_, g) => (
          <div
            key={g}
            className="px-3 py-2 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-wrap gap-1 items-center justify-center min-w-[74px]"
          >
            {Array.from({ length: visual.perGroup }).map((__, item) => (
              <span key={item} className="text-xl leading-none">
                {visual.emoji}
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (visual.type === 'array') {
    return (
      <div className="my-3 p-3 bg-indigo-50/60 rounded-2xl border border-indigo-200 inline-block">
        <div className="flex flex-col gap-2">
          {Array.from({ length: visual.rows }).map((_, r) => (
            <div key={r} className="flex gap-2">
              {Array.from({ length: visual.cols }).map((__, c) => (
                <span
                  key={c}
                  className="w-5 h-5 rounded-full bg-indigo-600 shadow-xs"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'clock') {
    const hourAngle = ((visual.hour % 12) + visual.minute / 60) * 30;
    const minAngle = visual.minute * 6;
    return (
      <div className="my-3 inline-block">
        <svg viewBox="0 0 160 160" className="w-36 h-36">
          <circle
            cx="80"
            cy="80"
            r="72"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="4"
          />
          {Array.from({ length: 60 }).map((_, m) => {
            const rad = ((m * 6 - 90) * Math.PI) / 180;
            const isMajor = m % 5 === 0;
            const r1 = isMajor ? 61 : 65;
            const r2 = 69;
            return (
              <line
                key={m}
                x1={80 + r1 * Math.cos(rad)}
                y1={80 + r1 * Math.sin(rad)}
                x2={80 + r2 * Math.cos(rad)}
                y2={80 + r2 * Math.sin(rad)}
                stroke={isMajor ? '#0F172A' : '#94A3B8'}
                strokeWidth={isMajor ? '2.2' : '1'}
              />
            );
          })}
          {Array.from({ length: 12 }).map((_, i) => {
            const num = i === 0 ? 12 : i;
            const rad = ((i * 30 - 90) * Math.PI) / 180;
            return (
              <text
                key={num}
                x={80 + 50 * Math.cos(rad)}
                y={84 + 50 * Math.sin(rad)}
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="#0F172A"
              >
                {num}
              </text>
            );
          })}
          <line
            x1="80"
            y1="80"
            x2={80 + 34 * Math.cos(((hourAngle - 90) * Math.PI) / 180)}
            y2={80 + 34 * Math.sin(((hourAngle - 90) * Math.PI) / 180)}
            stroke="#0F172A"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <line
            x1="80"
            y1="80"
            x2={80 + 54 * Math.cos(((minAngle - 90) * Math.PI) / 180)}
            y2={80 + 54 * Math.sin(((minAngle - 90) * Math.PI) / 180)}
            stroke="#DC2626"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="80" cy="80" r="4" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  if (visual.type === 'beaker') {
    const pct = Math.min(100, Math.max(0, (visual.level / visual.maxMl) * 100));
    const waterHeight = (pct / 100) * 110;
    const waterY = 125 - waterHeight;
    return (
      <div className="my-3 inline-block">
        <svg viewBox="0 0 140 145" className="w-32 h-36">
          <rect
            x="35"
            y="15"
            width="65"
            height="110"
            rx="4"
            fill="#F8FAFC"
            stroke="#334155"
            strokeWidth="3"
          />
          <rect
            x="37"
            y={waterY}
            width="61"
            height={waterHeight - 2}
            fill="#38BDF8"
            opacity="0.75"
          />
          {[100, 200, 300, 400, 500].map((val) => {
            const y = 125 - (val / visual.maxMl) * 110;
            return (
              <g key={val}>
                <line
                  x1="35"
                  y1={y}
                  x2="54"
                  y2={y}
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <text
                  x="58"
                  y={y + 4}
                  fontSize="10"
                  fontWeight="700"
                  fill="#0F172A"
                >
                  {val} mL
                </text>
              </g>
            );
          })}
          {[50, 150, 250, 350, 450].map((val) => {
            const y = 125 - (val / visual.maxMl) * 110;
            return (
              <line
                key={val}
                x1="35"
                y1={y}
                x2="45"
                y2={y}
                stroke="#475569"
                strokeWidth="1.5"
              />
            );
          })}
        </svg>
      </div>
    );
  }

  if (visual.type === 'bargraph') {
    const steps = [];
    for (let v = 0; v <= visual.maxVal; v += visual.step) steps.push(v);
    return (
      <div className="my-3 p-3 bg-white rounded-2xl border border-slate-200 max-w-md">
        <div className="text-xs font-extrabold text-slate-700 mb-2">
          {visual.title}
        </div>
        <svg viewBox="0 0 320 155" className="w-full h-auto">
          {steps.map((v) => {
            const y = 125 - (v / visual.maxVal) * 105;
            return (
              <g key={v}>
                <line
                  x1="38"
                  y1={y}
                  x2="305"
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1.2"
                />
                <text
                  x="32"
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fontWeight="700"
                  fill="#475569"
                >
                  {v}
                </text>
              </g>
            );
          })}
          {visual.bars.map((b, idx) => {
            const barW = 48;
            const x = 58 + idx * 82;
            const barH = (b.val / visual.maxVal) * 105;
            const y = 125 - barH;
            const colors = ['#3B82F6', '#10B981', '#F59E0B'];
            return (
              <g key={b.label}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx="4"
                  fill={colors[idx % colors.length]}
                />
                <text
                  x={x + barW / 2}
                  y="142"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#0F172A"
                >
                  {b.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (visual.type === 'area_grid') {
    return (
      <div className="my-3 inline-block p-3 bg-emerald-50/60 rounded-2xl border border-emerald-200">
        <div
          className="grid border-2 border-emerald-800 bg-white"
          style={{
            gridTemplateColumns: `repeat(${visual.cols}, minmax(0, 1fr))`
          }}
        >
          {Array.from({ length: visual.rows * visual.cols }).map((_, idx) => (
            <div
              key={idx}
              className="w-7 h-7 border border-emerald-500 bg-emerald-200/70"
            />
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'fraction_bar') {
    return (
      <div className="my-3 max-w-sm">
        <div
          className="grid h-12 border-2 border-slate-800 rounded-xl overflow-hidden bg-white"
          style={{
            gridTemplateColumns: `repeat(${visual.total}, minmax(0, 1fr))`
          }}
        >
          {Array.from({ length: visual.total }).map((_, idx) => (
            <div
              key={idx}
              className={`border-r last:border-r-0 border-slate-800 ${
                idx < visual.shaded ? 'bg-indigo-500' : 'bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'fraction_line') {
    const pad = 28;
    const width = 360;
    const innerW = width - pad * 2;
    const dotX = pad + (visual.num / visual.denom) * innerW;
    return (
      <div className="my-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 max-w-md">
        <svg viewBox={`0 0 ${width} 68`} className="w-full h-auto">
          <line
            x1={pad}
            y1="32"
            x2={width - pad}
            y2="32"
            stroke="#0F172A"
            strokeWidth="3"
          />
          {Array.from({ length: visual.denom + 1 }).map((_, i) => {
            const x = pad + (i / visual.denom) * innerW;
            const isEnd = i === 0 || i === visual.denom;
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1={isEnd ? '20' : '24'}
                  x2={x}
                  y2={isEnd ? '44' : '40'}
                  stroke="#0F172A"
                  strokeWidth={isEnd ? '3' : '2'}
                />
                {isEnd && (
                  <text
                    x={x}
                    y="58"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="900"
                    fill="#0F172A"
                  >
                    {i === 0 ? '0' : '1'}
                  </text>
                )}
              </g>
            );
          })}
          <circle cx={dotX} cy="32" r="7" fill="#DC2626" />
        </svg>
      </div>
    );
  }

  if (visual.type === 'ruler') {
    const maxIn = 5;
    const pad = 20;
    const width = 400;
    const innerW = width - pad * 2;
    const barW = (visual.lengthInches / maxIn) * innerW;
    return (
      <div className="my-3 p-3 bg-amber-50/50 rounded-2xl border border-amber-200 max-w-lg">
        <svg viewBox={`0 0 ${width} 85`} className="w-full h-auto">
          <rect
            x={pad}
            y="10"
            width={barW}
            height="18"
            rx="4"
            fill="#16A34A"
            stroke="#14532D"
            strokeWidth="1.5"
          />
          <rect
            x={pad}
            y="34"
            width={innerW}
            height="42"
            fill="#FDE68A"
            stroke="#92400E"
            strokeWidth="2"
          />
          {Array.from({ length: maxIn * 4 + 1 }).map((_, q) => {
            const x = pad + (q / (maxIn * 4)) * innerW;
            const isWhole = q % 4 === 0;
            const isHalf = q % 2 === 0 && !isWhole;
            const tickH = isWhole ? 20 : isHalf ? 14 : 9;
            return (
              <g key={q}>
                <line
                  x1={x}
                  y1="34"
                  x2={x}
                  y2={34 + tickH}
                  stroke="#78350F"
                  strokeWidth={isWhole ? '2.2' : '1.4'}
                />
                {isWhole && (
                  <text
                    x={x}
                    y="69"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="900"
                    fill="#78350F"
                  >
                    {q / 4}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (visual.type === 'shape') {
    return (
      <div className="my-3 inline-block p-3 bg-slate-50 rounded-2xl border border-slate-200">
        <svg viewBox="0 0 140 100" className="w-32 h-24">
          {visual.kind === 'square' && (
            <g>
              <rect
                x="30"
                y="12"
                width="76"
                height="76"
                fill="#DBEAFE"
                stroke="#1D4ED8"
                strokeWidth="3"
              />
              <polyline
                points="30,24 42,24 42,12"
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2"
              />
            </g>
          )}
          {visual.kind === 'rectangle' && (
            <g>
              <rect
                x="15"
                y="22"
                width="110"
                height="56"
                fill="#E0E7FF"
                stroke="#4338CA"
                strokeWidth="3"
              />
              <polyline
                points="15,34 27,34 27,22"
                fill="none"
                stroke="#4338CA"
                strokeWidth="2"
              />
            </g>
          )}
          {visual.kind === 'rhombus' && (
            <polygon
              points="70,10 118,50 70,90 22,50"
              fill="#FCE7F3"
              stroke="#BE185D"
              strokeWidth="3"
            />
          )}
          {visual.kind === 'trapezoid' && (
            <polygon
              points="40,20 100,20 124,80 16,80"
              fill="#FEF3C7"
              stroke="#B45309"
              strokeWidth="3"
            />
          )}
          {visual.kind === 'hexagon' && (
            <polygon
              points="45,12 95,12 122,50 95,88 45,88 18,50"
              fill="#D1FAE5"
              stroke="#047857"
              strokeWidth="3"
            />
          )}
          {visual.kind === 'pentagon' && (
            <polygon
              points="70,10 118,42 100,88 40,88 22,42"
              fill="#EDE9FE"
              stroke="#6D28D9"
              strokeWidth="3"
            />
          )}
        </svg>
      </div>
    );
  }

  if (visual.type === 'lineplot') {
    return (
      <div className="my-3 p-3 bg-white rounded-2xl border border-slate-200 max-w-md">
        <div className="text-xs font-extrabold text-slate-700 mb-3">
          {visual.title}
        </div>
        <div className="grid grid-cols-5 gap-2 items-end border-b-2 border-slate-800 pb-1 min-h-[90px]">
          {visual.ticks.map((t, idx) => (
            <div key={t} className="flex flex-col items-center justify-end">
              {Array.from({ length: visual.counts[idx] || 0 }).map((__, x) => (
                <span
                  key={x}
                  className="text-sm font-black text-rose-600 leading-tight"
                >
                  X
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2 pt-1 text-center">
          {visual.ticks.map((t) => (
            <span key={t} className="text-xs font-extrabold text-slate-800">
              {t}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const urlParams = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const lockedClassParam = urlParams.get('class') || '';
  const portalParam = urlParams.get('portal') || '';
  const isStudentPortalLocked =
    portalParam === 'student' && Boolean(lockedClassParam);

  // -------------------- CLASSROOMS STATE --------------------
  const [classrooms, setClassrooms] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((c) => c && !LEGACY_SAMPLE_CLASS_IDS.has(c.id));
        }
      }
    } catch (e) {
      // Ignore storage error
    }
    return [];
  });

  const [activeClassId, setActiveClassId] = useState(
    () => lockedClassParam || ''
  );
  const [fbUser, setFbUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('local');

  // -------------------- STUDENT & TEACHER NAVIGATION STATE --------------------
  const [activeStudentId, setActiveStudentId] = useState(null);
  const [studentTab, setStudentTab] = useState('checkins');
  const [activeCheckIn, setActiveCheckIn] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submissionResult, setSubmissionResult] = useState(null);

  // Teacher Hub State
  const [isTeacherUnlocked, setIsTeacherUnlocked] = useState(false);
  const [showPinModal, setShowPinModal] = useState(
    () => portalParam === 'teacher' && Boolean(lockedClassParam)
  );
  const [pinTargetClassId, setPinTargetClassId] = useState(
    () => lockedClassParam || ''
  );
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [teacherTab, setTeacherTab] = useState('datawall');
  const [dataWallModuleId, setDataWallModuleId] = useState('u1m1');
  const [toggleUnitFilter, setToggleUnitFilter] = useState('all');
  const [plcModuleId, setPlcModuleId] = useState('u1m1');
  const [printModuleId, setPrintModuleId] = useState('u1m1');
  const [printFormKey, setPrintFormKey] = useState('A');
  const [printJob, setPrintJob] = useState(null);

  // Parent Involvement State
  const [parentMode, setParentMode] = useState('individual');
  const [selectedParentStudentId, setSelectedParentStudentId] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // New Classroom Modal State
  const [showNewClassModal, setShowNewClassModal] = useState(false);
  const [newSchool, setNewSchool] = useState(DISTRICT_SCHOOLS[0]);
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newClassPin, setNewClassPin] = useState('');
  const [newRosterText, setNewRosterText] = useState('');
  const [newClassError, setNewClassError] = useState('');

  // Roster & PIN Editing State
  const [newStudentName, setNewStudentName] = useState('');
  const [editPinValue, setEditPinValue] = useState('');
  const [statusBanner, setStatusBanner] = useState('');

  // -------------------- KEEP ACTIVE CLASS IN SYNC --------------------
  useEffect(() => {
    if (classrooms.length === 0) {
      setActiveClassId('');
      return;
    }
    if (lockedClassParam && classrooms.some((c) => c.id === lockedClassParam)) {
      setActiveClassId(lockedClassParam);
      return;
    }
    if (!activeClassId || !classrooms.some((c) => c.id === activeClassId)) {
      setActiveClassId(classrooms[0].id);
    }
  }, [classrooms, activeClassId, lockedClassParam]);

  const activeClassroom = useMemo(
    () => classrooms.find((c) => c.id === activeClassId) || null,
    [classrooms, activeClassId]
  );

  const activeStudent = useMemo(
    () =>
      activeClassroom?.students?.find((s) => s.id === activeStudentId) || null,
    [activeClassroom, activeStudentId]
  );

  // -------------------- FIREBASE AUTH & LIVE SNAPSHOT --------------------
  useEffect(() => {
    if (!firebaseAuth) return;
    const unsubAuth = onAuthStateChanged(firebaseAuth, (user) => {
      setFbUser(user);
    });
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(firebaseAuth, __initial_auth_token);
        } else {
          await signInAnonymously(firebaseAuth);
        }
      } catch (e) {
        // Offline / local fallback
      }
    };
    initAuth();
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!firebaseDb || !fbUser) return;
    const classroomsCol = collection(
      firebaseDb,
      'artifacts',
      appNamespaceId,
      'public',
      'data',
      'classrooms'
    );
    const unsubSnap = onSnapshot(
      classroomsCol,
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data && data.id && !LEGACY_SAMPLE_CLASS_IDS.has(data.id)) {
            list.push(data);
          }
        });
        setClassrooms(list);
        setSyncStatus('cloud');
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
          // Ignore storage error
        }
      },
      () => {
        setSyncStatus('local');
      }
    );
    return () => unsubSnap();
  }, [fbUser]);

  // -------------------- PERSIST CLASSROOM UPDATES --------------------
  const saveClassroomsList = useCallback(
    async (updatedList, changedClass = null) => {
      const cleaned = updatedList.filter(
        (c) => c && !LEGACY_SAMPLE_CLASS_IDS.has(c.id)
      );
      setClassrooms(cleaned);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cleaned));
      } catch (e) {
        // Ignore storage error
      }

      if (changedClass && firebaseDb && fbUser) {
        try {
          const ref = doc(
            firebaseDb,
            'artifacts',
            appNamespaceId,
            'public',
            'data',
            'classrooms',
            changedClass.id
          );
          await setDoc(ref, changedClass);
          setSyncStatus('cloud');
        } catch (e) {
          // Local storage already saved
        }
      }

      if (changedClass && hasAppsScriptHost()) {
        try {
          window.google.script.run.saveClassroomPayload(
            JSON.stringify(changedClass)
          );
        } catch (e) {
          // Ignore host error
        }
      } else if (changedClass && hasGoogleSheetsEndpoint()) {
        try {
          fetch(GOOGLE_SHEETS_WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(changedClass)
          });
        } catch (e) {
          // Ignore network error
        }
      }
    },
    [fbUser]
  );

  const updateActiveClassroom = useCallback(
    (updater) => {
      if (!activeClassroom) return;
      const updatedClass = updater(activeClassroom);
      const nextList = classrooms.map((c) =>
        c.id === updatedClass.id ? updatedClass : c
      );
      saveClassroomsList(nextList, updatedClass);
    },
    [activeClassroom, classrooms, saveClassroomsList]
  );

  // -------------------- AUTO-FOCUS DATA WALL ON ACTIVE CHECK-IN --------------------
  useEffect(() => {
    if (!activeClassroom) return;
    const activeIds = activeClassroom.activeModuleIds || [];
    if (activeIds.length > 0 && !activeIds.includes(dataWallModuleId)) {
      setDataWallModuleId(activeIds[0]);
      setPlcModuleId(activeIds[0]);
      setPrintModuleId(activeIds[0]);
    }
  }, [activeClassroom?.id, activeClassroom?.activeModuleIds]);

  // -------------------- LINK HELPERS --------------------
  const buildPortalLink = useCallback((classId, portalType) => {
    if (typeof window === 'undefined') return '';
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('class', classId);
      url.searchParams.set('portal', portalType);
      return url.toString();
    } catch (e) {
      return `?class=${encodeURIComponent(classId)}&portal=${portalType}`;
    }
  }, []);

  const handleCopyLink = async (text, labelKey) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedId(labelKey);
      setTimeout(() => setCopiedId(''), 2200);
    }
  };

  // -------------------- CREATE CLASSROOM HANDLER --------------------
  const handleCreateClassroom = (e) => {
    e.preventDefault();
    setNewClassError('');
    const tName = newTeacherName.trim();
    const cName = newClassName.trim() || `${tName}'s 3rd Grade`;
    const pinClean = newClassPin.trim();

    if (!tName) {
      setNewClassError('Please enter your teacher name.');
      return;
    }
    if (!/^\d{4}$/.test(pinClean)) {
      setNewClassError('Please create a 4-digit numeric PIN (e.g., 2468).');
      return;
    }

    const rawNames = newRosterText
      .split(/\r?\n|,/)
      .map((n) => n.trim())
      .filter(Boolean);

    if (rawNames.length === 0) {
      setNewClassError(
        'Please enter at least one student first name for your roster.'
      );
      return;
    }

    const newId = `wrps_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const students = rawNames.map((name, idx) => ({
      id: `stu_${Date.now()}_${idx}`,
      name,
      buddyIdx: idx % STUDENT_BUDDIES.length,
      scores: {}
    }));

    const createdClass = {
      id: newId,
      school: newSchool,
      teacherName: tName,
      className: cName,
      pin: pinClean,
      activeModuleIds: ['u1m1'],
      students
    };

    const nextList = [...classrooms, createdClass];
    saveClassroomsList(nextList, createdClass);
    setActiveClassId(newId);
    setPinTargetClassId(newId);
    setIsTeacherUnlocked(true);
    setTeacherTab('links');
    setShowNewClassModal(false);
    setNewTeacherName('');
    setNewClassName('');
    setNewClassPin('');
    setNewRosterText('');
    setStatusBanner(
      `Classroom created for ${tName} (${newSchool})! Share your Student Sign-In Link below.`
    );
  };

  // -------------------- TEACHER PIN UNLOCK HANDLER --------------------
  const handleUnlockTeacherHub = (e) => {
    e.preventDefault();
    setPinError('');
    const target =
      classrooms.find((c) => c.id === (pinTargetClassId || activeClassId)) ||
      activeClassroom;
    if (!target) {
      setPinError('Please select a classroom first.');
      return;
    }
    if (pinInput.trim() === target.pin) {
      setActiveClassId(target.id);
      setIsTeacherUnlocked(true);
      setShowPinModal(false);
      setPinInput('');
      const activeIds = target.activeModuleIds || [];
      if (activeIds.length > 0) {
        setDataWallModuleId(activeIds[0]);
      }
    } else {
      setPinError('Incorrect 4-digit PIN. Please try again.');
    }
  };

  // -------------------- STUDENT CHECK-IN GRADING --------------------
  const startCheckIn = (moduleId, formKey) => {
    setActiveCheckIn({ moduleId, formKey });
    setAnswers({});
    setSubmissionResult(null);
  };

  const isQuestionCorrect = (q, userAns) => {
    if (userAns === undefined || userAns === null) return false;
    if (q.type === 'single') {
      return String(userAns).trim() === String(q.answer).trim();
    }
    if (q.type === 'numeric') {
      const cleanUser = String(userAns).replace(/[^0-9.-]/g, '').trim();
      const cleanAns = String(q.answer).replace(/[^0-9.-]/g, '').trim();
      return cleanUser !== '' && cleanUser === cleanAns;
    }
    if (q.type === 'multi') {
      if (!Array.isArray(userAns)) return false;
      const aSet = new Set(q.answer);
      if (userAns.length !== aSet.size) return false;
      return userAns.every((item) => aSet.has(item));
    }
    if (q.type === 'shade' || q.type === 'numberline_pick') {
      return Number(userAns) === Number(q.answer);
    }
    if (q.type === 'order') {
      if (!Array.isArray(userAns) || userAns.length !== q.answer.length)
        return false;
      return q.answer.every((step, idx) => userAns[idx] === step);
    }
    return false;
  };

  const handleSubmitCheckIn = () => {
    if (!activeCheckIn || !activeStudent || !activeClassroom) return;
    const mod = BRIDGES_MODULES.find((m) => m.id === activeCheckIn.moduleId);
    if (!mod) return;
    const questions = mod.forms[activeCheckIn.formKey] || [];
    let correctCount = 0;
    const missedSkills = [];

    questions.forEach((q, idx) => {
      const ok = isQuestionCorrect(q, answers[q.id]);
      if (ok) {
        correctCount += 1;
      } else {
        missedSkills.push({
          num: idx + 1,
          skillTag: q.skillTag || mod.shortTitle,
          prompt: q.prompt
        });
      }
    });

    const pct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    setSubmissionResult({
      correctCount,
      total: questions.length,
      pct,
      formKey: activeCheckIn.formKey,
      missedSkills
    });

    updateActiveClassroom((cls) => ({
      ...cls,
      students: cls.students.map((stu) => {
        if (stu.id !== activeStudent.id) return stu;
        const prevRec = stu.scores?.[mod.id] || {};
        const prevBest =
          typeof prevRec.bestScore === 'number' ? prevRec.bestScore : null;
        const nextBest = prevBest === null ? pct : Math.max(prevBest, pct);
        return {
          ...stu,
          scores: {
            ...(stu.scores || {}),
            [mod.id]: {
              ...prevRec,
              formAScore:
                activeCheckIn.formKey === 'A' ? pct : prevRec.formAScore,
              formBScore:
                activeCheckIn.formKey === 'B' ? pct : prevRec.formBScore,
              bestScore: nextBest,
              lastForm: activeCheckIn.formKey,
              updatedAt: new Date().toISOString()
            }
          }
        };
      })
    }));
  };

  // -------------------- EXPORT GOOGLE SHEETS CSV --------------------
  const handleExportCsv = () => {
    if (!activeClassroom) return;
    const headers = [
      'School',
      'Teacher',
      'Classroom',
      'Student Name',
      ...BRIDGES_MODULES.map((m) => `${m.title} (%)`)
    ];
    const rows = activeClassroom.students.map((stu) => [
      activeClassroom.school,
      activeClassroom.teacherName,
      activeClassroom.className,
      stu.name,
      ...BRIDGES_MODULES.map((m) => {
        const sc = stu.scores?.[m.id]?.bestScore;
        return typeof sc === 'number' ? sc : '';
      })
    ]);
    downloadCsvForGoogleSheets(
      `${activeClassroom.school.replace(/\s+/g, '_')}_${activeClassroom.teacherName.replace(/\s+/g, '_')}_Math_Garden.csv`,
      headers,
      rows
    );
  };

  // ============================================================================
  // PRINT OVERLAY VIEW (WORKSHEET OR PARENT LETTERS)
  // ============================================================================
  if (printJob) {
    return (
      <div className="min-h-screen bg-white text-slate-900 p-6 sm:p-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b-2 border-slate-200 print:hidden">
            <button
              type="button"
              onClick={() => setPrintJob(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Teacher Hub
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Now
            </button>
          </div>

          {printJob.type === 'worksheet' && (() => {
            const mod = BRIDGES_MODULES.find((m) => m.id === printJob.moduleId);
            if (!mod) return null;
            const questions = mod.forms[printJob.formKey] || [];
            return (
              <div>
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <SchoolLogoBadge school="WRPS" />
                    {activeClassroom?.school && (
                      <SchoolLogoBadge school={activeClassroom.school} />
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      {mod.standard} • Form {printJob.formKey}
                    </div>
                    <h1 className="text-lg font-black text-slate-900">
                      {mod.title}
                    </h1>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6 text-sm font-bold">
                  <div className="border-b border-slate-400 pb-1">
                    Student Name: ___________________________
                  </div>
                  <div className="border-b border-slate-400 pb-1">
                    Date: _______________ &nbsp;&nbsp; Score: _____ /{' '}
                    {questions.length}
                  </div>
                </div>

                <div className="space-y-6">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl border border-slate-300 break-inside-avoid"
                    >
                      <div className="font-extrabold text-sm text-slate-900 mb-2">
                        {idx + 1}. {q.prompt}
                      </div>
                      <QuestionVisualRenderer visual={q.visual} />
                      {Array.isArray(q.options) && (
                        <div className="grid grid-cols-2 gap-2 mt-2 text-xs font-semibold">
                          {q.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className="flex items-center gap-2 p-1.5 rounded border border-slate-200"
                            >
                              <span className="w-4 h-4 rounded-full border border-slate-500 inline-block shrink-0" />
                              <span>{opt}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {q.type === 'shade' && (
                        <div className="mt-2 max-w-xs">
                          <div
                            className="grid h-10 border-2 border-slate-800"
                            style={{
                              gridTemplateColumns: `repeat(${q.total}, minmax(0, 1fr))`
                            }}
                          >
                            {Array.from({ length: q.total }).map((_, c) => (
                              <div
                                key={c}
                                className="border-r last:border-r-0 border-slate-800"
                              />
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="mt-3 pt-2 border-t border-dashed border-slate-300 text-xs text-slate-500">
                        Show your Bridges strategy / work:
                        <div className="h-14" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {printJob.type === 'parent_letters' && (
            <div className="space-y-10">
              {printJob.letters.map((letter, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border-2 border-slate-300 break-after-page"
                >
                  <div className="flex items-center justify-between border-b-2 border-slate-200 pb-4 mb-5">
                    <div className="flex items-center gap-3">
                      <SchoolLogoBadge school="WRPS" />
                      {activeClassroom?.school && (
                        <SchoolLogoBadge school={activeClassroom.school} />
                      )}
                    </div>
                    <div className="text-right text-xs font-bold text-slate-600">
                      <div>{activeClassroom?.className}</div>
                      <div>{activeClassroom?.teacherName}</div>
                    </div>
                  </div>
                  <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800 font-medium">
                    {letter}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // TOP HEADER BAR
  // ============================================================================
  const renderTopHeader = () => (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <SchoolLogoBadge school="WRPS" />
          {activeClassroom && (
            <SchoolLogoBadge school={activeClassroom.school} />
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-base sm:text-lg text-slate-900 tracking-tight">
                3rd Grade Math Garden
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Cloud className="w-3 h-3" />{' '}
                {syncStatus === 'cloud' ? 'Cloud Synced' : PILOT_VERSION}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold">
              {activeClassroom
                ? `${activeClassroom.school} • ${activeClassroom.teacherName}`
                : 'Wisconsin Rapids Public Schools • Bridges 3rd Grade'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isStudentPortalLocked &&
            classrooms.length > 0 &&
            !isTeacherUnlocked && (
              <button
                type="button"
                onClick={() => {
                  setPinTargetClassId(activeClassId || classrooms[0]?.id || '');
                  setPinInput('');
                  setPinError('');
                  setShowPinModal(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm shadow-xs transition cursor-pointer"
              >
                <Lock className="w-4 h-4 text-amber-400" />
                Teacher Hub
              </button>
            )}

          {isTeacherUnlocked && (
            <button
              type="button"
              onClick={() => setIsTeacherUnlocked(false)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-extrabold text-xs sm:text-sm transition cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              Exit Teacher Hub
            </button>
          )}
        </div>
      </div>
    </header>
  );

  // ============================================================================
  // TEACHER HUB VIEW (PIN-LOCKED TO SINGLE CLASSROOM)
  // ============================================================================
  const renderTeacherHub = () => {
    if (!activeClassroom) return null;

    const studentLink = buildPortalLink(activeClassroom.id, 'student');
    const teacherLink = buildPortalLink(activeClassroom.id, 'teacher');

    const selectedWallMod =
      BRIDGES_MODULES.find((m) => m.id === dataWallModuleId) ||
      BRIDGES_MODULES[0];

    const tierReteach = [];
    const tierApproaching = [];
    const tierMastered = [];
    const tierNotStarted = [];

    activeClassroom.students.forEach((stu) => {
      const sc = stu.scores?.[selectedWallMod.id]?.bestScore;
      if (typeof sc !== 'number') {
        tierNotStarted.push({ ...stu, score: null });
      } else if (sc < 60) {
        tierReteach.push({ ...stu, score: sc });
      } else if (sc < 80) {
        tierApproaching.push({ ...stu, score: sc });
      } else {
        tierMastered.push({ ...stu, score: sc });
      }
    });

    const filteredToggleModules =
      toggleUnitFilter === 'all'
        ? BRIDGES_MODULES
        : BRIDGES_MODULES.filter((m) => String(m.unit) === toggleUnitFilter);

    const activeParentStudent =
      activeClassroom.students.find((s) => s.id === selectedParentStudentId) ||
      activeClassroom.students[0] ||
      null;

    const buildIndividualParentLetter = (stu) => {
      if (!stu) return '';
      const masteredList = [];
      const growingList = [];
      BRIDGES_MODULES.forEach((m) => {
        const sc = stu.scores?.[m.id]?.bestScore;
        if (typeof sc === 'number') {
          if (sc >= 80) {
            masteredList.push(`• ${m.shortTitle} (${sc}%) — ${m.iCan}`);
          } else {
            growingList.push(
              `• ${m.shortTitle} (${sc}%) — Home Idea: ${m.homeTip}`
            );
          }
        }
      });

      const activeMods = (activeClassroom.activeModuleIds || [])
        .map((id) => BRIDGES_MODULES.find((m) => m.id === id))
        .filter(Boolean);

      return [
        `Dear Family of ${stu.name},`,
        ``,
        `Here is a 3rd Grade Math Garden progress update from ${activeClassroom.teacherName} at ${activeClassroom.school}!`,
        ``,
        `🌟 WHAT ${stu.name.toUpperCase()} IS DOING WELL:`,
        masteredList.length > 0
          ? masteredList.join('\n')
          : `• ${stu.name} is actively building 3rd-grade Bridges math strategies in class!`,
        ``,
        `🌱 SKILLS WE ARE GROWING NEXT:`,
        growingList.length > 0
          ? growingList.join('\n')
          : activeMods.length > 0
          ? activeMods
              .map((m) => `• ${m.shortTitle} — Home Idea: ${m.homeTip}`)
              .join('\n')
          : `• Continuing daily Bridges Number Corner and problem-solving practice.`,
        ``,
        `Thank you for partnering with us to celebrate ${stu.name}'s math growth!`,
        ``,
        `Warmly,`,
        `${activeClassroom.teacherName}`,
        `${activeClassroom.school} • Wisconsin Rapids Public Schools`
      ].join('\n');
    };

    const buildWeeklyNewsletterText = () => {
      const activeMods = (activeClassroom.activeModuleIds || [])
        .map((id) => BRIDGES_MODULES.find((m) => m.id === id))
        .filter(Boolean);

      return [
        `Hello ${activeClassroom.className} Families!`,
        ``,
        `This week in 3rd Grade Bridges Mathematics at ${activeClassroom.school}, our class is focusing on:`,
        ``,
        activeMods.length > 0
          ? activeMods
              .map(
                (m) =>
                  `📘 ${m.title}\n   Goal: ${m.iCan}\n   5-Minute Home Activity: ${m.homeTip}`
              )
              .join('\n\n')
          : `📘 Bridges Number Corner & Multi-Digit Problem Solving\n   Ask your child to explain how they solved a math problem in two different ways!`,
        ``,
        `Thank you for supporting our 3rd-grade mathematicians!`,
        `${activeClassroom.teacherName} • ${activeClassroom.school}`
      ].join('\n');
    };

    const smallGroupPlanText = [
      `WRPS 3rd Grade Bridges Small-Group Plan — ${selectedWallMod.title} (${selectedWallMod.standard})`,
      `• Priority Reteach (<60%): ${
        tierReteach.map((s) => `${s.name} (${s.score}%)`).join(', ') || 'None'
      }`,
      `• Strategy Check-In (60–79%): ${
        tierApproaching.map((s) => `${s.name} (${s.score}%)`).join(', ') ||
        'None'
      }`,
      `• Manipulatives: ${selectedWallMod.intervention.manipulative}`,
      `• Reteach Focus: ${selectedWallMod.intervention.reteachFocus}`,
      `• Watch-For Misconception: ${selectedWallMod.intervention.misconception}`,
      `• Guided Practice Move: ${selectedWallMod.intervention.guidedPractice}`,
      `• Enrichment Extension (80–100%): ${selectedWallMod.intervention.enrichment}`
    ].join('\n');

    return (
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {statusBanner && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold flex items-center justify-between gap-3">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner('')}
              className="text-xs underline font-extrabold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TEACHER HUB BANNER + DIRECT STUDENT & TEACHER LINKS */}
        <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <SchoolLogoBadge school={activeClassroom.school} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black">
                    {activeClassroom.className}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-amber-300 text-xs font-extrabold">
                    PIN: {activeClassroom.pin}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 font-medium mt-0.5">
                  {activeClassroom.teacherName} • {activeClassroom.school} •{' '}
                  {activeClassroom.students.length} Students
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export Google Sheets CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCopyLink(teacherLink, 'banner_teacher');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-extrabold text-xs cursor-pointer"
              >
                {copiedId === 'banner_teacher' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" /> Teacher Link
                    Copied!
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 text-amber-400" /> Copy My
                    Teacher Hub Link
                  </>
                )}
              </button>
            </div>
          </div>

          {/* PROMINENT STUDENT SIGN-IN LINK BAR */}
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Student Sign-In Link (Share on
                Google Classroom / Seesaw / Clever)
              </div>
              <div className="text-xs text-slate-200 font-mono truncate mt-1">
                {studentLink}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopyLink(studentLink, 'banner_student')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs shrink-0 cursor-pointer"
            >
              {copiedId === 'banner_student' ? (
                <>
                  <Check className="w-4 h-4" /> Student Link Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy Student Sign-In Link
                </>
              )}
            </button>
          </div>
        </div>

        {/* TEACHER HUB NAVIGATION TABS */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'datawall', label: '📊 My Class Data Wall' },
            { id: 'toggles', label: '🎚️ Weekly Toggles' },
            { id: 'plc', label: '🤝 PLC Comparisons' },
            { id: 'print', label: '🖨️ Print & Paper Scores' },
            { id: 'parents', label: '💌 Parent Involvement' },
            { id: 'links', label: '🔗 Class Links & Rosters' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTeacherTab(t.id)}
              className={`px-4 py-2.5 rounded-2xl font-extrabold text-xs sm:text-sm transition cursor-pointer ${
                teacherTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* -------------------- TAB 1: MY CLASS DATA WALL + INTERVENTION PLAN -------------------- */}
        {teacherTab === 'datawall' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                    {selectedWallMod.standard}
                  </span>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    {selectedWallMod.title}
                  </h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">
                    {selectedWallMod.iCan}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  {(activeClassroom.activeModuleIds || []).length > 0 &&
                    !(activeClassroom.activeModuleIds || []).includes(
                      dataWallModuleId
                    ) && (
                      <button
                        type="button"
                        onClick={() =>
                          setDataWallModuleId(
                            activeClassroom.activeModuleIds[0]
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-extrabold cursor-pointer"
                      >
                        Jump to Active Weekly Check-In
                      </button>
                    )}
                  <select
                    value={dataWallModuleId}
                    onChange={(e) => setDataWallModuleId(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-bold text-xs sm:text-sm"
                  >
                    {BRIDGES_MODULES.map((m) => {
                      const isActive = (
                        activeClassroom.activeModuleIds || []
                      ).includes(m.id);
                      return (
                        <option key={m.id} value={m.id}>
                          {isActive ? '🟢 [Active] ' : ''}
                          {m.title}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* 3 TIER INTERVENTION COLUMNS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/60 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-black text-sm text-rose-900">
                      Priority Reteach (&lt;60%)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-black">
                      {tierReteach.length}
                    </span>
                  </div>
                  {tierReteach.length === 0 ? (
                    <p className="text-xs text-rose-700/80 italic">
                      No students currently in this group.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {tierReteach.map((s) => (
                        <span
                          key={s.id}
                          className="px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-950 font-extrabold text-xs shadow-2xs"
                        >
                          {STUDENT_BUDDIES[s.buddyIdx]?.emoji} {s.name} •{' '}
                          {s.score}%
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/60 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-black text-sm text-amber-900">
                      Strategy Check-In (60–79%)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-xs font-black">
                      {tierApproaching.length}
                    </span>
                  </div>
                  {tierApproaching.length === 0 ? (
                    <p className="text-xs text-amber-700/80 italic">
                      No students currently in this group.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {tierApproaching.map((s) => (
                        <span
                          key={s.id}
                          className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-950 font-extrabold text-xs shadow-2xs"
                        >
                          {STUDENT_BUDDIES[s.buddyIdx]?.emoji} {s.name} •{' '}
                          {s.score}%
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-black text-sm text-emerald-900">
                      Mastered / Enrichment (80–100%)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-black">
                      {tierMastered.length}
                    </span>
                  </div>
                  {tierMastered.length === 0 ? (
                    <p className="text-xs text-emerald-700/80 italic">
                      No students mastered yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {tierMastered.map((s) => (
                        <span
                          key={s.id}
                          className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-950 font-extrabold text-xs shadow-2xs"
                        >
                          {STUDENT_BUDDIES[s.buddyIdx]?.emoji} {s.name} •{' '}
                          {s.score}%
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {tierNotStarted.length > 0 && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-slate-600">
                    Not Started Yet ({tierNotStarted.length}):
                  </span>
                  {tierNotStarted.map((s) => (
                    <span
                      key={s.id}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* BUILT-IN BRIDGES SMALL-GROUP INTERVENTION & RETEACH PLAN */}
            <div className="bg-indigo-50/70 rounded-3xl border-2 border-indigo-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-indigo-950">
                      Bridges Small-Group Intervention &amp; Reteach Plan
                    </h3>
                    <p className="text-xs text-indigo-800 font-semibold">
                      Targeted manipulatives, misconceptions, and instructional
                      moves for {selectedWallMod.shortTitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopyLink(smallGroupPlanText, 'sg_plan_copy')
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs cursor-pointer"
                >
                  {copiedId === 'sg_plan_copy' ? (
                    <>
                      <Check className="w-4 h-4" /> Small-Group Plan Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Small-Group Plan
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="bg-white rounded-2xl p-4 border border-indigo-100 space-y-2">
                  <div className="font-black text-indigo-900 uppercase text-xs tracking-wider">
                    🧰 Hands-On Bridges Manipulatives
                  </div>
                  <p className="text-slate-700 font-semibold">
                    {selectedWallMod.intervention.manipulative}
                  </p>
                  <div className="font-black text-rose-800 uppercase text-xs tracking-wider pt-2">
                    ⚠️ Common Student Misconception
                  </div>
                  <p className="text-slate-700">
                    {selectedWallMod.intervention.misconception}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-indigo-100 space-y-2">
                  <div className="font-black text-amber-800 uppercase text-xs tracking-wider">
                    🎯 Small-Group Reteach &amp; Guided Practice Move
                  </div>
                  <p className="text-slate-700">
                    <strong>Reteach:</strong>{' '}
                    {selectedWallMod.intervention.reteachFocus}
                  </p>
                  <p className="text-slate-700">
                    <strong>Guided Bridge:</strong>{' '}
                    {selectedWallMod.intervention.guidedPractice}
                  </p>
                  <div className="font-black text-emerald-800 uppercase text-xs tracking-wider pt-1">
                    🚀 Enrichment Extension (80–100%)
                  </div>
                  <p className="text-slate-700">
                    {selectedWallMod.intervention.enrichment}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------- TAB 2: WEEKLY TOGGLES (WITH UNIT FILTER TABS) -------------------- */}
        {teacherTab === 'toggles' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Weekly Check-In Toggles
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Toggle ON the check-ins you want visible on your students&apos;
                dashboards this week. Your Data Wall automatically focuses on
                active skills.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pb-3 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setToggleUnitFilter('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  toggleUnitFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Units ({BRIDGES_MODULES.length})
              </button>
              {[1, 2, 3, 4, 5, 6, 7].map((uNum) => {
                const activeCount = BRIDGES_MODULES.filter(
                  (m) =>
                    m.unit === uNum &&
                    (activeClassroom.activeModuleIds || []).includes(m.id)
                ).length;
                return (
                  <button
                    key={uNum}
                    type="button"
                    onClick={() => setToggleUnitFilter(String(uNum))}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      toggleUnitFilter === String(uNum)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>Unit {uNum}</span>
                    {activeCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-white text-[10px] font-black">
                        {activeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              {filteredToggleModules.map((mod) => {
                const isOn = (
                  activeClassroom.activeModuleIds || []
                ).includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    className={`p-4 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                      isOn
                        ? 'border-emerald-400 bg-emerald-50/50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {mod.standard}
                        </span>
                        <span className="font-black text-sm sm:text-base text-slate-900">
                          {mod.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{mod.iCan}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        updateActiveClassroom((cls) => {
                          const curr = cls.activeModuleIds || [];
                          const next = isOn
                            ? curr.filter((id) => id !== mod.id)
                            : [...curr, mod.id];
                          return { ...cls, activeModuleIds: next };
                        });
                        if (!isOn) {
                          setDataWallModuleId(mod.id);
                        }
                      }}
                      className={`px-5 py-2.5 rounded-xl font-black text-xs shrink-0 transition cursor-pointer ${
                        isOn
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                          : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      }`}
                    >
                      {isOn ? '🟢 ON for Students' : '⚪ OFF'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* -------------------- TAB 3: PLC COMPARISONS -------------------- */}
        {teacherTab === 'plc' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  District 3rd Grade PLC Comparisons (Read-Only)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Compare mastery rates (80%+) across participating WRPS 3rd
                  grade classrooms to share instructional strategies.
                </p>
              </div>
              <select
                value={plcModuleId}
                onChange={(e) => setPlcModuleId(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-xs sm:text-sm"
              >
                {BRIDGES_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {classrooms.map((cls) => {
                const assessed = cls.students.filter(
                  (s) => typeof s.scores?.[plcModuleId]?.bestScore === 'number'
                );
                const mastered = assessed.filter(
                  (s) => s.scores[plcModuleId].bestScore >= 80
                );
                const pct =
                  assessed.length > 0
                    ? Math.round((mastered.length / assessed.length) * 100)
                    : 0;
                const isMine = cls.id === activeClassroom.id;
                return (
                  <div
                    key={cls.id}
                    className={`p-4 rounded-2xl border ${
                      isMine
                        ? 'border-indigo-300 bg-indigo-50/40'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <SchoolLogoBadge school={cls.school} compact />
                        <span className="font-black text-sm text-slate-900">
                          {cls.teacherName} ({cls.className})
                        </span>
                        {isMine && (
                          <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-black">
                            YOUR CLASS
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-slate-700">
                        {mastered.length}/{assessed.length} Mastered ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-3.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* -------------------- TAB 4: PRINT & PAPER SCORES -------------------- */}
        {teacherTab === 'print' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Printable 8-Question CFAs &amp; Paper Score Entry
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Print paper check-ins (with &ldquo;Show your Bridges strategy /
                  work&rdquo; boxes) or enter paper scores directly onto your
                  Data Wall.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={printModuleId}
                  onChange={(e) => setPrintModuleId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 font-bold text-xs"
                >
                  {BRIDGES_MODULES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
                <select
                  value={printFormKey}
                  onChange={(e) => setPrintFormKey(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 font-bold text-xs"
                >
                  <option value="A">Form A (8 Questions)</option>
                  <option value="B">Form B (8 Questions)</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setPrintJob({
                      type: 'worksheet',
                      moduleId: printModuleId,
                      formKey: printFormKey
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print Paper CFA
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-black uppercase text-slate-500">
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">Current Best %</th>
                    <th className="py-2.5 px-3">Quick Score Entry (0–100%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {activeClassroom.students.map((stu) => {
                    const currScore = stu.scores?.[printModuleId]?.bestScore;
                    return (
                      <tr key={stu.id}>
                        <td className="py-2.5 px-3 font-extrabold text-slate-800">
                          {STUDENT_BUDDIES[stu.buddyIdx]?.emoji} {stu.name}
                        </td>
                        <td className="py-2.5 px-3 font-bold">
                          {typeof currScore === 'number' ? (
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                                currScore >= 80
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : currScore >= 60
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {currScore}%
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Not entered
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {[100, 88, 75, 63, 50].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  updateActiveClassroom((cls) => ({
                                    ...cls,
                                    students: cls.students.map((s) =>
                                      s.id === stu.id
                                        ? {
                                            ...s,
                                            scores: {
                                              ...(s.scores || {}),
                                              [printModuleId]: {
                                                ...(s.scores?.[printModuleId] ||
                                                  {}),
                                                bestScore: preset,
                                                updatedAt:
                                                  new Date().toISOString()
                                              }
                                            }
                                          }
                                        : s
                                    )
                                  }));
                                }}
                                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 text-xs font-extrabold text-slate-700 cursor-pointer"
                              >
                                {preset}%
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* -------------------- TAB 5: PARENT INVOLVEMENT (NO AT-HOME LINKS) -------------------- */}
        {teacherTab === 'parents' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    Parent Involvement Letters &amp; Family Emails
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Generate print-ready family letters or copy-paste parent
                    emails highlighting strengths and next steps.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setParentMode('individual')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                    parentMode === 'individual'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Individual Student Update
                </button>
                <button
                  type="button"
                  onClick={() => setParentMode('weekly')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                    parentMode === 'weekly'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Whole-Class Weekly Update
                </button>
              </div>
            </div>

            {parentMode === 'individual' && activeParentStudent && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = activeClassroom.students.findIndex(
                          (s) => s.id === activeParentStudent.id
                        );
                        const prev =
                          activeClassroom.students[
                            (idx - 1 + activeClassroom.students.length) %
                              activeClassroom.students.length
                          ];
                        if (prev) setSelectedParentStudentId(prev.id);
                      }}
                      className="p-2 rounded-xl border border-slate-300 hover:bg-slate-100 cursor-pointer"
                      title="Previous Student"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <select
                      value={activeParentStudent.id}
                      onChange={(e) =>
                        setSelectedParentStudentId(e.target.value)
                      }
                      className="px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 font-extrabold text-sm"
                    >
                      {activeClassroom.students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = activeClassroom.students.findIndex(
                          (s) => s.id === activeParentStudent.id
                        );
                        const next =
                          activeClassroom.students[
                            (idx + 1) % activeClassroom.students.length
                          ];
                        if (next) setSelectedParentStudentId(next.id);
                      }}
                      className="p-2 rounded-xl border border-slate-300 hover:bg-slate-100 cursor-pointer"
                      title="Next Student"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyLink(
                          buildIndividualParentLetter(activeParentStudent),
                          'parent_email'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs cursor-pointer"
                    >
                      {copiedId === 'parent_email' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" /> Email
                          Copied!
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4" /> Copy Email Message
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrintJob({
                          type: 'parent_letters',
                          letters: [
                            buildIndividualParentLetter(activeParentStudent)
                          ]
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs cursor-pointer"
                    >
                      <Printer className="w-4 h-4" /> Print Letter for{' '}
                      {activeParentStudent.name}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrintJob({
                          type: 'parent_letters',
                          letters: activeClassroom.students.map((s) =>
                            buildIndividualParentLetter(s)
                          )
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs cursor-pointer"
                    >
                      <FileText className="w-4 h-4" /> Print All Class Letters (
                      {activeClassroom.students.length})
                    </button>
                  </div>
                </div>

                <textarea
                  readOnly
                  rows={14}
                  value={buildIndividualParentLetter(activeParentStudent)}
                  className="w-full p-4 rounded-2xl border border-slate-300 bg-slate-50 font-medium text-sm text-slate-800 leading-relaxed"
                />
              </div>
            )}

            {parentMode === 'weekly' && (
              <div className="space-y-4">
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyLink(
                        buildWeeklyNewsletterText(),
                        'weekly_email'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs cursor-pointer"
                  >
                    {copiedId === 'weekly_email' ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" /> Weekly
                        Email Copied!
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4" /> Copy Weekly Family Email
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPrintJob({
                        type: 'parent_letters',
                        letters: [buildWeeklyNewsletterText()]
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Print Weekly Newsletter
                  </button>
                </div>

                <textarea
                  readOnly
                  rows={12}
                  value={buildWeeklyNewsletterText()}
                  className="w-full p-4 rounded-2xl border border-slate-300 bg-slate-50 font-medium text-sm text-slate-800 leading-relaxed"
                />
              </div>
            )}
          </div>
        )}

        {/* -------------------- TAB 6: CLASS LINKS & ROSTERS -------------------- */}
        {teacherTab === 'links' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Link2 className="w-5 h-5 text-indigo-600" /> Classroom
                Sign-In &amp; Bookmark Links
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
                  <div className="text-xs font-black uppercase text-sky-900">
                    1. Student Sign-In Link (Post for Students)
                  </div>
                  <p className="text-xs text-sky-800">
                    Opens directly to {activeClassroom.className}&apos;s student
                    roster with Teacher Hub locked out.
                  </p>
                  <input
                    readOnly
                    value={studentLink}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-sky-300 text-xs font-mono text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyLink(studentLink, 'tab_student')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs cursor-pointer"
                  >
                    {copiedId === 'tab_student' ? (
                      <>
                        <Check className="w-4 h-4" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy Student Link
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="text-xs font-black uppercase text-amber-900">
                    2. Personal Teacher Hub Bookmark Link
                  </div>
                  <p className="text-xs text-amber-800">
                    Bookmark this link on your teacher laptop to jump straight
                    to your PIN prompt.
                  </p>
                  <input
                    readOnly
                    value={teacherLink}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-mono text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyLink(teacherLink, 'tab_teacher')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs cursor-pointer"
                  >
                    {copiedId === 'tab_teacher' ? (
                      <>
                        <Check className="w-4 h-4" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy Teacher Link
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-black text-slate-900">
                  Manage Student Roster ({activeClassroom.students.length})
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clean = newStudentName.trim();
                    if (!clean) return;
                    updateActiveClassroom((cls) => ({
                      ...cls,
                      students: [
                        ...cls.students,
                        {
                          id: `stu_${Date.now()}`,
                          name: clean,
                          buddyIdx:
                            cls.students.length % STUDENT_BUDDIES.length,
                          scores: {}
                        }
                      ]
                    }));
                    setNewStudentName('');
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="Add student first name..."
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" /> Add Student
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {activeClassroom.students.map((stu) => (
                  <div
                    key={stu.id}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                  >
                    <span className="font-extrabold text-sm text-slate-800">
                      {STUDENT_BUDDIES[stu.buddyIdx]?.emoji} {stu.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        updateActiveClassroom((cls) => ({
                          ...cls,
                          students: cls.students.filter((s) => s.id !== stu.id)
                        }));
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title={`Remove ${stu.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!/^\d{4}$/.test(editPinValue.trim())) return;
                    updateActiveClassroom((cls) => ({
                      ...cls,
                      pin: editPinValue.trim()
                    }));
                    setEditPinValue('');
                    setStatusBanner('Your 4-digit Teacher Hub PIN was updated!');
                  }}
                  className="flex items-center gap-2"
                >
                  <span className="text-xs font-extrabold text-slate-700">
                    Change Teacher PIN:
                  </span>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder="New 4 digits"
                    value={editPinValue}
                    onChange={(e) =>
                      setEditPinValue(e.target.value.replace(/\D/g, ''))
                    }
                    className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-extrabold text-xs cursor-pointer"
                  >
                    Save PIN
                  </button>
                </form>

                <button
                  type="button"
                  onClick={async () => {
                    const targetId = activeClassroom.id;
                    const remaining = classrooms.filter(
                      (c) => c.id !== targetId
                    );
                    await saveClassroomsList(remaining);
                    if (firebaseDb && fbUser) {
                      try {
                        await deleteDoc(
                          doc(
                            firebaseDb,
                            'artifacts',
                            appNamespaceId,
                            'public',
                            'data',
                            'classrooms',
                            targetId
                          )
                        );
                      } catch (err) {
                        // Ignore cloud delete error
                      }
                    }
                    setIsTeacherUnlocked(false);
                    setActiveClassId(remaining[0]?.id || '');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-extrabold text-xs cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete This Classroom
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ============================================================================
  // STUDENT CHECK-IN ASSESSMENT PLAYER (8 QUESTIONS • ZERO HINTS)
  // ============================================================================
  const renderStudentCheckIn = () => {
    if (!activeCheckIn || !activeStudent) return null;
    const mod = BRIDGES_MODULES.find((m) => m.id === activeCheckIn.moduleId);
    if (!mod) return null;
    const questions = mod.forms[activeCheckIn.formKey] || [];
    const answeredCount = questions.filter((q) => {
      const a = answers[q.id];
      if (Array.isArray(a)) return a.length > 0;
      return a !== undefined && a !== null && String(a).trim() !== '';
    }).length;

    return (
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveCheckIn(null);
              setSubmissionResult(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-extrabold text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Garden
          </button>

          <span className="px-3.5 py-1.5 rounded-full bg-indigo-100 text-indigo-900 font-black text-xs">
            Form {activeCheckIn.formKey} • {answeredCount}/{questions.length}{' '}
            Answered
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
          <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            {mod.standard} • Form {activeCheckIn.formKey}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
            {mod.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{mod.iCan}</p>
        </div>

        {/* SUBMISSION RESULT CARD (FORM A -> FOCUS ON SKILLS -> FORM B UNLOCK) */}
        {submissionResult && (
          <div
            className={`rounded-3xl border-2 p-6 space-y-4 ${
              submissionResult.pct >= 80
                ? 'bg-emerald-50 border-emerald-300'
                : 'bg-amber-50 border-amber-300'
            }`}
          >
            <div className="flex items-center gap-4">
              <GardenStageGraphic
                stage={getPlantStageFromScore(submissionResult.pct)}
              />
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  {submissionResult.pct >= 80
                    ? `Awesome job, ${activeStudent.name}! You earned your "I can do it!" badge!`
                    : `Great effort, ${activeStudent.name}! Your plant is growing!`}
                </h2>
                <p className="text-sm font-extrabold text-slate-700 mt-0.5">
                  Score: {submissionResult.correctCount} out of{' '}
                  {submissionResult.total} ({submissionResult.pct}%)
                </p>
              </div>
            </div>

            {submissionResult.pct < 80 &&
              submissionResult.missedSkills.length > 0 && (
                <div className="bg-white rounded-2xl border border-amber-200 p-4 space-y-2">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-900">
                    🌱 Focus on These Skills to Grow Before Trying Form B:
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 font-semibold">
                    {submissionResult.missedSkills.map((ms) => (
                      <li key={ms.num}>
                        • <strong>Question {ms.num}:</strong> {ms.skillTag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            <div className="flex flex-wrap gap-3 pt-1">
              {submissionResult.pct < 80 &&
                submissionResult.formKey === 'A' && (
                  <button
                    type="button"
                    onClick={() => startCheckIn(mod.id, 'B')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-sm cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" /> Try Form B Now
                  </button>
                )}
              <button
                type="button"
                onClick={() => {
                  setActiveCheckIn(null);
                  setSubmissionResult(null);
                  setStudentTab('garden');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm cursor-pointer"
              >
                See My Math Garden
              </button>
            </div>
          </div>
        )}

        {/* QUESTIONS LIST (8 QUESTIONS • NO HINT BUTTON) */}
        {!submissionResult && (
          <div className="space-y-5">
            {questions.map((q, idx) => {
              const userVal = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-900 font-black text-sm flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-extrabold text-base text-slate-900 leading-snug">
                        {q.prompt}
                      </p>
                      <QuestionVisualRenderer visual={q.visual} />
                    </div>
                  </div>

                  {q.type === 'single' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {q.options.map((opt, oIdx) => {
                        const selected = userVal === opt;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`p-3.5 rounded-2xl border-2 text-left font-extrabold text-sm transition cursor-pointer flex items-center gap-3 ${
                              selected
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                            }`}
                          >
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                                selected
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'multi' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {q.options.map((opt, oIdx) => {
                        const arr = Array.isArray(userVal) ? userVal : [];
                        const checked = arr.includes(opt);
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              const next = checked
                                ? arr.filter((x) => x !== opt)
                                : [...arr, opt];
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: next
                              }));
                            }}
                            className={`p-3.5 rounded-2xl border-2 text-left font-extrabold text-sm transition cursor-pointer flex items-center gap-3 ${
                              checked
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                                : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                            }`}
                          >
                            <span
                              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs font-black shrink-0 ${
                                checked
                                  ? 'border-indigo-600 bg-indigo-600 text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {checked ? '✓' : ''}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'numeric' && (
                    <div className="pt-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Type your number answer..."
                        value={userVal || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: e.target.value
                          }))
                        }
                        className="w-full sm:w-64 px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-indigo-600 focus:outline-none text-lg font-black text-slate-900"
                      />
                    </div>
                  )}

                  {q.type === 'shade' && (
                    <div className="pt-2 space-y-2 max-w-md">
                      <div
                        className="grid h-14 border-2 border-slate-800 rounded-2xl overflow-hidden bg-white"
                        style={{
                          gridTemplateColumns: `repeat(${q.total}, minmax(0, 1fr))`
                        }}
                      >
                        {Array.from({ length: q.total }).map((_, idxSeg) => {
                          const shadedCount = Number(userVal || 0);
                          const isShaded = idxSeg < shadedCount;
                          return (
                            <button
                              key={idxSeg}
                              type="button"
                              onClick={() => {
                                const nextCount =
                                  shadedCount === idxSeg + 1
                                    ? idxSeg
                                    : idxSeg + 1;
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: nextCount
                                }));
                              }}
                              className={`border-r last:border-r-0 border-slate-800 transition cursor-pointer ${
                                isShaded
                                  ? 'bg-indigo-500'
                                  : 'bg-white hover:bg-indigo-50'
                              }`}
                              aria-label={`Part ${idxSeg + 1}`}
                            />
                          );
                        })}
                      </div>
                      <div className="text-xs font-extrabold text-slate-600">
                        Shaded: {Number(userVal || 0)} / {q.total}
                      </div>
                    </div>
                  )}

                  {q.type === 'order' && (() => {
                    const chosen = Array.isArray(userVal) ? userVal : [];
                    return (
                      <div className="pt-2 space-y-2.5">
                        <div className="flex flex-wrap gap-2">
                          {q.items.map((item) => {
                            const used = chosen.includes(item);
                            return (
                              <button
                                key={item}
                                type="button"
                                disabled={used}
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: [...chosen, item]
                                  }))
                                }
                                className={`px-3.5 py-2.5 rounded-xl border-2 text-xs font-extrabold transition ${
                                  used
                                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 cursor-pointer'
                                }`}
                              >
                                + {item}
                              </button>
                            );
                          })}
                        </div>
                        {chosen.length > 0 && (
                          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                            {chosen.map((step, sIdx) => (
                              <div
                                key={step}
                                className="text-xs font-extrabold text-slate-800"
                              >
                                Step {sIdx + 1}: {step}
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: [] }))
                              }
                              className="text-xs font-extrabold text-rose-600 underline cursor-pointer pt-1"
                            >
                              Reset Order
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {q.type === 'numberline_pick' && (
                    <div className="pt-2 max-w-md">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="flex items-center justify-between relative">
                          <div className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-1 bg-slate-800" />
                          {Array.from({ length: q.denom + 1 }).map((_, tick) => {
                            const selected = Number(userVal) === tick;
                            return (
                              <button
                                key={tick}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: tick
                                  }))
                                }
                                className="relative z-10 flex flex-col items-center cursor-pointer group"
                              >
                                <span
                                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                                    selected
                                      ? 'bg-rose-600 border-rose-800 scale-110'
                                      : 'bg-white border-slate-800 group-hover:bg-rose-100'
                                  }`}
                                />
                                <span className="text-xs font-black text-slate-800 mt-1">
                                  {tick === 0
                                    ? '0'
                                    : tick === q.denom
                                    ? '1'
                                    : '•'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex justify-end pt-2 pb-8">
              <button
                type="button"
                onClick={handleSubmitCheckIn}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base shadow-md transition cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" /> Submit My Check-In
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ============================================================================
  // STUDENT DASHBOARD (TWO TOGGLE BOXES: CHECK-INS & EXACT "MY MATH GARDEN")
  // ============================================================================
  const renderStudentDashboard = () => {
    if (!activeStudent || !activeClassroom) return null;

    if (activeCheckIn) {
      return renderStudentCheckIn();
    }

    const buddy =
      STUDENT_BUDDIES[activeStudent.buddyIdx % STUDENT_BUDDIES.length];
    const activeModules = (activeClassroom.activeModuleIds || [])
      .map((id) => BRIDGES_MODULES.find((m) => m.id === id))
      .filter(Boolean);

    const masteredCount = BRIDGES_MODULES.filter((m) => {
      const sc = activeStudent.scores?.[m.id]?.bestScore;
      return typeof sc === 'number' && sc >= 80;
    }).length;

    return (
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-3xl ${buddy.bg}`}
            >
              {buddy.emoji}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                Welcome back, {activeStudent.name}!
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <SchoolLogoBadge school={activeClassroom.school} compact />
                <span className="text-xs font-extrabold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  🏅 {masteredCount} &ldquo;I can do it!&rdquo; Badges Earned
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveStudentId(null);
              setActiveCheckIn(null);
              setSubmissionResult(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs sm:text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Switch Student
          </button>
        </div>

        {/* TWO TOGGLE BOXES: WEEKLY CHECK-INS & MY MATH GARDEN */}
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => setStudentTab('checkins')}
            className={`py-3.5 px-4 rounded-2xl font-black text-sm border-2 transition cursor-pointer flex items-center justify-center gap-2 ${
              studentTab === 'checkins'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            📝 Weekly Check-Ins
            {activeModules.length > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  studentTab === 'checkins'
                    ? 'bg-white text-indigo-700'
                    : 'bg-indigo-100 text-indigo-800'
                }`}
              >
                {activeModules.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setStudentTab('garden')}
            className={`py-3.5 px-4 rounded-2xl font-black text-sm border-2 transition cursor-pointer flex items-center justify-center gap-2 ${
              studentTab === 'garden'
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            🌻 My Math Garden
          </button>
        </div>

        {/* VIEW 1: WEEKLY CHECK-INS */}
        {studentTab === 'checkins' && (
          <div className="space-y-4">
            {activeModules.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center">
                <p className="text-base font-extrabold text-slate-700">
                  No check-ins are toggled on right now.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Tap <strong>My Math Garden</strong> above to see all your
                  growing plants!
                </p>
              </div>
            ) : (
              activeModules.map((mod) => {
                const rec = activeStudent.scores?.[mod.id] || {};
                const hasFormA = typeof rec.formAScore === 'number';
                const best =
                  typeof rec.bestScore === 'number' ? rec.bestScore : null;
                const stage = getPlantStageFromScore(best);
                const formBUnlocked = hasFormA && rec.formAScore < 80;

                return (
                  <div
                    key={mod.id}
                    className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <GardenStageGraphic stage={stage} />
                      <div>
                        <span className="text-xs font-black uppercase tracking-wider text-indigo-600">
                          {mod.standard} • 8 Questions
                        </span>
                        <h2 className="text-lg font-black text-slate-900">
                          {mod.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                          {mod.iCan}
                        </p>
                        {best !== null && (
                          <div className="mt-1.5 text-xs font-extrabold text-emerald-700">
                            Best Score: {best}%{' '}
                            {best >= 80 ? '• I can do it!' : '• Keep growing!'}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startCheckIn(mod.id, 'A')}
                        className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow-xs cursor-pointer"
                      >
                        {hasFormA ? 'Redo Form A' : 'Start Form A'}
                      </button>

                      {formBUnlocked && (
                        <button
                          type="button"
                          onClick={() => startCheckIn(mod.id, 'B')}
                          className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs sm:text-sm shadow-xs cursor-pointer"
                        >
                          🌱 Practice Form B
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* VIEW 2: EXACT "MY MATH GARDEN" FORMAT */}
        {studentTab === 'garden' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-blue-950 tracking-tight">
                My math garden
              </h2>
              <p className="text-sm sm:text-base text-slate-600 font-medium mt-0.5">
                Every &ldquo;I can&rdquo; skill grows like a plant.
              </p>

              <div className="flex flex-wrap items-center gap-5 sm:gap-7 mt-4">
                {[
                  { stage: 'not_started', label: 'Not started yet' },
                  { stage: 'growing', label: 'Still growing!' },
                  { stage: 'almost', label: 'Almost there!' },
                  { stage: 'mastered', label: 'I can do it!' }
                ].map((item) => (
                  <div key={item.stage} className="flex items-center gap-2">
                    <GardenStageGraphic stage={item.stage} size="sm" />
                    <span className="text-xs sm:text-sm font-extrabold text-slate-700">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {[1, 2, 3, 4, 5, 6, 7].map((unitNum) => {
                const unitMods = BRIDGES_MODULES.filter(
                  (m) => m.unit === unitNum
                );
                return (
                  <div
                    key={unitNum}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs"
                  >
                    <div className="px-6 pt-5 pb-3 flex flex-wrap items-baseline gap-2.5">
                      <span className="text-xl font-black text-blue-950">
                        Unit {unitNum}
                      </span>
                      <span className="text-sm sm:text-base font-medium text-slate-500">
                        {UNIT_TITLES[unitNum]}
                      </span>
                    </div>

                    <div className="relative px-4 pb-5 pt-2">
                      <div className="absolute inset-x-0 bottom-0 h-14 bg-[#F5EFE2] border-t border-[#EADFC9]" />

                      <div
                        className={`relative z-10 grid gap-4 text-center ${
                          unitMods.length >= 5
                            ? 'grid-cols-2 sm:grid-cols-5'
                            : unitMods.length === 3
                            ? 'grid-cols-1 sm:grid-cols-3'
                            : 'grid-cols-2 sm:grid-cols-4'
                        }`}
                      >
                        {unitMods.map((mod) => {
                          const sc = activeStudent.scores?.[mod.id]?.bestScore;
                          const stage = getPlantStageFromScore(sc);
                          const isMastered = stage === 'mastered';
                          return (
                            <div
                              key={mod.id}
                              className="flex flex-col items-center justify-end"
                            >
                              <GardenStageGraphic stage={stage} size="md" />
                              <div
                                className={`mt-2 text-xs sm:text-sm leading-tight px-1 ${
                                  isMastered
                                    ? 'font-black text-blue-950'
                                    : 'font-bold text-slate-600'
                                }`}
                              >
                                {mod.shortTitle}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ============================================================================
  // STUDENT SIGN-IN ROSTER SCREEN (OR CLEAN DISTRICT LAUNCH SCREEN)
  // ============================================================================
  const renderStudentLogin = () => {
    if (classrooms.length === 0) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-10">
          <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-lg p-8 sm:p-10 text-center">
            <div className="flex justify-center mb-4">
              <SchoolLogoBadge school="WRPS" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Official District Launch Ready
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-3">
              Welcome to 3rd Grade Math Garden &amp; PLC Data Wall
            </h1>
            <p className="text-slate-600 max-w-xl mx-auto text-sm sm:text-base leading-relaxed mb-6">
              All sample teachers and sample students have been removed.
              Teachers across{' '}
              <strong className="text-slate-800">
                Wisconsin Rapids Public Schools
              </strong>{' '}
              can set up their classroom below, choose their building, create a
              private 4-digit PIN, and paste their student roster.
            </p>

            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {DISTRICT_SCHOOLS.map((schoolName) => (
                <SchoolLogoBadge key={schoolName} school={schoolName} compact />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowNewClassModal(true)}
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-base shadow-md transition cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
              Teachers: Set Up First Classroom
            </button>

            <p className="text-xs text-slate-500 mt-5">
              Once a classroom is created, additional teachers can join anytime
              via{' '}
              <strong className="text-slate-700">
                Teacher Hub → Create Your Teacher Classroom
              </strong>
              , and students will only see their classroom roster.
            </p>
          </div>
        </div>
      );
    }

    if (!activeClassroom) return null;

    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3.5">
              <SchoolLogoBadge school={activeClassroom.school} />
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                  {activeClassroom.className}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                  Tap your name and animal buddy to open your Math Garden!
                </p>
              </div>
            </div>

            {!isStudentPortalLocked && classrooms.length > 1 && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-extrabold text-slate-500">
                  Classroom:
                </label>
                <select
                  value={activeClassroom.id}
                  onChange={(e) => setActiveClassId(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 font-extrabold text-xs sm:text-sm"
                >
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.school} — {c.teacherName}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 pt-6">
            {activeClassroom.students.map((stu) => {
              const buddy =
                STUDENT_BUDDIES[stu.buddyIdx % STUDENT_BUDDIES.length];
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => {
                    setActiveStudentId(stu.id);
                    setStudentTab('checkins');
                  }}
                  className="p-4 rounded-3xl border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 bg-white transition flex flex-col items-center text-center shadow-2xs cursor-pointer group"
                >
                  <div
                    className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-3xl mb-2.5 group-hover:scale-105 transition ${buddy.bg}`}
                  >
                    {buddy.emoji}
                  </div>
                  <span className="font-black text-base text-slate-900">
                    {stu.name}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 mt-0.5">
                    {buddy.label} Buddy
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // MODALS: TEACHER PIN LOCK & CREATE NEW TEACHER CLASSROOM
  // ============================================================================
  const renderPinLockModal = () => {
    if (!showPinModal) return null;
    const selectedTarget =
      classrooms.find((c) => c.id === pinTargetClassId) || activeClassroom;

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-7 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Teacher Hub Sign-In
                </h2>
                <p className="text-xs text-slate-500 font-semibold">
                  Enter your 4-digit classroom PIN
                </p>
              </div>
            </div>
            {selectedTarget && (
              <SchoolLogoBadge school={selectedTarget.school} compact />
            )}
          </div>

          <form onSubmit={handleUnlockTeacherHub} className="space-y-4">
            {!lockedClassParam && classrooms.length > 0 && (
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Select Your Classroom
                </label>
                <select
                  value={pinTargetClassId || activeClassId}
                  onChange={(e) => setPinTargetClassId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-sm"
                >
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.school} — {c.teacherName} ({c.className})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                4-Digit Teacher PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                placeholder="••••"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-indigo-600 focus:outline-none text-center text-2xl font-mono tracking-widest font-black"
              />
              {pinError && (
                <p className="text-xs font-extrabold text-rose-600 mt-1.5">
                  {pinError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs cursor-pointer"
              >
                Unlock My Hub
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold">
              New 3rd grade teacher?
            </span>
            <button
              type="button"
              onClick={() => {
                setShowPinModal(false);
                setShowNewClassModal(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" /> Create Your Teacher
              Classroom
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderNewClassModal = () => {
    if (!showNewClassModal) return null;

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 sm:p-7 shadow-xl space-y-4 my-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Set Up Your 3rd Grade Classroom
              </h2>
              <p className="text-xs text-slate-500 font-semibold">
                Wisconsin Rapids Public Schools • Bridges 3rd Grade
              </p>
            </div>
            <SchoolLogoBadge school={newSchool} />
          </div>

          <form onSubmit={handleCreateClassroom} className="space-y-3.5">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Elementary School
              </label>
              <select
                value={newSchool}
                onChange={(e) => setNewSchool(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-sm"
              >
                {DISTRICT_SCHOOLS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Teacher Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Mrs. Anderson"
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Private 4-Digit PIN
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="e.g., 2468"
                  value={newClassPin}
                  onChange={(e) =>
                    setNewClassPin(e.target.value.replace(/\D/g, ''))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Classroom Display Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Room 12 • 3rd Grade Math"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Paste Student First Names (one per line or comma-separated)
              </label>
              <textarea
                rows={4}
                placeholder={'Liam\nMaya\nNoah\nAva\nLucas'}
                value={newRosterText}
                onChange={(e) => setNewRosterText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>

            {newClassError && (
              <p className="text-xs font-extrabold text-rose-600">
                {newClassError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewClassModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs cursor-pointer"
              >
                Create Classroom &amp; Open Hub
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {renderTopHeader()}

      <main>
        {isTeacherUnlocked
          ? renderTeacherHub()
          : activeStudent
          ? renderStudentDashboard()
          : renderStudentLogin()}
      </main>

      {renderPinLockModal()}
      {renderNewClassModal()}
    </div>
  );
}
