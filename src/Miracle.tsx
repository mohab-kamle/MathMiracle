import { useState, useEffect, useMemo } from 'react';
import { Play, RotateCcw, Lock, CheckCircle2, XCircle, Info, BookOpen, Globe, Anchor, Scale, ArrowLeft, Dices, Scissors, Zap, Hash, Sparkles, Layers } from 'lucide-react';

// --- CONSTANTS & DATA ---

// The "Target" sums found in the actual Quran for the 57/57 even/odd groups
const GOLDEN_RATIO = 1.6180339887;

const LEVELS = [
  { id: 1, count: 4, name: "The Starter", description: "Try to balance 4 Surahs (2 Even / 2 Odd)." },
  { id: 2, count: 10, name: "The Novice", description: "Try to balance 10 Surahs (5 Even / 5 Odd)." },
  { id: 3, count: 40, name: "The Scholar", description: "Try to balance 40 Surahs (20 Even / 20 Odd)." },
  { id: 4, count: 80, name: "The Hafiz", description: "Try to balance 80 Surahs (40 Even / 40 Odd)." },
  { id: 5, count: 114, name: "The Miracle", description: "The Ultimate Challenge: 114 Surahs with Perfect Sums." }
];

// --- GROUP & GAME DEFINITIONS ---
export type GroupId = 'symmetry' | 'special_number';

export const GROUPS = [
  {
    id: 'symmetry' as const,
    title: 'Symmetry',
    subtitle: 'Group 1',
    description: 'Simulations focusing on Quranic structural and numerical symmetries.',
    icon: Scale,
    gradient: 'from-emerald-500 to-teal-600',
    border: 'border-emerald-200 hover:border-emerald-400',
    glow: 'hover:shadow-emerald-200/50',
    badge: '4 Games',
  },
  {
    id: 'special_number' as const,
    title: 'Special Number (6236)',
    subtitle: 'Group 2',
    description: 'Simulations focusing on the total Quranic verse count of 6236.',
    icon: Hash,
    gradient: 'from-amber-500 to-orange-600',
    border: 'border-amber-200 hover:border-amber-400',
    glow: 'hover:shadow-amber-200/50',
    badge: '3 Games',
  },
];

export const GAMES = [
  {
    id: 'game1' as const,
    groupId: 'symmetry' as GroupId,
    title: 'Even/Odd Symmetry',
    subtitle: 'Game 1',
    description: 'Generate random ayah, word, and letter counts and check if the sums of (Surah # + Value) split perfectly into even and odd — just like the real Quran.',
    icon: Scale,
    gradient: 'from-emerald-500 to-teal-600',
    border: 'border-emerald-200 hover:border-emerald-400',
    glow: 'hover:shadow-emerald-200/50',
  },
  {
    id: 'game2' as const,
    groupId: 'symmetry' as GroupId,
    title: 'Halving Symmetry',
    subtitle: 'Game 2',
    description: 'Generate random ayah counts for all 114 surahs, split them into two halves (1–57 & 58–114), and check if the count of even-ayah surahs is the same in both halves.',
    icon: Scissors,
    gradient: 'from-violet-500 to-purple-600',
    border: 'border-violet-200 hover:border-violet-400',
    glow: 'hover:shadow-violet-200/50',
  },
  {
    id: 'game3' as const,
    groupId: 'symmetry' as GroupId,
    title: 'Repeated / Non-Repeated Codes',
    subtitle: 'Game 3',
    description: 'Generate random ayahs and calculate codes. Check if the ratio of the sum of repeated codes to non-repeated codes is close to the Golden Ratio (1.618).',
    icon: Dices,
    gradient: 'from-orange-500 to-red-600',
    border: 'border-orange-200 hover:border-orange-400',
    glow: 'hover:shadow-orange-200/50',
  },
  {
    id: 'game4' as const,
    groupId: 'symmetry' as GroupId,
    title: 'The Primes Miracle',
    subtitle: 'Game 4',
    description: 'Check if the sum of prime ayah counts plus their corresponding nth primes equals the total number of ayahs.',
    icon: Dices,
    gradient: 'from-blue-500 to-indigo-600',
    border: 'border-blue-200 hover:border-blue-400',
    glow: 'hover:shadow-blue-200/50',
  },
  {
    id: 'game_6236_words' as const,
    groupId: 'special_number' as GroupId,
    title: 'Max/Min Words Sum to 6236',
    subtitle: 'Special 1',
    description: 'Generate random word counts for all 114 Surahs and test if (Max Word Surah Sum + Min Word Surah Sum) equals the total verse count 6236.',
    icon: Sparkles,
    gradient: 'from-amber-500 to-yellow-600',
    border: 'border-amber-200 hover:border-amber-400',
    glow: 'hover:shadow-amber-200/50',
  },
  {
    id: 'game_6236_primes' as const,
    groupId: 'special_number' as GroupId,
    title: 'Primes Target 6236',
    subtitle: 'Special 2',
    description: 'Generate random ayah counts for all 114 Surahs totaling 6236, and check if (Sum of Prime Ayahs + Sum of nth Primes) equals 6236.',
    icon: Hash,
    gradient: 'from-cyan-500 to-blue-600',
    border: 'border-cyan-200 hover:border-cyan-400',
    glow: 'hover:shadow-cyan-200/50',
  },
  {
    id: 'game_6236_ordering' as const,
    groupId: 'special_number' as GroupId,
    title: 'Ordering Sums: N in the Result',
    subtitle: 'Special 3',
    description: "Sum the orderings 1+2+...+n across a table of Surahs, add the prime index of that total, and test whether the table's own verse total N appears inside the result - anywhere (Easy) or in the middle (Hard). Run it on a realistic null, a flat null, or the real verse counts.",
    icon: Layers,
    gradient: 'from-fuchsia-500 to-purple-600',
    border: 'border-fuchsia-200 hover:border-fuchsia-400',
    glow: 'hover:shadow-fuchsia-200/50',
  },
];

export type GameId = typeof GAMES[number]['id'];

// --- Special 3: Ordering Sums (triangular numbers) ---
// The standard verse counts, whose total is exactly 6236.
const STANDARD_VERSE_COUNTS = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98,
  135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88,
  75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29,
  22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31,
  50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8,
  19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

const PRIME_INDEX_LIMIT = 2000000;

// Prime-counting table, built once on first use: table[t] = number of primes <= t.
// For a prime total, table[total] is exactly its prime index.
let primeCountTable: Int32Array | null = null;

function getPrimeCountTable(): Int32Array {
  if (primeCountTable) return primeCountTable;
  const composite = new Uint8Array(PRIME_INDEX_LIMIT + 1);
  composite[0] = 1;
  composite[1] = 1;
  for (let i = 2; i * i <= PRIME_INDEX_LIMIT; i++) {
    if (!composite[i]) {
      for (let j = i * i; j <= PRIME_INDEX_LIMIT; j += i) composite[j] = 1;
    }
  }
  const table = new Int32Array(PRIME_INDEX_LIMIT + 1);
  let seen = 0;
  for (let i = 1; i <= PRIME_INDEX_LIMIT; i++) {
    if (!composite[i]) seen++;
    table[i] = seen;
  }
  primeCountTable = table;
  return table;
}

function primeIndexOf(total: number): number {
  if (total <= 1) return 0;
  const table = getPrimeCountTable();
  if (total <= PRIME_INDEX_LIMIT) return table[total];
  // Safety net for a total above the sieve bound: count the rest in segments.
  let count = table[PRIME_INDEX_LIMIT];
  const basePrimes: number[] = [];
  for (let i = 2; i * i <= total; i++) if (isPrime(i)) basePrimes.push(i);
  const segmentSize = 1 << 20;
  for (let low = PRIME_INDEX_LIMIT + 1; low <= total; low += segmentSize) {
    const high = Math.min(low + segmentSize - 1, total);
    const marked = new Uint8Array(high - low + 1);
    for (const p of basePrimes) {
      const first = Math.max(p * p, Math.ceil(low / p) * p);
      for (let j = first; j <= high; j += p) marked[j - low] = 1;
    }
    for (let i = 0; i < marked.length; i++) if (!marked[i]) count++;
  }
  return count;
}

// Primality from the same table, so the gate and the prime index never disagree.
function isPrimeFromTable(total: number): boolean {
  if (total <= 1) return false;
  const table = getPrimeCountTable();
  if (total <= PRIME_INDEX_LIMIT) return table[total] !== table[total - 1];
  return isPrime(total);
}

// Where the table's own verse total (as a decimal string) sits inside the result's decimal
// string, or -1 when it is absent.
// easy: anywhere. hard: in the middle, meaning at least one digit before the match and
// at least one digit after it, so it is neither at the very start nor at the very end.
function findOrderingMatch(result: number, target: string, mode: OrderingMode): number {
  if (target.length === 0) return -1;
  const text = String(result);
  for (let i = text.indexOf(target); i !== -1; i = text.indexOf(target, i + 1)) {
    if (mode === 'easy') return i;
    if (i > 0 && i + target.length < text.length) return i;
  }
  return -1;
}

type OrderingMode = 'easy' | 'hard';
type OrderingGenerator = 'realistic' | 'flat';
type OrderingStats = { attempts: number; wins: number; losses: number; primeTotals: number };
type OrderingStatsTable = { realistic: Record<OrderingMode, OrderingStats>; flat: Record<OrderingMode, OrderingStats> };
type OrderingSummary = { verses: number; target: string; total: number; isPrimeTotal: boolean; primeIndex: number; result: number; matchIndex: number; source: OrderingGenerator | 'real' };

const emptyOrderingStats = (): OrderingStatsTable => ({
  realistic: {
    easy: { attempts: 0, wins: 0, losses: 0, primeTotals: 0 },
    hard: { attempts: 0, wins: 0, losses: 0, primeTotals: 0 },
  },
  flat: {
    easy: { attempts: 0, wins: 0, losses: 0, primeTotals: 0 },
    hard: { attempts: 0, wins: 0, losses: 0, primeTotals: 0 },
  },
});

// Rates measured offline with the same code paths this page runs.
const ORDERING_BASELINE = {
  realistic: { runs: 5000000, primes: 394835, easy: 171, hard: 115 },
  flat: { runs: 5000000, primes: 446771, easy: 0, hard: 0 },
};

function formatRate(wins: number, runs: number): string {
  if (runs === 0) return '0.000000%';
  return `${((wins / runs) * 100).toFixed(6)}% (${wins.toLocaleString()})`;
}

// Flat null: the Special 2 generator. Every surah starts at 1 verse and 6,122 verses are
// thrown at random bins, which forces an almost even spread across the 114 surahs.
function generateFlatTable(): number[] {
  const counts = new Array(114).fill(1);
  for (let i = 0; i < 6236 - 114; i++) counts[Math.floor(Math.random() * 114)]++;
  return counts;
}

// Realistic null: each surah draws its verse count from the real 114-count distribution
// (sampling with replacement), then random entries are nudged by one until the table
// totals exactly 6,236. Nothing about the ordering total or the target is constrained.
function generateRealisticTable(): number[] {
  const counts = new Array(114);
  for (let i = 0; i < 114; i++) counts[i] = STANDARD_VERSE_COUNTS[Math.floor(Math.random() * 114)];
  let total = 0;
  for (let i = 0; i < 114; i++) total += counts[i];
  while (total !== 6236) {
    const idx = Math.floor(Math.random() * 114);
    if (total > 6236) {
      if (counts[idx] <= 1) continue;
      counts[idx]--;
      total--;
    } else {
      counts[idx]++;
      total++;
    }
  }
  return counts;
}




function isPrime(num: number): boolean {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  let i = 5;
  while (i * i <= num) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
    i += 6;
  }
  return true;
}

const PRIMES: number[] = [];
let _num = 2;
while (PRIMES.length < 300) {
  if (isPrime(_num)) {
    PRIMES.push(_num);
  }
  _num++;
}

function getNthPrime(n: number): number {
  if (n <= 0) return 0;
  return PRIMES[n - 1] || 0;
}

function getGoldenRatioStats(a: number, b: number) {
  if (a === 0 || b === 0) {
    return { ratio: 0, difference: 0, isClose: false, valid: false };
  }

  const ratio1 = a / b;
  const ratio2 = b / a;

  const diff1 = Math.abs(ratio1 - GOLDEN_RATIO);
  const diff2 = Math.abs(ratio2 - GOLDEN_RATIO);

  const closestRatio = diff1 < diff2 ? ratio1 : ratio2;
  const closestDiff = Math.min(diff1, diff2);

  return {
    ratio: closestRatio,
    difference: closestDiff,
    isClose: closestRatio >= 1.5 && closestRatio <= 2.0,
    valid: true,
  };
}

// --- COMPONENT ---

export default function QuranSymmetryGame() {
  // --- Shared State ---
  const [activeTab, setActiveTab] = useState<'game' | 'miracles'>('game');
  const [selectedGroup, setSelectedGroup] = useState<GroupId | null>(null);
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);

  // --- Game 6236-1 (Words Sum) State ---
  const [g6236WordsAttempts, setG6236WordsAttempts] = useState(0);
  const [g6236WordsWins, setG6236WordsWins] = useState(0);
  const [g6236WordsLosses, setG6236WordsLosses] = useState(0);
  const [g6236WordsData, setG6236WordsData] = useState<Array<{ id: number, words: number, sum: number }>>([]);
  const [, setG6236WordsStatus] = useState<'idle' | 'success' | 'fail'>('idle');
  const [g6236WordsBatchSize, setG6236WordsBatchSize] = useState(1000);

  // --- Game 6236-2 (Primes Target 6236) State ---
  const [g6236PrimesAttempts, setG6236PrimesAttempts] = useState(0);
  const [g6236PrimesWins, setG6236PrimesWins] = useState(0);
  const [g6236PrimesLosses, setG6236PrimesLosses] = useState(0);
  const [g6236PrimesData, setG6236PrimesData] = useState<Array<{ id: number, ayahs: number, isPrimeAyahs: boolean, nthPrime: number }>>([]);
  const [, setG6236PrimesStatus] = useState<'idle' | 'success' | 'fail'>('idle');
  const [g6236PrimesBatchSize, setG6236PrimesBatchSize] = useState(1000);
  const [isG6236PrimesAutoRunning, setIsG6236PrimesAutoRunning] = useState(false);

  // --- Game 6236-3 (Ordering Sums Target 6236) State ---
  const [g6236OrderGenerator, setG6236OrderGenerator] = useState<OrderingGenerator>('realistic');
  const [g6236OrderMode, setG6236OrderMode] = useState<OrderingMode>('easy');
  const [g6236OrderStats, setG6236OrderStats] = useState<OrderingStatsTable>(() => emptyOrderingStats());
  const [g6236OrderData, setG6236OrderData] = useState<Array<{ id: number; ayahs: number; ordering: number }>>([]);
  const [g6236OrderSummary, setG6236OrderSummary] = useState<OrderingSummary | null>(null);
  const [g6236OrderBatchSize, setG6236OrderBatchSize] = useState(1000);
  const [isG6236OrderAutoRunning, setIsG6236OrderAutoRunning] = useState(false);

  // --- Game 1 State ---
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const [table1Data, setTable1Data] = useState<Array<{ id: number, ayahs: number, sum: number, isEvenAyahs: boolean, isEvenSum: boolean }>>([]);
  const [table2Data, setTable2Data] = useState<Array<{ id: number, words: number, sum: number, isEvenWords: boolean, isEvenSum: boolean }>>([]);
  const [table3Data, setTable3Data] = useState<Array<{ id: number, letters: number, sum: number, isEvenLetters: boolean, isEvenSum: boolean }>>([]);

  const [table1Win, setTable1Win] = useState(false);
  const [table2Win, setTable2Win] = useState(false);
  const [table3Win, setTable3Win] = useState(false);

  const [stats, setStats] = useState({ table1Rate: 0, table2Rate: 0, table3Rate: 0, combinedRate: 0 });

  // --- Game 2 State ---
  const [g2LevelIdx, setG2LevelIdx] = useState(0);
  const [g2Attempts, setG2Attempts] = useState(0);
  const [g2Wins, setG2Wins] = useState(0);
  const [g2Losses, setG2Losses] = useState(0);
  const [g2Data, setG2Data] = useState<Array<{ id: number, ayahs: number, isEvenAyahs: boolean }>>([]);
  const [g2Status, setG2Status] = useState<'idle' | 'success' | 'fail'>('idle');
  const [g2BatchSize, setG2BatchSize] = useState(1000);

  // --- Game 3 State ---
  const [g3LevelIdx, setG3LevelIdx] = useState(0);
  const [g3Attempts, setG3Attempts] = useState(0);
  const [g3Wins, setG3Wins] = useState(0);
  const [g3Losses, setG3Losses] = useState(0);
  const [g3Data, setG3Data] = useState<Array<{ id: number, ayahs: number, code: number, isRepeated: boolean }>>([]);
  const [g3Status, setG3Status] = useState<'idle' | 'success' | 'fail' | 'perfect'>('idle');
  const [g3BatchSize, setG3BatchSize] = useState(1000);
  const [g3BatchResults, setG3BatchResults] = useState<{A: number, B: number, ratio: number, success: boolean}[]>([]);
  const [isG3AutoRunning, setIsG3AutoRunning] = useState(false);


  // --- Game 4 State ---
  const [g4LevelIdx, setG4LevelIdx] = useState(0);
  const [isG4AutoRunning, setIsG4AutoRunning] = useState(false);
  const [g4Attempts, setG4Attempts] = useState(0);
  const [g4Wins, setG4Wins] = useState(0);
  const [g4Losses, setG4Losses] = useState(0);
  const [g4Data, setG4Data] = useState<Array<{ id: number, ayahs: number, isPrimeAyahs: boolean, nthPrime: number }>>([]);
  const [g4Status, setG4Status] = useState<'idle' | 'success' | 'fail'>('idle');
  const [g4BatchSize, setG4BatchSize] = useState(1000);



  // Reset game 1 when level changes
  useEffect(() => {
    resetLevel();
  }, [currentLevelIdx]);

  // Reset game 2 when level changes
  useEffect(() => {
    resetGame2();
  }, [g2LevelIdx]);

  const resetGame4 = () => {
    setG4Attempts(0);
    setG4Wins(0);
    setG4Losses(0);
    setG4Data([]);
    setG4Status('idle');
    setIsG4AutoRunning(false);
  };

  useEffect(() => {
    resetGame4();
  }, [g4LevelIdx]);

  // Auto-run effect for Game 3
  useEffect(() => {
    let timeoutId: number;
    if (isG3AutoRunning) {
      const runCycle = () => {
        runBatchGame3(100000);
        timeoutId = setTimeout(runCycle, 0) as unknown as number;
      };
      timeoutId = setTimeout(runCycle, 0) as unknown as number;
    }
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isG3AutoRunning, g3LevelIdx]); // Intentionally not including runBatchGame3 to avoid unnecessary re-renders

  // Auto-run effect for Game 4
  useEffect(() => {
    let timeoutId: number;
    if (isG4AutoRunning) {
      const runCycle = () => {
        runBatchGame4(100000);
        timeoutId = setTimeout(runCycle, 0) as unknown as number;
      };
      timeoutId = setTimeout(runCycle, 0) as unknown as number;
    }
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isG4AutoRunning, g4LevelIdx]); // Intentionally not including runBatchGame4 to avoid unnecessary re-renders

  // Reset when switching tabs
  const handleTabChange = (tab: 'game' | 'miracles') => {
    setActiveTab(tab);
    if (tab === 'game') {
      setSelectedGroup(null);
      setSelectedGame(null);
    }
  };

  // --- Game 1 Logic ---
  const resetLevel = () => {
    setAttempts(0);
    setTable1Win(false); setTable2Win(false); setTable3Win(false);
    setTable1Data([]); setTable2Data([]); setTable3Data([]);
  };

  const calculateProbabilities = (n: number) => {
    // Run a quick simulation to estimate probabilities
    const iterations = 10000;
    let t1Wins = 0;
    let t2Wins = 0;
    let t3Wins = 0;
    let allWins = 0;
    const target = n / 2;

    for (let i = 0; i < iterations; i++) {
      let t1AyahsEven = 0, t1SumEven = 0;
      let t2WordsEven = 0, t2SumEven = 0;
      let t3LettersEven = 0, t3SumEven = 0;

      for (let j = 1; j <= n; j++) {
        const a = Math.floor(Math.random() * 284) + 3;
        const w = Math.floor(Math.random() * (n * 100)) + 1;
        const l = Math.floor(Math.random() * (n * 500)) + 1;

        if (a % 2 === 0) t1AyahsEven++;
        if ((j + a) % 2 === 0) t1SumEven++;

        if (w % 2 === 0) t2WordsEven++;
        if ((j + w) % 2 === 0) t2SumEven++;

        if (l % 2 === 0) t3LettersEven++;
        if ((j + l) % 2 === 0) t3SumEven++;
      }

      const t1Win = t1AyahsEven === target || t1SumEven === target;
      const t2Win = t2WordsEven === target || t2SumEven === target;
      const t3Win = t3LettersEven === target || t3SumEven === target;

      if (t1Win) t1Wins++;
      if (t2Win) t2Wins++;
      if (t3Win) t3Wins++;
      if (t1Win && t2Win && t3Win) allWins++;
    }

    return {
      table1Rate: (t1Wins / iterations) * 100,
      table2Rate: (t2Wins / iterations) * 100,
      table3Rate: (t3Wins / iterations) * 100,
      combinedRate: (allWins / iterations) * 100
    };
  };

  useEffect(() => {
    // Calculate initial stats when level changes
    setStats(calculateProbabilities(LEVELS[currentLevelIdx].count));
  }, [currentLevelIdx]);

  const generateRandom = () => {
    setAttempts(prev => prev + 1);
    const n = LEVELS[currentLevelIdx].count;

    const newTable1 = Array.from({ length: n }, (_, i) => {
      const id = i + 1;
      const ayahs = Math.floor(Math.random() * 284) + 3;
      const sum = id + ayahs;
      return { id, ayahs, sum, isEvenAyahs: ayahs % 2 === 0, isEvenSum: sum % 2 === 0 };
    });

    const newTable2 = Array.from({ length: n }, (_, i) => {
      const id = i + 1;
      const words = Math.floor(Math.random() * (n * 100)) + 1;
      const sum = id + words;
      return { id, words, sum, isEvenWords: words % 2 === 0, isEvenSum: sum % 2 === 0 };
    });

    const newTable3 = Array.from({ length: n }, (_, i) => {
      const id = i + 1;
      const letters = Math.floor(Math.random() * (n * 500)) + 1;
      const sum = id + letters;
      return { id, letters, sum, isEvenLetters: letters % 2 === 0, isEvenSum: sum % 2 === 0 };
    });

    setTable1Data(newTable1);
    setTable2Data(newTable2);
    setTable3Data(newTable3);

    const target = n / 2;

    const t1AyahsEvenCount = newTable1.filter(d => d.isEvenAyahs).length;
    const t1SumEvenCount = newTable1.filter(d => d.isEvenSum).length;
    const isT1Win = t1AyahsEvenCount === target || t1SumEvenCount === target;

    const t2WordsEvenCount = newTable2.filter(d => d.isEvenWords).length;
    const t2SumEvenCount = newTable2.filter(d => d.isEvenSum).length;
    const isT2Win = t2WordsEvenCount === target || t2SumEvenCount === target;

    const t3LettersEvenCount = newTable3.filter(d => d.isEvenLetters).length;
    const t3SumEvenCount = newTable3.filter(d => d.isEvenSum).length;
    const isT3Win = t3LettersEvenCount === target || t3SumEvenCount === target;

    setTable1Win(isT1Win);
    setTable2Win(isT2Win);
    setTable3Win(isT3Win);
  };



  // --- Game 2 Logic ---
  const generateGame2 = () => {
    setG2Attempts(prev => prev + 1);
    const count = LEVELS[g2LevelIdx].count;
    const half = count / 2;
    const newData = Array.from({ length: count }, (_, i) => {
      const surahNum = i + 1;
      const randomAyahs = Math.floor(Math.random() * 284) + 3;
      return { id: surahNum, ayahs: randomAyahs, isEvenAyahs: randomAyahs % 2 === 0 };
    });
    setG2Data(newData);

    const firstHalf = newData.slice(0, half);
    const secondHalf = newData.slice(half);
    const evenInFirst = firstHalf.filter(d => d.isEvenAyahs).length;
    const evenInSecond = secondHalf.filter(d => d.isEvenAyahs).length;

    const isMatch = evenInFirst === evenInSecond;
    setG2Status(isMatch ? 'success' : 'fail');
    if (isMatch) {
      setG2Wins(prev => prev + 1);
    } else {
      setG2Losses(prev => prev + 1);
    }
  };

  const runBatchGame2 = () => {
    let batchWins = 0;
    let batchLosses = 0;
    const iterations = Math.max(1, Math.min(g2BatchSize, 100000));
    const count = LEVELS[g2LevelIdx].count;
    const half = count / 2;

    for (let i = 0; i < iterations; i++) {
      let evenInFirst = 0;
      let evenInSecond = 0;
      for (let s = 0; s < count; s++) {
        const randomAyahs = Math.floor(Math.random() * 284) + 3;
        const isEven = randomAyahs % 2 === 0;
        if (isEven) {
          if (s < half) evenInFirst++;
          else evenInSecond++;
        }
      }
      if (evenInFirst === evenInSecond) batchWins++;
      else batchLosses++;
    }

    setG2Attempts(prev => prev + iterations);
    setG2Wins(prev => prev + batchWins);
    setG2Losses(prev => prev + batchLosses);
    setG2Data([]);
    setG2Status('idle');
  };

  const resetGame2 = () => {
    setG2Attempts(0);
    setG2Wins(0);
    setG2Losses(0);
    setG2Data([]);
    setG2Status('idle');
  };

  const g2Count = LEVELS[g2LevelIdx].count;
  const g2Half = g2Count / 2;
  const g2FirstHalf = g2Data.slice(0, g2Half);
  const g2SecondHalf = g2Data.slice(g2Half);
  const g2EvenFirst = g2FirstHalf.filter(d => d.isEvenAyahs).length;
  const g2EvenSecond = g2SecondHalf.filter(d => d.isEvenAyahs).length;

  // --- Game 3 Logic ---
  const generateGame3 = () => {
    setG3Attempts(prev => prev + 1);
    const count = LEVELS[g3LevelIdx].count;

    // Generate codes
    const newData = Array.from({ length: count }, (_, i) => {
      const surahNum = i + 1;
      const randomAyahs = Math.floor(Math.random() * 284) + 3;
      const code = surahNum + randomAyahs;
      return { id: surahNum, ayahs: randomAyahs, code, isRepeated: false };
    });

    // Count frequencies
    const codeCounts: Record<number, number> = {};
    newData.forEach(d => {
      codeCounts[d.code] = (codeCounts[d.code] || 0) + 1;
    });

    // Classify as repeated or non-repeated
    let sumRepeated = 0;
    let sumNonRepeated = 0;
    newData.forEach(d => {
      if (codeCounts[d.code] > 1) {
        d.isRepeated = true;
        sumRepeated += d.code;
      } else {
        sumNonRepeated += d.code;
      }
    });

    setG3Data(newData);

    const stats = getGoldenRatioStats(sumRepeated, sumNonRepeated);
    const targetSurahsOrder = count * (count + 1) / 2;
    const targetTotalAyahs = newData.reduce((acc, curr) => acc + curr.ayahs, 0);

    const isPerfect = (sumRepeated === targetSurahsOrder && sumNonRepeated === targetTotalAyahs) ||
                      (sumRepeated === targetTotalAyahs && sumNonRepeated === targetSurahsOrder);

    if (isPerfect) {
      setG3Status('perfect');
    } else {
      setG3Status(stats.isClose ? 'success' : 'fail');
    }
  };

  const runBatchGame3 = (overrideIterations?: number) => {
    let batchWins = 0;
    let batchLosses = 0;
    const iterations = overrideIterations !== undefined ? overrideIterations : Math.max(1, Math.min(g3BatchSize, 100000));
    const count = LEVELS[g3LevelIdx].count;
    const batchResults = [];

    for (let i = 0; i < iterations; i++) {
      const codeCounts: Record<number, number> = {};
      const codes = [];
      for (let s = 0; s < count; s++) {
        const surahNum = s + 1;
        const randomAyahs = Math.floor(Math.random() * 284) + 3;
        const code = surahNum + randomAyahs;
        codes.push(code);
        codeCounts[code] = (codeCounts[code] || 0) + 1;
      }

      let sumRepeated = 0;
      let sumNonRepeated = 0;
      for (let j = 0; j < codes.length; j++) {
        const code = codes[j];
        if (codeCounts[code] > 1) {
          sumRepeated += code;
        } else {
          sumNonRepeated += code;
        }
      }
      const stats = getGoldenRatioStats(sumRepeated, sumNonRepeated);
      const success = stats.isClose;

      batchResults.push({
        A: sumRepeated,
        B: sumNonRepeated,
        ratio: stats.ratio,
        success
      });

      if (success) {
        batchWins++;
      } else {
        batchLosses++;
      }
    }

    setG3BatchResults(batchResults);
    setG3Attempts(prev => prev + iterations);
    setG3Wins(prev => prev + batchWins);
    setG3Losses(prev => prev + batchLosses);
  };

  const resetGame3 = () => {
    setG3Attempts(0);
    setG3Wins(0);
    setG3Losses(0);
    setG3Data([]);
    setG3Status('idle');
    setG3LevelIdx(0);
  };

  const g3Sums = useMemo(() => {
    let repeated = 0;
    let nonRepeated = 0;
    let even = 0;
    let odd = 0;
    g3Data.forEach(d => {
      if (d.isRepeated) repeated += d.code;
      else nonRepeated += d.code;

      if (d.code % 2 === 0) even += d.code;
      else odd += d.code;
    });
    return { repeated, nonRepeated, even, odd };
  }, [g3Data]);

  // --- RENDER ---



  // --- Game 6236-1 Logic (Max/Min Words Sum) ---
  const generateGame6236Words = () => {
    setG6236WordsAttempts(prev => prev + 1);
    const count = 114;
    const newData = Array.from({ length: count }, (_, i) => {
      const id = i + 1;
      const words = Math.floor(Math.random() * (count * 100)) + 1;
      const sum = id + words;
      return { id, words, sum };
    });
    setG6236WordsData(newData);

    let maxSurah = newData[0];
    let minSurah = newData[0];
    for (const item of newData) {
      if (item.words > maxSurah.words) maxSurah = item;
      if (item.words < minSurah.words) minSurah = item;
    }

    const combinedWordSum = maxSurah.sum + minSurah.sum;
    if (combinedWordSum === 6236) {
      setG6236WordsStatus('success');
      setG6236WordsWins(prev => prev + 1);
    } else {
      setG6236WordsStatus('fail');
      setG6236WordsLosses(prev => prev + 1);
    }
  };

  const runBatchGame6236Words = () => {
    let batchWins = 0;
    let batchLosses = 0;
    const iterations = Math.max(1, Math.min(g6236WordsBatchSize, 100000));
    const count = 114;

    for (let i = 0; i < iterations; i++) {
      let maxWords = -1;
      let maxSum = 0;
      let minWords = Infinity;
      let minSum = 0;

      for (let s = 1; s <= count; s++) {
        const words = Math.floor(Math.random() * (count * 100)) + 1;
        const sum = s + words;
        if (words > maxWords) {
          maxWords = words;
          maxSum = sum;
        }
        if (words < minWords) {
          minWords = words;
          minSum = sum;
        }
      }

      if (maxSum + minSum === 6236) {
        batchWins++;
      } else {
        batchLosses++;
      }
    }

    setG6236WordsAttempts(prev => prev + iterations);
    setG6236WordsWins(prev => prev + batchWins);
    setG6236WordsLosses(prev => prev + batchLosses);
  };

  const resetGame6236Words = () => {
    setG6236WordsAttempts(0);
    setG6236WordsWins(0);
    setG6236WordsLosses(0);
    setG6236WordsData([]);
    setG6236WordsStatus('idle');
  };

  // --- Game 6236-2 Logic (Primes Target 6236) ---
  const generateGame6236Primes = () => {
    setG6236PrimesAttempts(prev => prev + 1);
    const count = 114;

    const ayahsArr = new Array(count).fill(1);
    const remaining = 6236 - count;
    for (let i = 0; i < remaining; i++) {
      const idx = Math.floor(Math.random() * count);
      ayahsArr[idx]++;
    }

    const newData = ayahsArr.map((ayahs, i) => {
      const id = i + 1;
      const isPrimeAyahs = isPrime(ayahs);
      const nthPrime = isPrimeAyahs ? getNthPrime(ayahs) : 0;
      return { id, ayahs, isPrimeAyahs, nthPrime };
    });

    setG6236PrimesData(newData);

    let sumPrimeAyahs = 0;
    let sumNthPrimes = 0;
    newData.forEach(d => {
      if (d.isPrimeAyahs) {
        sumPrimeAyahs += d.ayahs;
        sumNthPrimes += d.nthPrime;
      }
    });

    if (sumPrimeAyahs + sumNthPrimes === 6236) {
      setG6236PrimesStatus('success');
      setG6236PrimesWins(prev => prev + 1);
    } else {
      setG6236PrimesStatus('fail');
      setG6236PrimesLosses(prev => prev + 1);
    }
  };

  const runBatchGame6236Primes = (overrideIterations?: number) => {
    let batchWins = 0;
    let batchLosses = 0;
    const iterations = overrideIterations !== undefined ? overrideIterations : Math.max(1, Math.min(g6236PrimesBatchSize, 100000));
    const count = 114;

    for (let iter = 0; iter < iterations; iter++) {
      const ayahsArr = new Array(count).fill(1);
      const remaining = 6236 - count;
      for (let i = 0; i < remaining; i++) {
        const idx = Math.floor(Math.random() * count);
        ayahsArr[idx]++;
      }

      let sumPrimeAyahs = 0;
      let sumNthPrimes = 0;

      for (let s = 0; s < count; s++) {
        const ayahs = ayahsArr[s];
        if (isPrime(ayahs)) {
          sumPrimeAyahs += ayahs;
          sumNthPrimes += getNthPrime(ayahs);
        }
      }

      if (sumPrimeAyahs + sumNthPrimes === 6236) {
        batchWins++;
      } else {
        batchLosses++;
      }
    }

    setG6236PrimesAttempts(prev => prev + iterations);
    setG6236PrimesWins(prev => prev + batchWins);
    setG6236PrimesLosses(prev => prev + batchLosses);
  };

  const resetGame6236Primes = () => {
    setG6236PrimesAttempts(0);
    setG6236PrimesWins(0);
    setG6236PrimesLosses(0);
    setG6236PrimesData([]);
    setG6236PrimesStatus('idle');
    setIsG6236PrimesAutoRunning(false);
  };

  useEffect(() => {
    let timeoutId: number;
    if (isG6236PrimesAutoRunning) {
      const runCycle = () => {
        runBatchGame6236Primes(100000);
        timeoutId = setTimeout(runCycle, 0) as unknown as number;
      };
      timeoutId = setTimeout(runCycle, 0) as unknown as number;
    }
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isG6236PrimesAutoRunning]);

  // --- Special 3 (Ordering Sums) Logic ---
  const summarizeOrderingTable = (counts: number[], mode: OrderingMode) => {
    let total = 0;
    let verses = 0;
    const rows = counts.map((ayahs, i) => {
      const ordering = (ayahs * (ayahs + 1)) / 2;
      total += ordering;
      verses += ayahs;
      return { id: i + 1, ayahs, ordering };
    });
    const target = String(verses);
    // Step 3: a composite ordering total fails before any match test.
    const isPrimeTotal = isPrimeFromTable(total);
    const primeIndex = isPrimeTotal ? primeIndexOf(total) : 0;
    const result = isPrimeTotal ? total + primeIndex : 0;
    const matchIndex = isPrimeTotal ? findOrderingMatch(result, target, mode) : -1;
    return { rows, verses, target, total, isPrimeTotal, primeIndex, result, matchIndex };
  };

  const generateGame6236Ordering = () => {
    const generator = g6236OrderGenerator;
    const mode = g6236OrderMode;
    const counts = generator === 'flat' ? generateFlatTable() : generateRealisticTable();
    const run = summarizeOrderingTable(counts, mode);
    const won = run.matchIndex !== -1;

    setG6236OrderData(run.rows);
    setG6236OrderSummary({ verses: run.verses, target: run.target, total: run.total, isPrimeTotal: run.isPrimeTotal, primeIndex: run.primeIndex, result: run.result, matchIndex: run.matchIndex, source: generator });
    setG6236OrderStats(prev => {
      const current = prev[generator][mode];
      return {
        ...prev,
        [generator]: {
          ...prev[generator],
          [mode]: {
            attempts: current.attempts + 1,
            wins: current.wins + (won ? 1 : 0),
            losses: current.losses + (won ? 0 : 1),
            primeTotals: current.primeTotals + (run.isPrimeTotal ? 1 : 0),
          },
        },
      };
    });
  };

  // The real table is a demonstration, not a random draw, so it never touches the counters.
  const loadRealVerseCounts = () => {
    const run = summarizeOrderingTable(STANDARD_VERSE_COUNTS.slice(), g6236OrderMode);
    setG6236OrderData(run.rows);
    setG6236OrderSummary({ verses: run.verses, target: run.target, total: run.total, isPrimeTotal: run.isPrimeTotal, primeIndex: run.primeIndex, result: run.result, matchIndex: run.matchIndex, source: 'real' });
  };

  const runBatchGame6236Ordering = (overrideIterations?: number) => {
    const generator = g6236OrderGenerator;
    const mode = g6236OrderMode;
    const iterations = overrideIterations !== undefined ? overrideIterations : Math.max(1, Math.min(g6236OrderBatchSize, 100000));
    const counts = new Array(114);
    let batchWins = 0;
    let batchPrimeTotals = 0;

    for (let iter = 0; iter < iterations; iter++) {
      if (generator === 'flat') {
        for (let i = 0; i < 114; i++) counts[i] = 1;
        for (let i = 0; i < 6236 - 114; i++) counts[Math.floor(Math.random() * 114)]++;
      } else {
        for (let i = 0; i < 114; i++) counts[i] = STANDARD_VERSE_COUNTS[Math.floor(Math.random() * 114)];
        let sum = 0;
        for (let i = 0; i < 114; i++) sum += counts[i];
        while (sum !== 6236) {
          const idx = Math.floor(Math.random() * 114);
          if (sum > 6236) {
            if (counts[idx] <= 1) continue;
            counts[idx]--;
            sum--;
          } else {
            counts[idx]++;
            sum++;
          }
        }
      }

      let total = 0;
      let verses = 0;
      for (let s = 0; s < 114; s++) {
        const n = counts[s];
        total += (n * (n + 1)) / 2;
        verses += n;
      }
      if (!isPrimeFromTable(total)) continue;
      batchPrimeTotals++;
      if (findOrderingMatch(total + primeIndexOf(total), String(verses), mode) !== -1) batchWins++;
    }

    setG6236OrderStats(prev => {
      const current = prev[generator][mode];
      return {
        ...prev,
        [generator]: {
          ...prev[generator],
          [mode]: {
            attempts: current.attempts + iterations,
            wins: current.wins + batchWins,
            losses: current.losses + (iterations - batchWins),
            primeTotals: current.primeTotals + batchPrimeTotals,
          },
        },
      };
    });
  };

  const resetGame6236Ordering = () => {
    setG6236OrderStats(emptyOrderingStats());
    setG6236OrderData([]);
    setG6236OrderSummary(null);
    setIsG6236OrderAutoRunning(false);
  };

  useEffect(() => {
    let timeoutId: number;
    if (isG6236OrderAutoRunning) {
      const runCycle = () => {
        runBatchGame6236Ordering(100000);
        timeoutId = setTimeout(runCycle, 0) as unknown as number;
      };
      timeoutId = setTimeout(runCycle, 0) as unknown as number;
    }
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isG6236OrderAutoRunning, g6236OrderGenerator, g6236OrderMode]);

  // --- Game 4 Logic ---
  const generateGame4 = () => {
    setG4Attempts(prev => prev + 1);

    const count = LEVELS[g4LevelIdx].count;
    let totalAyahs = 0;

    const newData = Array.from({ length: count }, (_, i) => {
      const surahNum = i + 1;
      const randomAyahs = Math.floor(Math.random() * 284) + 3;
      totalAyahs += randomAyahs;

      const isPrimeAyahs = isPrime(randomAyahs);
      const nthPrime = isPrimeAyahs ? getNthPrime(randomAyahs) : 0;

      return { id: surahNum, ayahs: randomAyahs, isPrimeAyahs, nthPrime };
    });

    setG4Data(newData);

    let sumPrimeAyahs = 0;
    let sumNthPrimes = 0;

    newData.forEach(d => {
      if (d.isPrimeAyahs) {
        sumPrimeAyahs += d.ayahs;
        sumNthPrimes += d.nthPrime;
      }
    });

    const totalPrimesSum = sumPrimeAyahs + sumNthPrimes;

    if (totalPrimesSum === totalAyahs) {
      setG4Status('success');
      setG4Wins(prev => prev + 1);
    } else {
      setG4Status('fail');
      setG4Losses(prev => prev + 1);
    }
  };

  const runBatchGame4 = (overrideIterations?: number) => {
    let batchWins = 0;
    let batchLosses = 0;
    const iterations = overrideIterations !== undefined ? overrideIterations : Math.max(1, Math.min(g4BatchSize, 100000));
    const count = LEVELS[g4LevelIdx].count;

    for (let i = 0; i < iterations; i++) {
      let totalAyahs = 0;
      let sumPrimeAyahs = 0;
      let sumNthPrimes = 0;

      for (let s = 0; s < count; s++) {
        const randomAyahs = Math.floor(Math.random() * 284) + 3;
        totalAyahs += randomAyahs;

        if (isPrime(randomAyahs)) {
          sumPrimeAyahs += randomAyahs;
          sumNthPrimes += getNthPrime(randomAyahs);
        }
      }

      const totalPrimesSum = sumPrimeAyahs + sumNthPrimes;
      if (totalPrimesSum === totalAyahs) {
        batchWins++;
      } else {
        batchLosses++;
      }
    }

    setG4Wins(prev => prev + batchWins);
    setG4Losses(prev => prev + batchLosses);
    setG4Attempts(prev => prev + iterations);
  };

    const renderGroupHub = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Choose a Chapter</h2>
        <p className="text-slate-500 text-sm max-w-lg mx-auto">
          Explore Quranic numerical miracles organized by thematic groups and mathematical chapters.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {GROUPS.map((group) => {
          const Icon = group.icon;
          return (
            <button
              key={group.id}
              onClick={() => setSelectedGroup(group.id as GroupId)}
              className={`group relative bg-white rounded-2xl shadow-md overflow-hidden border-2 ${group.border} text-left transition-all duration-300 hover:shadow-xl ${group.glow} hover:-translate-y-1`}
            >
              <div className={`h-2 bg-gradient-to-r ${group.gradient}`} />

              <div className="p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${group.gradient}`}>
                    <Layers className="w-3.5 h-3.5" />
                    {group.subtitle}
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">
                    {group.badge}
                  </span>
                </div>

                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${group.gradient} text-white shadow-lg`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 group-hover:text-slate-900 transition-colors">
                    {group.title}
                  </h3>
                </div>

                <p className="text-slate-500 text-sm leading-relaxed">
                  {group.description}
                </p>

                <div className={`mt-6 inline-flex items-center gap-2 text-sm font-semibold bg-gradient-to-r ${group.gradient} bg-clip-text text-transparent`}>
                  Explore Games
                  <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderGameHub = () => {
    const activeGroupObj = GROUPS.find(g => g.id === selectedGroup);
    const filteredGames = GAMES.filter(g => g.groupId === selectedGroup);

    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <button
            onClick={() => setSelectedGroup(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Chapters
          </button>

          {activeGroupObj && (
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span>Chapter:</span>
              <span className="text-slate-700">{activeGroupObj.title}</span>
            </div>
          )}
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            {activeGroupObj ? activeGroupObj.title : 'Choose a Simulation'}
          </h2>
          <p className="text-slate-500 text-sm max-w-lg mx-auto">
            {activeGroupObj ? activeGroupObj.description : 'Select a game from this chapter to run randomized simulations.'}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filteredGames.map((game) => {
            const Icon = game.icon;
            return (
              <button
                key={game.id}
                onClick={() => setSelectedGame(game.id as GameId)}
                className={`group relative bg-white rounded-2xl shadow-md overflow-hidden border-2 ${game.border} text-left transition-all duration-300 hover:shadow-xl ${game.glow} hover:-translate-y-1`}
              >
                <div className={`h-2 bg-gradient-to-r ${game.gradient}`} />

                <div className="p-8">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${game.gradient} mb-4`}>
                    <Dices className="w-3 h-3" />
                    {game.subtitle}
                  </div>

                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${game.gradient} text-white shadow-lg`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 group-hover:text-slate-900 transition-colors">
                      {game.title}
                    </h3>
                  </div>

                  <p className="text-slate-500 text-sm leading-relaxed">
                    {game.description}
                  </p>

                  <div className={`mt-6 inline-flex items-center gap-2 text-sm font-semibold bg-gradient-to-r ${game.gradient} bg-clip-text text-transparent`}>
                    Play Now
                    <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderBackButton = () => (
    <button
      onClick={() => setSelectedGame(null)}
      className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700 transition-colors mb-6 group"
    >
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
      Back to Group Games
    </button>
  );

  const renderGame1 = () => {
    const table2SubCheck = table2Data.length > 0 && table1Data.length > 0 ? (() => {
      let maxWordSurah = table2Data[0];
      let minWordSurah = table2Data[0];

      for (const item of table2Data) {
        if (item.words > maxWordSurah.words) {
          maxWordSurah = item;
        }
        if (item.words < minWordSurah.words) {
          minWordSurah = item;
        }
      }

      const maxSum = maxWordSurah.id + maxWordSurah.words;
      const minSum = minWordSurah.id + minWordSurah.words;
      const combinedWordSum = maxSum + minSum;
      const totalAyahs = table1Data.reduce((acc, curr) => acc + curr.ayahs, 0);
      const isMatch = combinedWordSum === totalAyahs;

      return {
        maxWordSurah,
        minWordSurah,
        maxSum,
        minSum,
        combinedWordSum,
        totalAyahs,
        isMatch,
      };
    })() : null;

    return (
      <div className="space-y-8">
        {renderBackButton()}

        {/* Level Selector */}
        <div className="flex flex-wrap gap-4 justify-center">
          {LEVELS.map((lvl, idx) => (
            <button
              key={lvl.id}
              onClick={() => setCurrentLevelIdx(idx)}
              disabled={idx > currentLevelIdx && idx > 0 && false}
              className={`relative flex flex-col items-center p-4 rounded-xl border-2 w-40 transition-all
                ${currentLevelIdx === idx
                  ? 'border-emerald-600 bg-emerald-50 scale-105 shadow-md'
                  : 'border-slate-200 bg-white hover:border-emerald-300 text-slate-400 hover:text-slate-600'}`}
            >
              <span className="text-sm uppercase font-bold tracking-wider mb-1">Level {lvl.id}</span>
              <span className="text-2xl font-black">{lvl.count}</span>
              <span className="text-xs">Surahs</span>
              {idx > currentLevelIdx + 1 && <Lock className="absolute top-2 right-2 w-4 h-4 opacity-50" />}
            </button>
          ))}
        </div>

        {/* Game Board */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="p-8 text-center bg-slate-900 text-white">
            <h2 className="text-2xl font-bold mb-2">{LEVELS[currentLevelIdx].name}</h2>
            <p className="text-slate-300 max-w-2xl mx-auto">{LEVELS[currentLevelIdx].description}</p>

            <div className="mt-6 flex flex-col md:flex-row items-center justify-center gap-6">
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
                <div className="text-xs uppercase tracking-widest text-slate-400 mb-1">Target Split</div>
                <div className="text-2xl font-mono font-bold text-white">
                  {LEVELS[currentLevelIdx].count / 2} / {LEVELS[currentLevelIdx].count / 2}
                </div>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center text-sm">
                <div className="text-xs uppercase text-slate-400 mb-1">Estimated Probabilities</div>
                <div className="flex gap-3 font-mono text-emerald-400 text-xs sm:text-sm">
                  <span>T1: {stats.table1Rate.toFixed(1)}%</span>
                  <span>T2: {stats.table2Rate.toFixed(1)}%</span>
                  <span>T3: {stats.table3Rate.toFixed(1)}%</span>
                  <span className="text-yellow-400">All: {stats.combinedRate.toFixed(1)}%</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={generateRandom}
                className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-emerald-600 font-lg rounded-full hover:bg-emerald-500 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600"
              >
                <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                Generate Random Tables
              </button>
              <p className="mt-4 text-xs text-slate-500">Attempt #{attempts}</p>
            </div>
          </div>

          {/* Status Message */}
          {(attempts > 0) && (
            <div className={`p-4 text-center border-b ${(table1Win && table2Win && table3Win) ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : (table1Win || table2Win || table3Win) ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-rose-50 text-rose-800 border-rose-200'}`}>
              <div className="flex items-center justify-center gap-2 font-bold">
                {(table1Win && table2Win && table3Win) ? <CheckCircle2 className="w-6 h-6" /> : (table1Win || table2Win || table3Win) ? <Info className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                <span>
                  {(table1Win && table2Win && table3Win) ? "SUBHANALLAH! All 3 Tables achieved perfect symmetry simultaneously!" : (table1Win || table2Win || table3Win) ? "Partial Match! At least one table achieved perfect symmetry." : "Imbalance Detected. None of the tables reached perfect symmetry."}
                </span>
              </div>
            </div>
          )}

          {/* Visualization Grid */}
          <div className="p-6 bg-slate-50">
            {table1Data.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-slate-400 py-12">
                <RotateCcw className="w-12 h-12 mb-4 opacity-20" />
                <p>Press Generate to create random sets of Ayahs, Words, and Letters</p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Table 1 */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-slate-700">Table 1: Ayahs</h3>
                    <div className={`px-3 py-1 text-xs font-bold rounded-full ${table1Win ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {table1Win ? 'SUCCESS' : 'FAIL'}
                    </div>
                  </div>
                  <div className="flex gap-4 mb-4 text-sm text-slate-600 bg-white p-3 rounded-lg border border-slate-200">
                    <div className="flex-1">
                      <span className="block text-xs uppercase text-slate-400">Ayahs Split</span>
                      <span className="font-bold">{table1Data.filter(d => d.isEvenAyahs).length}E / {table1Data.filter(d => !d.isEvenAyahs).length}O</span>
                    </div>
                    <div className="w-px bg-slate-200"></div>
                    <div className="flex-1">
                      <span className="block text-xs uppercase text-slate-400">Sum Split</span>
                      <span className="font-bold">{table1Data.filter(d => d.isEvenSum).length}E / {table1Data.filter(d => !d.isEvenSum).length}O</span>
                    </div>
                  </div>
                  <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-200 shadow-inner">
                    <table className="w-full text-xs text-left bg-white">
                      <thead className="bg-slate-100 sticky top-0">
                        <tr>
                          <th className="p-2 font-semibold">Surah</th>
                          <th className="p-2 font-semibold text-right">Ayahs</th>
                          <th className="p-2 font-semibold text-right">Sum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {table1Data.map(d => (
                          <tr key={d.id} className="hover:bg-slate-50">
                            <td className="p-2 font-medium">#{d.id}</td>
                            <td className={`p-2 text-right ${d.isEvenAyahs ? 'text-blue-600' : 'text-orange-600'}`}>{d.ayahs}</td>
                            <td className={`p-2 text-right font-bold ${d.isEvenSum ? 'text-blue-600' : 'text-orange-600'}`}>{d.sum}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Table 2 */}
                <div className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg text-slate-700">Table 2: Words</h3>
                      <div className={`px-3 py-1 text-xs font-bold rounded-full ${table2Win ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {table2Win ? 'SUCCESS' : 'FAIL'}
                      </div>
                    </div>
                    <div className="flex gap-4 mb-4 text-sm text-slate-600 bg-white p-3 rounded-lg border border-slate-200">
                      <div className="flex-1">
                        <span className="block text-xs uppercase text-slate-400">Words Split</span>
                        <span className="font-bold">{table2Data.filter(d => d.isEvenWords).length}E / {table2Data.filter(d => !d.isEvenWords).length}O</span>
                      </div>
                      <div className="w-px bg-slate-200"></div>
                      <div className="flex-1">
                        <span className="block text-xs uppercase text-slate-400">Sum Split</span>
                        <span className="font-bold">{table2Data.filter(d => d.isEvenSum).length}E / {table2Data.filter(d => !d.isEvenSum).length}O</span>
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-200 shadow-inner">
                      <table className="w-full text-xs text-left bg-white">
                        <thead className="bg-slate-100 sticky top-0">
                          <tr>
                            <th className="p-2 font-semibold">Surah</th>
                            <th className="p-2 font-semibold text-right">Words</th>
                            <th className="p-2 font-semibold text-right">Sum</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {table2Data.map(d => (
                            <tr key={d.id} className="hover:bg-slate-50">
                              <td className="p-2 font-medium">#{d.id}</td>
                              <td className={`p-2 text-right ${d.isEvenWords ? 'text-purple-600' : 'text-pink-600'}`}>{d.words}</td>
                              <td className={`p-2 text-right font-bold ${d.isEvenSum ? 'text-purple-600' : 'text-pink-600'}`}>{d.sum}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Table 2 Sub-Check */}
                  {table2SubCheck && (
                    <div className="mt-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-xs text-slate-700 space-y-2">
                      <div className="flex items-center justify-between font-bold border-b pb-2 text-slate-800">
                        <span>Table 2 Sub-Check (Max/Min Words Sum)</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${table2SubCheck.isMatch ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {table2SubCheck.isMatch ? 'MATCH' : 'NO MATCH'}
                        </span>
                      </div>
                      <div className="space-y-1 text-slate-600">
                        <div className="flex justify-between items-center">
                          <span>Max Words (Surah #{table2SubCheck.maxWordSurah.id}):</span>
                          <span className="font-mono">{table2SubCheck.maxWordSurah.id} + {table2SubCheck.maxWordSurah.words.toLocaleString()} = <strong>{table2SubCheck.maxSum.toLocaleString()}</strong></span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Min Words (Surah #{table2SubCheck.minWordSurah.id}):</span>
                          <span className="font-mono">{table2SubCheck.minWordSurah.id} + {table2SubCheck.minWordSurah.words.toLocaleString()} = <strong>{table2SubCheck.minSum.toLocaleString()}</strong></span>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-slate-100 font-bold text-slate-800">
                          <span>Combined Words Sum:</span>
                          <span className="font-mono text-purple-700">{table2SubCheck.combinedWordSum.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center font-bold text-slate-800">
                          <span>Total Ayahs (Table 1):</span>
                          <span className="font-mono text-blue-700">{table2SubCheck.totalAyahs.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Table 3 */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-slate-700">Table 3: Letters</h3>
                    <div className={`px-3 py-1 text-xs font-bold rounded-full ${table3Win ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {table3Win ? 'SUCCESS' : 'FAIL'}
                    </div>
                  </div>
                  <div className="flex gap-4 mb-4 text-sm text-slate-600 bg-white p-3 rounded-lg border border-slate-200">
                    <div className="flex-1">
                      <span className="block text-xs uppercase text-slate-400">Letters Split</span>
                      <span className="font-bold">{table3Data.filter(d => d.isEvenLetters).length}E / {table3Data.filter(d => !d.isEvenLetters).length}O</span>
                    </div>
                    <div className="w-px bg-slate-200"></div>
                    <div className="flex-1">
                      <span className="block text-xs uppercase text-slate-400">Sum Split</span>
                      <span className="font-bold">{table3Data.filter(d => d.isEvenSum).length}E / {table3Data.filter(d => !d.isEvenSum).length}O</span>
                    </div>
                  </div>
                  <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-200 shadow-inner">
                    <table className="w-full text-xs text-left bg-white">
                      <thead className="bg-slate-100 sticky top-0">
                        <tr>
                          <th className="p-2 font-semibold">Surah</th>
                          <th className="p-2 font-semibold text-right">Letters</th>
                          <th className="p-2 font-semibold text-right">Sum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {table3Data.map(d => (
                          <tr key={d.id} className="hover:bg-slate-50">
                            <td className="p-2 font-medium">#{d.id}</td>
                            <td className={`p-2 text-right ${d.isEvenLetters ? 'text-teal-600' : 'text-indigo-600'}`}>{d.letters}</td>
                            <td className={`p-2 text-right font-bold ${d.isEvenSum ? 'text-teal-600' : 'text-indigo-600'}`}>{d.sum}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Explanation Block */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-emerald-600" />
            How this proves design
          </h3>
          <ul className="space-y-3 text-slate-600 text-sm">
            <li className="flex gap-3">
              <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">1</div>
              <p>In the real Quran, there are 114 Surahs. The "Sum" is calculated by adding the Surah Number + Number of Ayahs / Words / Letters.</p>
            </li>
            <li className="flex gap-3">
              <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">2</div>
              <p>Remarkably, exactly <strong>half</strong> the sums are Even, and <strong>half</strong> are Odd across Ayahs, Words, and Letters (range up to 500x words range).</p>
            </li>
            <li className="flex gap-3">
              <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">3</div>
              <p><strong>Table 2 Sub-Check:</strong> In the Quran, adding (Surah # + Words) for the surah with the maximum words (Surah 2: 2 + 6116 = 6118) and the surah with the minimum words (Surah 108: 108 + 10 = 118) gives 6118 + 118 = <strong>6236</strong>, which equals the total number of ayahs in the entire Quran!</p>
            </li>
            <li className="flex gap-3">
              <div className="bg-emerald-100 text-emerald-800 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">!</div>
              <p>As you can see, while you might occasionally hit the perfect split by luck, matching all 3 tables and sub-checks to the Divine Design is statistically virtually impossible.</p>
            </li>
          </ul>
        </div>
      </div>
    );
  };


  const renderGame3 = () => {
    const ratio = g3Sums.nonRepeated !== 0 ? (g3Sums.repeated / g3Sums.nonRepeated).toFixed(3) : '0';

    const repStats = getGoldenRatioStats(g3Sums.repeated, g3Sums.nonRepeated);
    const evenOddStats = getGoldenRatioStats(g3Sums.even, g3Sums.odd);

    return (
      <div className="space-y-8">
        {renderBackButton()}

        {/* Game Board */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="p-8 text-center bg-gradient-to-br from-orange-600 to-red-700 text-white">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white bg-white/20 mb-4">
              <Dices className="w-3 h-3" />
              Game 3
            </div>
            <h2 className="text-2xl font-bold mb-2">Repeated / Non-Repeated Codes</h2>
            <p className="text-orange-200 max-w-2xl mx-auto text-sm">
              Generate random ayahs. Compute (Surah + Ayahs) = Code. Sum all repeated codes (A) and non-repeated codes (B). Win if the closest ratio is ≈ Golden Ratio (tolerance up to 2.0).
            </p>

            {/* Scoreboard */}
            <div className="mt-8 flex justify-center items-center gap-8">
              <div className="text-center">
                <div className="text-xs uppercase tracking-widest text-orange-300 mb-1">Repeated (A)</div>
                <div className="text-2xl font-mono font-bold text-white">
                  {g3Data.length > 0 ? g3Sums.repeated : '—'}
                </div>
              </div>

              <div className="flex flex-col items-center gap-1">
                <div className={`w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center ${g3Status === 'idle' ? 'border-orange-500 text-orange-300' :
                  (g3Status === 'success' || g3Status === 'perfect') ? 'border-green-400 text-green-400 bg-green-400/10' :
                    'border-red-400 text-red-400 bg-red-400/10'
                  }`}>
                  <div className="text-lg font-bold">
                    {g3Data.length > 0 ? (`${ratio}`) : 'A/B'}
                  </div>
                  <div className="text-[9px] uppercase tracking-wider opacity-80 mt-0.5 font-bold">
                    Target 1.618
                  </div>
                </div>
                {g3Status !== 'idle' && (
                  <span className={`text-xs font-bold ${(g3Status === 'success' || g3Status === 'perfect') ? 'text-green-400' : 'text-red-400'}`}>
                    {(g3Status === 'success' || g3Status === 'perfect') ? 'WIN' : 'FAIL'}
                  </span>
                )}
              </div>

              <div className="text-center">
                <div className="text-xs uppercase tracking-widest text-orange-300 mb-1">Non-Repeated (B)</div>
                <div className="text-2xl font-mono font-bold text-white">
                  {g3Data.length > 0 ? g3Sums.nonRepeated : '—'}
                </div>
              </div>
            </div>

            {/* Divine Design Verification Display */}
            {g3Data.length > 0 && (
              <div className="mt-8 bg-black/20 p-4 rounded-lg inline-block border border-orange-500/30 text-left">
                <h3 className="text-orange-400 text-sm font-bold uppercase tracking-wider mb-3 text-center">Divine Design Verification</h3>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <div className="text-xs text-orange-300/70">Repeated (A)</div>
                    <div className="font-mono text-xl flex items-center gap-2">
                      {g3Sums.repeated}
                      {(g3Sums.repeated === (LEVELS[g3LevelIdx].count * (LEVELS[g3LevelIdx].count + 1) / 2) || g3Sums.repeated === g3Data.reduce((a, b) => a + b.ayahs, 0))
                        ? <CheckCircle2 className="text-green-400 w-5 h-5" />
                        : <span className="text-red-400 text-xs">(Targets: {LEVELS[g3LevelIdx].count * (LEVELS[g3LevelIdx].count + 1) / 2} or {g3Data.reduce((a, b) => a + b.ayahs, 0)})</span>}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-orange-300/70">Non-Repeated (B)</div>
                    <div className="font-mono text-xl flex items-center gap-2">
                      {g3Sums.nonRepeated}
                      {(g3Sums.nonRepeated === (LEVELS[g3LevelIdx].count * (LEVELS[g3LevelIdx].count + 1) / 2) || g3Sums.nonRepeated === g3Data.reduce((a, b) => a + b.ayahs, 0))
                        ? <CheckCircle2 className="text-green-400 w-5 h-5" />
                        : <span className="text-red-400 text-xs">(Targets: {LEVELS[g3LevelIdx].count * (LEVELS[g3LevelIdx].count + 1) / 2} or {g3Data.reduce((a, b) => a + b.ayahs, 0)})</span>}
                    </div>
                  </div>
                </div>
                {g3Status === 'perfect' && (
                  <div className="mt-4 p-2 bg-green-500/20 text-green-400 border border-green-500/30 rounded text-center font-bold">
                    <CheckCircle2 className="inline w-5 h-5 mr-2" />
                    SUBHANALLAH! Impossible Match Found!
                  </div>
                )}
              </div>
            )}

            {/* Golden Ratio Check */}
            {g3Data.length > 0 && (
              <div className="mt-8 bg-white/10 rounded-xl p-6 border border-white/20 text-left">
                <h3 className="text-lg font-bold mb-4 border-b border-white/20 pb-2">Golden Ratio Check</h3>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Even vs Odd */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-orange-200">Even vs. Odd</h4>
                    <ul className="text-sm space-y-1">
                      <li><span className="opacity-70">Even sum:</span> {g3Sums.even}</li>
                      <li><span className="opacity-70">Odd sum:</span> {g3Sums.odd}</li>
                      {evenOddStats.valid ? (
                        <>
                          <li><span className="opacity-70">Even / Odd:</span> {(g3Sums.even / g3Sums.odd).toFixed(4)}</li>
                          <li><span className="opacity-70">Odd / Even:</span> {(g3Sums.odd / g3Sums.even).toFixed(4)}</li>
                          <li><span className="opacity-70">Closest ratio to φ:</span> {evenOddStats.ratio.toFixed(4)}</li>
                          <li><span className="opacity-70">Difference from φ:</span> {evenOddStats.difference.toFixed(4)}</li>
                          <li className={`font-bold mt-2 ${evenOddStats.isClose ? 'text-green-400' : 'text-red-400'}`}>
                            {evenOddStats.isClose ? "Close to the Golden Ratio" : "Not close to the Golden Ratio"}
                          </li>
                        </>
                      ) : (
                        <li className="text-red-400 font-bold">Invalid Ratio</li>
                      )}
                    </ul>
                  </div>

                  {/* Repeated vs Non-Repeated */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-orange-200">Repeated vs. Non-Repeated</h4>
                    <ul className="text-sm space-y-1">
                      <li><span className="opacity-70">Repeated sum:</span> {g3Sums.repeated}</li>
                      <li><span className="opacity-70">Non-repeated sum:</span> {g3Sums.nonRepeated}</li>
                      {repStats.valid ? (
                        <>
                          <li><span className="opacity-70">Repeated / Non-Repeated:</span> {(g3Sums.repeated / g3Sums.nonRepeated).toFixed(4)}</li>
                          <li><span className="opacity-70">Non-repeated / Repeated:</span> {(g3Sums.nonRepeated / g3Sums.repeated).toFixed(4)}</li>
                          <li><span className="opacity-70">Closest ratio to φ:</span> {repStats.ratio.toFixed(4)}</li>
                          <li><span className="opacity-70">Difference from φ:</span> {repStats.difference.toFixed(4)}</li>
                          <li className={`font-bold mt-2 ${repStats.isClose ? 'text-green-400' : 'text-red-400'}`}>
                            {repStats.isClose ? "Close to the Golden Ratio" : "Not close to the Golden Ratio"}
                          </li>
                        </>
                      ) : (
                        <li className="text-red-400 font-bold">Invalid Ratio</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                onClick={generateGame3}
                className="px-6 py-3 bg-white text-orange-700 rounded-xl font-bold shadow-lg hover:bg-orange-50 hover:scale-105 active:scale-95 transition flex items-center gap-2"
              >
                <Play className="w-5 h-5" />
                Generate Level {g3LevelIdx + 1} ({LEVELS[g3LevelIdx].count} Surahs)
              </button>
            </div>
            {g3Status !== 'idle' && (
              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => {
                    if (g3LevelIdx < LEVELS.length - 1) {
                      setG3LevelIdx(prev => prev + 1);
                      setG3Status('idle');
                      setG3Data([]);
                    } else {
                      resetGame3();
                    }
                  }}
                  className="px-6 py-2 bg-orange-800 text-white rounded-lg font-bold shadow hover:bg-orange-900 active:scale-95 transition"
                >
                  {g3LevelIdx < LEVELS.length - 1 ? `Next Level (${g3LevelIdx + 2}/${LEVELS.length})` : 'Restart Game 3'}
                </button>
              </div>
            )}
          </div>

          {/* Batch Mode Panel */}
          <div className="bg-slate-50 border-t border-slate-200 p-6">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-800">Batch Automation</h3>
                  <p className="text-xs text-slate-500">Run thousands of randomized iterations instantly.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-600">Batches:</span>
                  <select
                    value={g3BatchSize}
                    onChange={(e) => setG3BatchSize(Number(e.target.value))}
                    className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value={10}>10</option>
                    <option value={100}>100</option>
                    <option value={1000}>1,000</option>
                    <option value={10000}>10,000</option>
                    <option value={100000}>100,000</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex gap-4">
                  <button
                    onClick={() => runBatchGame3()}
                    className="flex-1 py-2.5 bg-slate-800 text-white rounded-lg font-bold hover:bg-slate-700 active:scale-[0.98] transition flex items-center justify-center gap-2"
                    disabled={isG3AutoRunning}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Run {g3BatchSize.toLocaleString()} Iterations
                  </button>
                  <button
                    onClick={() => setIsG3AutoRunning(!isG3AutoRunning)}
                    className={`flex-1 py-2.5 text-white rounded-lg font-bold active:scale-[0.98] transition flex items-center justify-center gap-2 ${
                      isG3AutoRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    {isG3AutoRunning ? 'Stop Infinite' : 'Start Infinite (100k)'}
                  </button>
                </div>
                {(g3Attempts > 0 || g3Wins > 0 || g3Losses > 0) && (
                  <div className="flex justify-center">
                    <button
                      onClick={resetGame3}
                      className="px-4 py-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-lg font-medium transition w-full"
                    >
                      Reset Stats
                    </button>
                  </div>
                )}
              </div>

              {/* Batch Stats */}
              {(g3Attempts > 0 || g3Wins > 0 || g3Losses > 0) && (
                <>
                  <div className="mt-6 grid grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
                      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Total Runs</div>
                      <div className="text-xl font-mono font-bold text-slate-800">{g3Attempts.toLocaleString()}</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-xl border border-green-200 shadow-sm text-center">
                      <div className="text-[10px] uppercase tracking-wider text-green-600 font-bold mb-1">Successes</div>
                      <div className="text-xl font-mono font-bold text-green-700">{g3Wins.toLocaleString()}</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200 shadow-sm text-center">
                      <div className="text-[10px] uppercase tracking-wider text-red-600 font-bold mb-1">Failures</div>
                      <div className="text-xl font-mono font-bold text-red-700">{g3Losses.toLocaleString()}</div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
                      <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Win Rate</div>
                      <div className="text-xl font-mono font-bold text-slate-800">
                        {g3Attempts > 0 ? ((g3Wins / g3Attempts) * 100).toFixed(4) : '0'}%
                      </div>
                    </div>
                  </div>
                  <div className="text-center mt-4">
                    <button
                      onClick={() => {
                        const csvHeader = "Batch,Repeated_A,NonRepeated_B,Ratio,Success\n";
                        const csvContent = g3BatchResults.map((r, i) => `${i + 1},${r.A},${r.B},${r.ratio.toFixed(3)},${r.success}`).join("\n");
                        const blob = new Blob([csvHeader + csvContent], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'batch_results_game3.csv';
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }}
                      className="text-orange-600 hover:text-orange-800 text-sm font-medium underline"
                    >
                      Export Full Batch Results (CSV)
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Detailed Data */}
          {g3Data.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-200 max-h-96 overflow-y-auto">
              <h3 className="font-bold text-slate-800 mb-4 text-center">Level {g3LevelIdx + 1} Codes</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {g3Data.map((d) => (
                  <div key={d.id} className={`p-2 rounded border text-center text-xs ${d.isRepeated ? 'bg-orange-100 border-orange-300' : 'bg-white border-slate-200'}`}>
                    <div className="text-slate-500">S:{d.id} A:{d.ayahs}</div>
                    <div className={`font-bold ${d.isRepeated ? 'text-orange-700' : 'text-slate-700'}`}>
                      Code: {d.code}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

const renderGame2 = () => (
    <div className="space-y-8">
      {renderBackButton()}

      {/* Level Selector */}
      <div className="flex flex-wrap gap-4 justify-center">
        {LEVELS.map((lvl, idx) => (
          <button
            key={lvl.id}
            onClick={() => setG2LevelIdx(idx)}
            className={`relative flex flex-col items-center p-4 rounded-xl border-2 w-40 transition-all
              ${g2LevelIdx === idx
                ? 'border-violet-600 bg-violet-50 scale-105 shadow-md'
                : 'border-slate-200 bg-white hover:border-violet-300 text-slate-400 hover:text-slate-600'}`}
          >
            <span className="text-sm uppercase font-bold tracking-wider mb-1">Level {lvl.id}</span>
            <span className="text-2xl font-black">{lvl.count}</span>
            <span className="text-xs">Surahs</span>
          </button>
        ))}
      </div>

      {/* Game Board */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="p-8 text-center bg-gradient-to-br from-violet-900 to-purple-900 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white bg-white/20 mb-4">
            <Scissors className="w-3 h-3" />
            Game 2
          </div>
          <h2 className="text-2xl font-bold mb-2">Halving Symmetry</h2>
          <p className="text-purple-200 max-w-2xl mx-auto text-sm">
            Generate random ayah counts for {g2Count} surahs. Split them in half (1–{g2Half} & {g2Half + 1}–{g2Count}) and check if the number of surahs with <strong>even</strong> ayah counts is the same in both halves.
          </p>

          {/* Scoreboard */}
          <div className="mt-8 flex justify-center items-center gap-8">
            <div className="text-center">
              <div className="text-xs uppercase tracking-widest text-purple-300 mb-1">First Half (1–{g2Half})</div>
              <div className="text-xs uppercase tracking-widest text-purple-400 mb-1">Even Ayah Surahs</div>
              <div className={`text-4xl font-mono font-bold ${g2Data.length > 0 && g2EvenFirst === g2EvenSecond ? 'text-green-400' : 'text-white'}`}>
                {g2Data.length > 0 ? g2EvenFirst : '—'}
              </div>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-sm font-bold ${g2Status === 'idle' ? 'border-purple-500 text-purple-300' :
                g2Status === 'success' ? 'border-green-400 text-green-400 bg-green-400/10' :
                  'border-red-400 text-red-400 bg-red-400/10'
                }`}>
                {g2Status === 'idle' ? 'vs' : g2Status === 'success' ? '=' : '≠'}
              </div>
            </div>

            <div className="text-center">
              <div className="text-xs uppercase tracking-widest text-purple-300 mb-1">Second Half ({g2Half + 1}–{g2Count})</div>
              <div className="text-xs uppercase tracking-widest text-purple-400 mb-1">Even Ayah Surahs</div>
              <div className={`text-4xl font-mono font-bold ${g2Data.length > 0 && g2EvenFirst === g2EvenSecond ? 'text-green-400' : 'text-white'}`}>
                {g2Data.length > 0 ? g2EvenSecond : '—'}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {/* Manual generate */}
            <button
              onClick={generateGame2}
              className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-violet-600 rounded-full hover:bg-violet-500 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-600"
            >
              <Dices className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
              Generate Random Ayahs
            </button>

            {/* Batch simulation */}
            <div className="flex items-center justify-center gap-3">
              <div className="flex items-center bg-white/10 rounded-full border border-purple-400/30 overflow-hidden">
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={g2BatchSize}
                  onChange={(e) => setG2BatchSize(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 px-3 py-2 bg-transparent text-white text-center text-sm font-mono focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <button
                onClick={runBatchGame2}
                className="group inline-flex items-center justify-center px-6 py-2.5 font-semibold text-sm text-white transition-all duration-200 bg-amber-500 rounded-full hover:bg-amber-400 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500"
              >
                <Zap className="w-4 h-4 mr-1.5 group-hover:scale-110 transition-transform" />
                Run Batch
              </button>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center gap-4 text-xs">
              <span className="text-purple-400">Attempts: {g2Attempts.toLocaleString()}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/20 text-green-300 font-semibold">
                <CheckCircle2 className="w-3 h-3" /> {g2Wins.toLocaleString()} Win{g2Wins !== 1 ? 's' : ''}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-semibold">
                <XCircle className="w-3 h-3" /> {g2Losses.toLocaleString()} Loss{g2Losses !== 1 ? 'es' : ''}
              </span>
              {g2Attempts > 0 && (
                <span className="text-purple-300 font-semibold">
                  ({((g2Wins / g2Attempts) * 100).toFixed(2)}% win rate)
                </span>
              )}
              {g2Attempts > 0 && (
                <button
                  onClick={resetGame2}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-purple-300 hover:text-white hover:bg-white/20 transition-colors font-semibold"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Status Message */}
        {g2Status !== 'idle' && (
          <div className={`p-4 text-center border-b ${g2Status === 'fail' ? 'bg-amber-50 text-amber-800 border-amber-100' :
            'bg-emerald-50 text-emerald-800 border-emerald-100'
            }`}>
            <div className="flex items-center justify-center gap-2 font-bold">
              {g2Status === 'fail' && <XCircle className="w-6 h-6" />}
              {g2Status === 'success' && <CheckCircle2 className="w-6 h-6" />}
              <span>
                {g2Status === 'fail' && `Mismatch! First half has ${g2EvenFirst} even-ayah surahs, second half has ${g2EvenSecond}.`}
                {g2Status === 'success' && `Symmetry! Both halves have exactly ${g2EvenFirst} surahs with even ayah counts.`}
              </span>
            </div>
          </div>
        )}

        {/* Visualization — Two Halves Side-by-Side */}
        <div className="p-6 bg-slate-50 min-h-[300px] max-h-[600px] overflow-y-auto">
          {g2Data.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 mt-20">
              <RotateCcw className="w-12 h-12 mb-4 opacity-20" />
              <p>Press Generate to create random ayah counts for {g2Count} Surahs</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {/* First Half */}
              <div>
                <h4 className="text-sm font-bold text-slate-600 mb-3 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-violet-500"></div>
                  First Half — Surahs 1–{g2Half}
                  <span className="ml-auto text-xs font-normal text-slate-400">{g2EvenFirst} even</span>
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                  {g2FirstHalf.map((d) => (
                    <div key={d.id} className={`p-1.5 rounded border text-[10px] flex flex-col items-center transition-all ${d.isEvenAyahs ? 'bg-violet-50 border-violet-200' : 'bg-slate-50 border-slate-200'
                      }`}>
                      <div className="font-bold opacity-50">S{d.id}</div>
                      <div className={`font-mono font-bold ${d.isEvenAyahs ? 'text-violet-600' : 'text-slate-400'}`}>
                        {d.ayahs}
                      </div>
                      <div className={`text-[8px] ${d.isEvenAyahs ? 'text-violet-500' : 'text-slate-400'}`}>
                        {d.isEvenAyahs ? 'EVEN' : 'ODD'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Second Half */}
              <div>
                <h4 className="text-sm font-bold text-slate-600 mb-3 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                  Second Half — Surahs {g2Half + 1}–{g2Count}
                  <span className="ml-auto text-xs font-normal text-slate-400">{g2EvenSecond} even</span>
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                  {g2SecondHalf.map((d) => (
                    <div key={d.id} className={`p-1.5 rounded border text-[10px] flex flex-col items-center transition-all ${d.isEvenAyahs ? 'bg-purple-50 border-purple-200' : 'bg-slate-50 border-slate-200'
                      }`}>
                      <div className="font-bold opacity-50">S{d.id}</div>
                      <div className={`font-mono font-bold ${d.isEvenAyahs ? 'text-purple-600' : 'text-slate-400'}`}>
                        {d.ayahs}
                      </div>
                      <div className={`text-[8px] ${d.isEvenAyahs ? 'text-purple-500' : 'text-slate-400'}`}>
                        {d.isEvenAyahs ? 'EVEN' : 'ODD'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Explanation Block */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Info className="w-5 h-5 text-violet-600" />
          How this proves design
        </h3>
        <ul className="space-y-3 text-slate-600 text-sm">
          <li className="flex gap-3">
            <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">1</div>
            <p>The real Quran has 114 surahs. If you split them in half (surahs 1–57 and 58–114), each half has exactly the same number of surahs with an <strong>even</strong> number of ayahs.</p>
          </li>
          <li className="flex gap-3">
            <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">2</div>
            <p>In this simulation, we assign <strong>random</strong> ayah counts to {g2Count} surahs and check whether this symmetry occurs.</p>
          </li>
          <li className="flex gap-3">
            <div className="bg-slate-100 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">3</div>
            <p>You'll find that getting both halves to match is surprisingly difficult — demonstrating that the real Quran's structure is not random.</p>
          </li>
          <li className="flex gap-3">
            <div className="bg-violet-100 text-violet-800 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0">!</div>
            <p>This is yet another layer of mathematical symmetry on top of the even/odd sum miracle, making a random origin statistically implausible.</p>
          </li>
        </ul>
      </div>
    </div>
  );


  const renderGame4 = () => {
    const winRate = g4Attempts > 0 ? ((g4Wins / g4Attempts) * 100).toFixed(6) : "0.000000";

    return (
      <div className="space-y-8">
        {renderBackButton()}

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-8 text-center relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center justify-center space-x-3 mb-4 opacity-90">
                <Dices className="w-6 h-6 text-white" />
                <span className="text-white font-medium tracking-wider uppercase text-sm">Game 4</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 drop-shadow-md">
                The Primes Miracle
              </h1>
              <p className="text-blue-100 max-w-2xl mx-auto text-lg leading-relaxed">
                Generate random ayah counts. For each prime ayah count, find its corresponding nth prime.
                Win if the sum of prime ayah counts (m) plus the sum of nth primes (pm) equals the total number of ayahs generated.
              </p>

              {/* Level Selector */}
              <div className="flex flex-wrap justify-center gap-3 mt-8">
                {LEVELS.map((level, idx) => (
                  <button
                    key={level.id}
                    onClick={() => setG4LevelIdx(idx)}
                    className={`px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 relative
                      ${g4LevelIdx === idx
                        ? 'bg-white text-indigo-700 shadow-lg scale-105 ring-2 ring-white/50'
                        : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                      }`}
                  >
                    Level {idx + 1}: {level.count} Surahs
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => { generateGame4(); }}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-white border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 text-slate-700 font-bold rounded-xl transition-all w-full sm:w-auto shadow-sm"
              >
                <Play className="w-5 h-5 text-blue-500" />
                <span>Generate Single Run</span>
              </button>
            </div>

            {/* Batch execution */}
            <div className="mt-8 bg-slate-50 rounded-xl p-6 border border-slate-100">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-indigo-500" />
                    <span>Batch Automation</span>
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">Run thousands of randomized iterations instantly.</p>
                </div>

                <div className="flex items-center space-x-4 w-full md:w-auto">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-slate-600">Batches:</label>
                    <select
                      value={g4BatchSize}
                      onChange={(e) => setG4BatchSize(Number(e.target.value))}
                      className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value={10}>10</option>
                      <option value={100}>100</option>
                      <option value={1000}>1,000</option>
                      <option value={10000}>10,000</option>
                    </select>
                  </div>
                  <button
                    onClick={() => runBatchGame4()}
                    className="flex items-center justify-center space-x-2 px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition-colors flex-1 md:flex-none shadow-md"
                    disabled={isG4AutoRunning}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Run {g4BatchSize.toLocaleString()}</span>
                  </button>
                  <button
                    onClick={() => setIsG4AutoRunning(!isG4AutoRunning)}
                    className={`flex items-center justify-center space-x-2 px-6 py-2 text-white font-medium rounded-lg transition-colors flex-1 md:flex-none shadow-md ${
                      isG4AutoRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    <span>{isG4AutoRunning ? 'Stop Infinite' : 'Start Infinite (100k)'}</span>
                  </button>
                </div>
                {(g4Attempts > 0) && (
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={resetGame4}
                      className="text-slate-500 hover:text-slate-700 font-medium text-sm flex items-center gap-1"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset Stats
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
            <p className="text-sm text-slate-500 uppercase tracking-wider mb-2 font-medium">Total Attempts</p>
            <p className="text-3xl font-black text-slate-800">{g4Attempts.toLocaleString()}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-6 shadow-sm border border-emerald-100 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-20">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            </div>
            <p className="text-sm text-emerald-600 uppercase tracking-wider mb-2 font-bold">Miracles Found</p>
            <p className="text-3xl font-black text-emerald-600 relative z-10">{g4Wins.toLocaleString()}</p>
          </div>
          <div className="bg-rose-50 rounded-xl p-6 shadow-sm border border-rose-100 text-center">
            <p className="text-sm text-rose-600 uppercase tracking-wider mb-2 font-bold">Failed Attempts</p>
            <p className="text-3xl font-black text-rose-600">{g4Losses.toLocaleString()}</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-6 shadow-sm border border-blue-100 text-center">
            <p className="text-sm text-blue-600 uppercase tracking-wider mb-2 font-bold">Success Rate</p>
            <p className="text-3xl font-black text-blue-600">{winRate}%</p>
          </div>
        </div>

        {/* Current Result */}
        {g4Data.length > 0 && (
          <div className={`rounded-xl p-6 border-2 transition-all duration-500 ${
            g4Status === 'success' ? 'bg-emerald-50 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-rose-50 border-rose-200'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`font-bold text-lg flex items-center space-x-2 ${g4Status === 'success' ? 'text-emerald-700' : 'text-rose-700'}`}>
                {g4Status === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                <span>{g4Status === 'success' ? 'Miracle Verified!' : 'Miracle Not Found'}</span>
              </h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-medium mb-1">Total Ayahs</p>
                <p className="text-2xl font-bold text-slate-800">{g4Data.reduce((acc, curr) => acc + curr.ayahs, 0)}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-medium mb-1">Sum of Prime Ayahs (m)</p>
                <p className="text-2xl font-bold text-slate-800">
                  {g4Data.filter(d => d.isPrimeAyahs).reduce((acc, curr) => acc + curr.ayahs, 0)}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-medium mb-1">Sum of nth Primes (pm)</p>
                <p className="text-2xl font-bold text-slate-800">
                  {g4Data.filter(d => d.isPrimeAyahs).reduce((acc, curr) => acc + curr.nthPrime, 0)}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border-2 border-indigo-100">
                <p className="text-xs text-indigo-500 uppercase font-bold mb-1">Total m + pm</p>
                <p className="text-2xl font-black text-indigo-700">
                  {g4Data.filter(d => d.isPrimeAyahs).reduce((acc, curr) => acc + curr.ayahs + curr.nthPrime, 0)}
                </p>
              </div>
            </div>

            {/* Sub Tables */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Primes Table */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col max-h-96">
                <div className="bg-indigo-50 p-3 border-b border-indigo-100 font-bold text-indigo-800 text-center sticky top-0">
                  Primes (m)
                </div>
                <div className="overflow-y-auto flex-1">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="py-2 px-3 text-left text-slate-500 font-medium">Surah</th>
                        <th className="py-2 px-3 text-right text-slate-500 font-medium">Ayahs</th>
                        <th className="py-2 px-3 text-right text-slate-500 font-medium">nth</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {g4Data.filter(d => d.isPrimeAyahs).map(d => (
                        <tr key={`p-${d.id}`} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2 px-3 font-medium text-slate-700">{d.id}</td>
                          <td className="py-2 px-3 text-right text-indigo-600 font-bold">{d.ayahs}</td>
                          <td className="py-2 px-3 text-right text-indigo-400">{d.nthPrime}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Non-Primes Table */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col max-h-96">
                <div className="bg-slate-50 p-3 border-b border-slate-200 font-bold text-slate-700 text-center sticky top-0">
                  Non-Primes
                </div>
                <div className="overflow-y-auto flex-1">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="py-2 px-3 text-left text-slate-500 font-medium">Surah</th>
                        <th className="py-2 px-3 text-right text-slate-500 font-medium">Ayahs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {g4Data.filter(d => !d.isPrimeAyahs).map(d => (
                        <tr key={`np-${d.id}`} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2 px-3 font-medium text-slate-700">{d.id}</td>
                          <td className="py-2 px-3 text-right text-slate-600">{d.ayahs}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Original Table */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col max-h-96">
                <div className="bg-slate-800 p-3 border-b border-slate-700 font-bold text-white text-center sticky top-0">
                  Original (All)
                </div>
                <div className="overflow-y-auto flex-1">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="py-2 px-3 text-left text-slate-500 font-medium">Surah</th>
                        <th className="py-2 px-3 text-right text-slate-500 font-medium">Ayahs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {g4Data.map(d => (
                        <tr key={`o-${d.id}`} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2 px-3 font-medium text-slate-700">{d.id}</td>
                          <td className="py-2 px-3 text-right font-bold text-slate-800">{d.ayahs}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    );
  };

  const renderGame6236Words = () => {
    const winRate = g6236WordsAttempts > 0 ? ((g6236WordsWins / g6236WordsAttempts) * 100).toFixed(6) : "0.000000";

    return (
      <div className="space-y-8">
        {renderBackButton()}

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-br from-amber-500 to-yellow-600 p-8 text-center relative overflow-hidden text-white">
            <div className="relative z-10">
              <div className="flex items-center justify-center space-x-3 mb-4 opacity-90">
                <Sparkles className="w-6 h-6 text-white" />
                <span className="text-white font-medium tracking-wider uppercase text-sm">Special Number 6236 - Game 1</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 drop-shadow-md">
                Max/Min Words Sum to 6236
              </h1>
              <p className="text-amber-100 max-w-2xl mx-auto text-lg leading-relaxed">
                Generate random word counts across all 114 Surahs. Find the Surah with maximum words and minimum words, compute (Surah# + Words) for each, and check if their combined sum equals exactly 6236 (total Quran verses).
              </p>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={generateGame6236Words}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-white border-2 border-slate-200 hover:border-amber-500 hover:bg-amber-50 text-slate-700 font-bold rounded-xl transition-all w-full sm:w-auto shadow-sm"
              >
                <Play className="w-5 h-5 text-amber-500" />
                <span>Generate Single Run</span>
              </button>
            </div>

            <div className="mt-8 bg-slate-50 rounded-xl p-6 border border-slate-100">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-amber-500" />
                    <span>Batch Automation</span>
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">Run thousands of randomized iterations instantly.</p>
                </div>

                <div className="flex items-center space-x-4 w-full md:w-auto">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-slate-600">Batches:</label>
                    <select
                      value={g6236WordsBatchSize}
                      onChange={(e) => setG6236WordsBatchSize(Number(e.target.value))}
                      className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                    >
                      <option value={10}>10</option>
                      <option value={100}>100</option>
                      <option value={1000}>1,000</option>
                      <option value={10000}>10,000</option>
                      <option value={100000}>100,000</option>
                    </select>
                  </div>
                  <button
                    onClick={runBatchGame6236Words}
                    className="flex items-center justify-center space-x-2 px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition-colors flex-1 md:flex-none shadow-md"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Run {g6236WordsBatchSize.toLocaleString()}</span>
                  </button>
                </div>
                {g6236WordsAttempts > 0 && (
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={resetGame6236Words}
                      className="text-slate-500 hover:text-slate-700 font-medium text-sm flex items-center gap-1"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset Stats
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
            <p className="text-sm text-slate-500 uppercase tracking-wider mb-2 font-medium">Total Attempts</p>
            <p className="text-3xl font-black text-slate-800">{g6236WordsAttempts.toLocaleString()}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-6 shadow-sm border border-emerald-100 text-center relative overflow-hidden">
            <p className="text-sm text-emerald-600 uppercase tracking-wider mb-2 font-bold">Matches (6236)</p>
            <p className="text-3xl font-black text-emerald-600 relative z-10">{g6236WordsWins.toLocaleString()}</p>
          </div>
          <div className="bg-rose-50 rounded-xl p-6 shadow-sm border border-rose-100 text-center">
            <p className="text-sm text-rose-600 uppercase tracking-wider mb-2 font-bold">Failed Attempts</p>
            <p className="text-3xl font-black text-rose-600">{g6236WordsLosses.toLocaleString()}</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-6 shadow-sm border border-amber-100 text-center">
            <p className="text-sm text-amber-600 uppercase tracking-wider mb-2 font-bold">Success Rate</p>
            <p className="text-3xl font-black text-amber-600">{winRate}%</p>
          </div>
        </div>

        {g6236WordsData.length > 0 && (() => {
          let maxSurah = g6236WordsData[0];
          let minSurah = g6236WordsData[0];
          for (const item of g6236WordsData) {
            if (item.words > maxSurah.words) maxSurah = item;
            if (item.words < minSurah.words) minSurah = item;
          }
          const combinedSum = maxSurah.sum + minSurah.sum;
          const isMatch = combinedSum === 6236;

          return (
            <div className={`rounded-xl p-6 border-2 transition-all duration-500 ${isMatch ? 'bg-emerald-50 border-emerald-500 shadow-lg' : 'bg-rose-50 border-rose-200'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold text-lg flex items-center space-x-2 ${isMatch ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {isMatch ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                  <span>{isMatch ? 'Match Found! Sum equals 6236!' : 'No Match Found'}</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-700">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-xs text-slate-400 block font-bold uppercase">Max Words Surah</span>
                  <div className="text-lg font-bold text-slate-800 mt-1">Surah #{maxSurah.id}</div>
                  <div className="text-sm text-slate-500">{maxSurah.words.toLocaleString()} words</div>
                  <div className="text-xs text-amber-600 font-mono mt-1">Surah + Words = {maxSurah.sum.toLocaleString()}</div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-xs text-slate-400 block font-bold uppercase">Min Words Surah</span>
                  <div className="text-lg font-bold text-slate-800 mt-1">Surah #{minSurah.id}</div>
                  <div className="text-sm text-slate-500">{minSurah.words.toLocaleString()} words</div>
                  <div className="text-xs text-amber-600 font-mono mt-1">Surah + Words = {minSurah.sum.toLocaleString()}</div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-sm flex flex-col justify-center text-center">
                  <span className="text-xs text-slate-400 block font-bold uppercase">Combined Words Sum</span>
                  <div className="text-2xl font-black text-amber-700 mt-1">{combinedSum.toLocaleString()}</div>
                  <div className="text-xs text-slate-500 mt-1">Target Total Verse Count: <strong>6236</strong></div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    );
  };

  const renderGame6236Primes = () => {
    const winRate = g6236PrimesAttempts > 0 ? ((g6236PrimesWins / g6236PrimesAttempts) * 100).toFixed(6) : "0.000000";

    return (
      <div className="space-y-8">
        {renderBackButton()}

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-8 text-center relative overflow-hidden text-white">
            <div className="relative z-10">
              <div className="flex items-center justify-center space-x-3 mb-4 opacity-90">
                <Hash className="w-6 h-6 text-white" />
                <span className="text-white font-medium tracking-wider uppercase text-sm">Special Number 6236 - Game 2</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 drop-shadow-md">
                Primes Target 6236
              </h1>
              <p className="text-cyan-100 max-w-2xl mx-auto text-lg leading-relaxed">
                Distribute exactly 6236 Ayahs randomly across all 114 Surahs. Check if (Sum of Prime Ayah Counts + Sum of corresponding nth Primes) equals exactly 6236.
              </p>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={generateGame6236Primes}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-white border-2 border-slate-200 hover:border-cyan-500 hover:bg-cyan-50 text-slate-700 font-bold rounded-xl transition-all w-full sm:w-auto shadow-sm"
              >
                <Play className="w-5 h-5 text-cyan-500" />
                <span>Generate Single Run</span>
              </button>
            </div>

            <div className="mt-8 bg-slate-50 rounded-xl p-6 border border-slate-100">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-cyan-500" />
                    <span>Batch Automation</span>
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">Run thousands of randomized iterations instantly.</p>
                </div>

                <div className="flex items-center space-x-4 w-full md:w-auto">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-slate-600">Batches:</label>
                    <select
                      value={g6236PrimesBatchSize}
                      onChange={(e) => setG6236PrimesBatchSize(Number(e.target.value))}
                      className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
                    >
                      <option value={10}>10</option>
                      <option value={100}>100</option>
                      <option value={1000}>1,000</option>
                      <option value={10000}>10,000</option>
                    </select>
                  </div>
                  <button
                    onClick={() => runBatchGame6236Primes()}
                    className="flex items-center justify-center space-x-2 px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition-colors flex-1 md:flex-none shadow-md"
                    disabled={isG6236PrimesAutoRunning}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Run {g6236PrimesBatchSize.toLocaleString()}</span>
                  </button>
                  <button
                    onClick={() => setIsG6236PrimesAutoRunning(!isG6236PrimesAutoRunning)}
                    className={`flex items-center justify-center space-x-2 px-6 py-2 text-white font-medium rounded-lg transition-colors flex-1 md:flex-none shadow-md ${
                      isG6236PrimesAutoRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    <span>{isG6236PrimesAutoRunning ? 'Stop Infinite' : 'Start Infinite (100k)'}</span>
                  </button>
                </div>
                {g6236PrimesAttempts > 0 && (
                  <div className="flex justify-center mt-4">
                    <button
                      onClick={resetGame6236Primes}
                      className="text-slate-500 hover:text-slate-700 font-medium text-sm flex items-center gap-1"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset Stats
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
            <p className="text-sm text-slate-500 uppercase tracking-wider mb-2 font-medium">Total Attempts</p>
            <p className="text-3xl font-black text-slate-800">{g6236PrimesAttempts.toLocaleString()}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-6 shadow-sm border border-emerald-100 text-center relative overflow-hidden">
            <p className="text-sm text-emerald-600 uppercase tracking-wider mb-2 font-bold">Matches Found</p>
            <p className="text-3xl font-black text-emerald-600 relative z-10">{g6236PrimesWins.toLocaleString()}</p>
          </div>
          <div className="bg-rose-50 rounded-xl p-6 shadow-sm border border-rose-100 text-center">
            <p className="text-sm text-rose-600 uppercase tracking-wider mb-2 font-bold">Failed Attempts</p>
            <p className="text-3xl font-black text-rose-600">{g6236PrimesLosses.toLocaleString()}</p>
          </div>
          <div className="bg-cyan-50 rounded-xl p-6 shadow-sm border border-cyan-100 text-center">
            <p className="text-sm text-cyan-600 uppercase tracking-wider mb-2 font-bold">Success Rate</p>
            <p className="text-3xl font-black text-cyan-600">{winRate}%</p>
          </div>
        </div>

        {g6236PrimesData.length > 0 && (() => {
          const sumPrimeAyahs = g6236PrimesData.filter(d => d.isPrimeAyahs).reduce((acc: number, curr: { ayahs: number }) => acc + curr.ayahs, 0);
          const sumNthPrimes = g6236PrimesData.filter(d => d.isPrimeAyahs).reduce((acc: number, curr: { nthPrime: number }) => acc + curr.nthPrime, 0);
          const totalCalculated = sumPrimeAyahs + sumNthPrimes;
          const isMatch = totalCalculated === 6236;

          return (
            <div className={`rounded-xl p-6 border-2 transition-all duration-500 ${isMatch ? 'bg-emerald-50 border-emerald-500 shadow-lg' : 'bg-rose-50 border-rose-200'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold text-lg flex items-center space-x-2 ${isMatch ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {isMatch ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                  <span>{isMatch ? 'Miracle Verified! Sum equals 6236!' : 'Miracle Not Found'}</span>
                </h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase font-medium mb-1">Total Ayahs Generated</p>
                  <p className="text-2xl font-bold text-slate-800">6,236</p>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase font-medium mb-1">Sum of Prime Ayahs (m)</p>
                  <p className="text-2xl font-bold text-slate-800">{sumPrimeAyahs.toLocaleString()}</p>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase font-medium mb-1">Sum of nth Primes (pm)</p>
                  <p className="text-2xl font-bold text-slate-800">{sumNthPrimes.toLocaleString()}</p>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border-2 border-cyan-100">
                  <p className="text-xs text-cyan-500 uppercase font-bold mb-1">Total m + pm</p>
                  <p className="text-2xl font-black text-cyan-700">{totalCalculated.toLocaleString()}</p>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    );
  };

  const renderGame6236Ordering = () => {
    const generatorLabel = g6236OrderGenerator === 'realistic' ? 'Realistic null' : 'Flat null';
    const liveStats = g6236OrderStats[g6236OrderGenerator][g6236OrderMode];
    const liveRate = liveStats.attempts > 0 ? ((liveStats.wins / liveStats.attempts) * 100).toFixed(6) : '0.000000';
    const gateRate = liveStats.attempts > 0 ? ((liveStats.primeTotals / liveStats.attempts) * 100).toFixed(4) : '0.0000';
    const resultText = g6236OrderSummary ? String(g6236OrderSummary.result) : '';
    // The real table, worked with the same helpers the random modes use.
    const caseVerses = STANDARD_VERSE_COUNTS.reduce((a, b) => a + b, 0);
    const caseTotal = STANDARD_VERSE_COUNTS.reduce((a, n) => a + (n * (n + 1)) / 2, 0);
    const caseIsPrime = isPrimeFromTable(caseTotal);
    const caseIndex = caseIsPrime ? primeIndexOf(caseTotal) : 0;
    const caseResult = caseTotal + caseIndex;
    const caseTarget = String(caseVerses);
    const caseEasy = findOrderingMatch(caseResult, caseTarget, 'easy');
    const caseHard = findOrderingMatch(caseResult, caseTarget, 'hard');
    const caseDigits = caseEasy === -1 ? '' : `${caseEasy + 1} to ${caseEasy + caseTarget.length}`;

    return (
      <div className="space-y-8">
        {renderBackButton()}

        {/* Mode Selector */}
        <div className="grid sm:grid-cols-2 gap-4">
          {([
            { id: 'easy' as OrderingMode, label: 'Mode Easy', detail: "The table's own verse total N appears anywhere in the result." },
            { id: 'hard' as OrderingMode, label: 'Mode Hard', detail: 'N appears in the middle: at least one digit before the match and one after it.' },
          ]).map((m) => (
            <button
              key={m.id}
              onClick={() => setG6236OrderMode(m.id)}
              className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all
                ${g6236OrderMode === m.id
                  ? 'border-fuchsia-600 bg-fuchsia-50 shadow-md'
                  : 'border-slate-200 bg-white hover:border-fuchsia-300'}`}
            >
              <span className={`text-sm uppercase font-bold tracking-wider mb-1 ${g6236OrderMode === m.id ? 'text-fuchsia-700' : 'text-slate-400'}`}>
                {m.label}
              </span>
              <span className="text-xs text-slate-500">{m.detail}</span>
            </button>
          ))}
        </div>

        {/* Generator Selector */}
        <div className="grid sm:grid-cols-2 gap-4">
          {([
            { id: 'realistic' as OrderingGenerator, label: 'Realistic null', detail: 'Real surah-length spread, rescaled to 6,236 verses.' },
            { id: 'flat' as OrderingGenerator, label: 'Flat null', detail: '6,122 verses thrown at 114 bins: an almost even spread.' },
          ]).map((g) => (
            <button
              key={g.id}
              onClick={() => setG6236OrderGenerator(g.id)}
              className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all
                ${g6236OrderGenerator === g.id
                  ? 'border-amber-500 bg-amber-50 shadow-md'
                  : 'border-slate-200 bg-white hover:border-amber-300'}`}
            >
              <span className={`text-sm uppercase font-bold tracking-wider mb-1 ${g6236OrderGenerator === g.id ? 'text-amber-700' : 'text-slate-400'}`}>
                {g.label}
              </span>
              <span className="text-xs text-slate-500">{g.detail}</span>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-br from-fuchsia-500 to-purple-600 p-8 text-center relative overflow-hidden text-white">
            <div className="relative z-10">
              <div className="flex items-center justify-center space-x-3 mb-4 opacity-90">
                <Layers className="w-6 h-6 text-white" />
                <span className="text-white font-medium tracking-wider uppercase text-sm">Special Number 6236 - Game 3</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 drop-shadow-md">
                Ordering Sums: N in the Result
              </h1>
              <p className="text-fuchsia-100 max-w-2xl mx-auto text-lg leading-relaxed">
                Add up 1+2+...+n for every Surah in the table, add the prime index of that total, then look for the table's own verse total N inside the result.{' '}
                {generatorLabel} selected, mode {g6236OrderMode === 'easy' ? 'Easy' : 'Hard'}.
              </p>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={generateGame6236Ordering}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-white border-2 border-slate-200 hover:border-fuchsia-500 hover:bg-fuchsia-50 text-slate-700 font-bold rounded-xl transition-all w-full sm:w-auto shadow-sm"
              >
                <Play className="w-5 h-5 text-fuchsia-500" />
                <span>Generate Single Run</span>
              </button>
              <button
                onClick={loadRealVerseCounts}
                className="flex items-center justify-center space-x-2 px-8 py-4 bg-white border-2 border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 font-bold rounded-xl transition-all w-full sm:w-auto shadow-sm"
              >
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <span>Load Real Verse Counts</span>
              </button>
            </div>

            <div className="mt-8 bg-slate-50 rounded-xl p-6 border border-slate-100">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-fuchsia-500" />
                    <span>Batch Automation</span>
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Runs the {generatorLabel.toLowerCase()} in mode {g6236OrderMode === 'easy' ? 'Easy' : 'Hard'}.
                  </p>
                </div>

                <div className="flex items-center space-x-4 w-full md:w-auto">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-slate-600">Batches:</label>
                    <select
                      value={g6236OrderBatchSize}
                      onChange={(e) => setG6236OrderBatchSize(Number(e.target.value))}
                      className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-fuchsia-500 outline-none"
                    >
                      <option value={10}>10</option>
                      <option value={100}>100</option>
                      <option value={1000}>1,000</option>
                      <option value={10000}>10,000</option>
                    </select>
                  </div>
                  <button
                    onClick={() => runBatchGame6236Ordering()}
                    className="flex items-center justify-center space-x-2 px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-lg transition-colors flex-1 md:flex-none shadow-md"
                    disabled={isG6236OrderAutoRunning}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Run {g6236OrderBatchSize.toLocaleString()}</span>
                  </button>
                  <button
                    onClick={() => setIsG6236OrderAutoRunning(!isG6236OrderAutoRunning)}
                    className={`flex items-center justify-center space-x-2 px-6 py-2 text-white font-medium rounded-lg transition-colors flex-1 md:flex-none shadow-md ${
                      isG6236OrderAutoRunning ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    <span>{isG6236OrderAutoRunning ? 'Stop Infinite' : 'Start Infinite (100k)'}</span>
                  </button>
                </div>
              </div>
              <div className="flex justify-center mt-4">
                <button
                  onClick={resetGame6236Ordering}
                  className="text-slate-500 hover:text-slate-700 font-medium text-sm flex items-center gap-1"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset All Stats
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 text-center">
            <p className="text-sm text-slate-500 uppercase tracking-wider mb-2 font-medium">Total Attempts</p>
            <p className="text-2xl font-black text-slate-800">{liveStats.attempts.toLocaleString()}</p>
          </div>
          <div className="bg-sky-50 rounded-xl p-4 shadow-sm border border-sky-100 text-center">
            <p className="text-sm text-sky-700 uppercase tracking-wider mb-2 font-bold">Reached Step 4 (T prime)</p>
            <p className="text-2xl font-black text-sky-700">{liveStats.primeTotals.toLocaleString()}</p>
            <p className="text-xs text-sky-600 mt-1 font-mono">{gateRate}%</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4 shadow-sm border border-emerald-100 text-center relative overflow-hidden">
            <p className="text-sm text-emerald-600 uppercase tracking-wider mb-2 font-bold">Matches Found</p>
            <p className="text-2xl font-black text-emerald-600 relative z-10">{liveStats.wins.toLocaleString()}</p>
          </div>
          <div className="bg-rose-50 rounded-xl p-4 shadow-sm border border-rose-100 text-center">
            <p className="text-sm text-rose-600 uppercase tracking-wider mb-2 font-bold">Failed Attempts</p>
            <p className="text-2xl font-black text-rose-600">{liveStats.losses.toLocaleString()}</p>
          </div>
          <div className="bg-fuchsia-50 rounded-xl p-4 shadow-sm border border-fuchsia-100 text-center">
            <p className="text-sm text-fuchsia-600 uppercase tracking-wider mb-2 font-bold">Success Rate</p>
            <p className="text-2xl font-black text-fuchsia-600">{liveRate}%</p>
          </div>
        </div>
        <p className="-mt-4 text-center text-xs text-slate-500">
          Live counters above: {generatorLabel}, mode {g6236OrderMode === 'easy' ? 'Easy' : 'Hard'}. Each mode and each generator keeps its own counters.
        </p>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="font-bold text-slate-800 mb-1">Measured rates, side by side</h3>
          <p className="text-xs text-slate-500 mb-4">
            Every table totals exactly 6,236 verses. These four numbers were measured offline by running the same generators and the same match test this page runs.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200">
                  <th className="py-2 pr-4">Generator</th>
                  <th className="py-2 pr-4">T prime (reaches step 4)</th>
                  <th className="py-2 pr-4">Easy - anywhere</th>
                  <th className="py-2 pr-4">Hard - in the middle</th>
                  <th className="py-2">Tables simulated</th>
                </tr>
              </thead>
              <tbody className="text-slate-700">
                <tr className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-semibold">Realistic null</td>
                  <td className="py-3 pr-4 font-mono text-sky-700">{formatRate(ORDERING_BASELINE.realistic.primes, ORDERING_BASELINE.realistic.runs)}</td>
                  <td className="py-3 pr-4 font-mono text-fuchsia-700">{formatRate(ORDERING_BASELINE.realistic.easy, ORDERING_BASELINE.realistic.runs)}</td>
                  <td className="py-3 pr-4 font-mono text-fuchsia-700">{formatRate(ORDERING_BASELINE.realistic.hard, ORDERING_BASELINE.realistic.runs)}</td>
                  <td className="py-3 font-mono">{ORDERING_BASELINE.realistic.runs.toLocaleString()}</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-semibold">Flat null</td>
                  <td className="py-3 pr-4 font-mono text-sky-700">{formatRate(ORDERING_BASELINE.flat.primes, ORDERING_BASELINE.flat.runs)}</td>
                  <td className="py-3 pr-4 font-mono text-slate-700">{formatRate(ORDERING_BASELINE.flat.easy, ORDERING_BASELINE.flat.runs)}</td>
                  <td className="py-3 pr-4 font-mono text-slate-700">{formatRate(ORDERING_BASELINE.flat.hard, ORDERING_BASELINE.flat.runs)}</td>
                  <td className="py-3 font-mono">{ORDERING_BASELINE.flat.runs.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold">Real verse counts</td>
                  <td className="py-3 pr-4 font-mono text-emerald-700">prime (1 / 1)</td>
                  <td className="py-3 pr-4 font-mono text-emerald-700">match (1 / 1)</td>
                  <td className="py-3 pr-4 font-mono text-emerald-700">match (1 / 1)</td>
                  <td className="py-3 font-mono">1</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {g6236OrderSummary && (
          <div className={`rounded-xl p-6 border-2 transition-all duration-500 ${g6236OrderSummary.matchIndex !== -1 ? 'bg-emerald-50 border-emerald-500 shadow-lg' : 'bg-rose-50 border-rose-200'}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 className={`font-bold text-lg flex items-center space-x-2 ${g6236OrderSummary.matchIndex !== -1 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {g6236OrderSummary.matchIndex !== -1 ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                <span>
                  {!g6236OrderSummary.isPrimeTotal
                    ? 'Failed at step 3: T is not prime'
                    : g6236OrderSummary.matchIndex !== -1
                      ? 'Passed: N appears in the result'
                      : 'Failed at step 4: N is not in the result'}
                </span>
              </h3>
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-slate-600 border border-slate-200">
                {g6236OrderSummary.source === 'real' ? 'Real verse counts' : g6236OrderSummary.source === 'realistic' ? 'Random: realistic null' : 'Random: flat null'}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-medium mb-1">Verses in Table (N)</p>
                <p className="text-2xl font-bold text-slate-800">{g6236OrderSummary.verses.toLocaleString()}</p>
                <p className="text-xs text-slate-400 font-mono mt-1">target "{g6236OrderSummary.target}"</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-medium mb-1">Total of Orderings (T)</p>
                <p className="text-2xl font-bold text-slate-800">{g6236OrderSummary.total.toLocaleString()}</p>
                <p className={`text-xs font-mono mt-1 ${g6236OrderSummary.isPrimeTotal ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {g6236OrderSummary.isPrimeTotal ? 'prime' : 'not prime'}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-medium mb-1">Prime Index of T</p>
                <p className="text-2xl font-bold text-slate-800">
                  {g6236OrderSummary.isPrimeTotal ? g6236OrderSummary.primeIndex.toLocaleString() : '\u2014'}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border-2 border-fuchsia-100">
                <p className="text-xs text-fuchsia-500 uppercase font-bold mb-1">Result: T + index</p>
                <p className="text-2xl font-black text-fuchsia-700">
                  {g6236OrderSummary.isPrimeTotal ? g6236OrderSummary.result.toLocaleString() : '\u2014'}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-medium mb-1">Match Position</p>
                <p className="text-lg font-bold text-slate-800">
                  {!g6236OrderSummary.isPrimeTotal
                    ? 'not tested'
                    : g6236OrderSummary.matchIndex === -1
                      ? 'not present'
                      : `digit ${g6236OrderSummary.matchIndex + 1} of ${resultText.length}`}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {!g6236OrderSummary.isPrimeTotal
                    ? 'T is composite, so step 4 never ran'
                    : g6236OrderSummary.matchIndex === -1
                      ? `no "${g6236OrderSummary.target}" in the string`
                      : g6236OrderSummary.matchIndex > 0 && g6236OrderSummary.matchIndex + g6236OrderSummary.target.length < resultText.length
                        ? 'middle - counts in both modes'
                        : 'at an end - counts in Easy only'}
                </p>
              </div>
            </div>
          </div>
        )}

        {g6236OrderData.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-h-96 overflow-y-auto">
            <h3 className="font-bold text-slate-800 mb-4 text-center">The 114 Surahs in this table</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {g6236OrderData.map((d) => (
                <div key={d.id} className="p-2 rounded border border-slate-200 bg-white text-center text-xs">
                  <div className="text-slate-500">Surah {d.id}</div>
                  <div className="font-bold text-slate-700">{d.ayahs.toLocaleString()} ayah</div>
                  <div className="text-slate-400 font-mono">{d.ordering.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* The case: the real table worked end to end */}
        <div className="rounded-2xl border-2 border-emerald-300 bg-white shadow-sm overflow-hidden">
          <div className="bg-emerald-700 px-6 py-5 text-white">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              The case
            </h3>
            <p className="text-emerald-100 text-sm mt-1">
              The real verse counts, worked end to end. This is the actual table, not a simulation: it never touches the counters above.
            </p>
          </div>
          <div className="p-6 space-y-3">
            <div className="flex gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <span className="text-emerald-700 font-black text-lg w-6">1</span>
              <p className="text-sm text-slate-700">
                <strong>N.</strong> The 114 verse counts total <strong>{caseVerses.toLocaleString()}</strong>.
              </p>
            </div>
            <div className="flex gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <span className="text-emerald-700 font-black text-lg w-6">2</span>
              <p className="text-sm text-slate-700">
                <strong>T.</strong> The orderings 1 + 2 + ... + n, summed over every surah, total <strong>{caseTotal.toLocaleString()}</strong>.
              </p>
            </div>
            <div className="flex gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <span className="text-emerald-700 font-black text-lg w-6">3</span>
              <p className="text-sm text-slate-700">
                <strong>Primality.</strong> T = {caseTotal.toLocaleString()} is {caseIsPrime ? 'prime' : 'not prime'}
                {caseIsPrime ? <>: it is the <strong>{caseIndex.toLocaleString()}th</strong> prime.</> : '.'}
              </p>
            </div>
            <div className="flex gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <span className="text-emerald-700 font-black text-lg w-6">4</span>
              <p className="text-sm text-slate-700">
                <strong>R.</strong> {caseTotal.toLocaleString()} + {caseIndex.toLocaleString()} = <strong>{caseResult.toLocaleString()}</strong>, and {caseTarget} sits at digits {caseDigits} of it, so it passes {caseHard !== -1 ? 'both modes' : caseEasy !== -1 ? 'Easy only' : 'neither mode'}.
              </p>
            </div>
          </div>
          <div className="px-6 pb-6">
            <h4 className="font-bold text-slate-800 mb-3">The 114 verse counts</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-80 overflow-y-auto">
              {STANDARD_VERSE_COUNTS.map((ayahs, i) => (
                <div key={i} className="p-2 rounded border border-slate-200 bg-slate-50 text-center text-xs">
                  <div className="text-slate-500">Surah {i + 1}</div>
                  <div className="font-bold text-slate-700">{ayahs} ayah</div>
                  <div className="text-slate-400 font-mono">{((ayahs * (ayahs + 1)) / 2).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-slate-100 rounded-2xl p-6 border border-slate-200 text-sm text-slate-700 space-y-3">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Info className="w-5 h-5 text-slate-500" />
            What this game actually shows
          </h3>
          <p>
            <strong>The four steps, in order.</strong> For any table of verse counts: (1) N is the sum of its own counts. (2) T is the total of the orderings, each surah contributing 1 + 2 + ... + n = n(n+1)/2. (3) If T is not prime the table fails here, before any match test, because a prime index only means something for a prime. (4) Otherwise R = T + pi(T), where pi(T) counts the primes up to T, and the table passes if the decimal string of N appears inside the decimal string of R.
          </p>
          <p>
            <strong>Modes.</strong> Easy: N appears anywhere in R. Hard: N appears in the middle, meaning at least one digit before the match and at least one digit after it, so it is neither at the very start nor at the very end. A result shorter than the target plus two digits can never satisfy Hard.
          </p>
          <p>
            <strong>The real table passes both modes</strong>, and the case above shows why line by line. Most random tables pass neither, and the two nulls below are what make that instance worth looking at.
          </p>
          <p>
            <strong>Realistic null (default).</strong> Each of the 114 surahs draws its verse count independently from the real 114-count distribution, sampling with replacement, then random entries are nudged by one until the table totals exactly 6,236. So N is always 6,236 and the target is always "6236", while the draw itself knows nothing about 333,667, 28,693 or the target. It is deliberately over-dispersed: the ordering total averages 331,753 with a spread of 33,529 (observed range 218,879 to 520,683 over {ORDERING_BASELINE.realistic.runs.toLocaleString()} tables), so it sits in the same neighbourhood as the real 333,667, but individual tables land far from it. Only {formatRate(ORDERING_BASELINE.realistic.primes, ORDERING_BASELINE.realistic.runs)} of tables even produce a prime T and reach step 4. Measured: Easy {formatRate(ORDERING_BASELINE.realistic.easy, ORDERING_BASELINE.realistic.runs)}, Hard {formatRate(ORDERING_BASELINE.realistic.hard, ORDERING_BASELINE.realistic.runs)}.
          </p>
          <p>
            <strong>Flat null.</strong> 114 surahs start at 1 verse and 6,122 verses are thrown at random bins (the Special 2 generator). The almost even spread pulls the ordering total down to about 176,712 with a spread of 403, so R always lands in the 191,000-195,000 window, where no number contains "6236" at all. {formatRate(ORDERING_BASELINE.flat.primes, ORDERING_BASELINE.flat.runs)} of tables still reach step 4, and not one of them passes, in either mode: 0 matches in {ORDERING_BASELINE.flat.runs.toLocaleString()} tables. Under a flat null the property does not occur, and showing that next to the realistic null is the point.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Header */}
      <header className="bg-emerald-700 text-white p-6 shadow-lg">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Scale className="w-8 h-8" />
              The Symmetry of Design
            </h1>
            <p className="text-emerald-100 mt-2 opacity-90">A Mathematical Proof Project</p>
          </div>
          <div className="flex gap-4 mt-4 md:mt-0">
            <button
              onClick={() => handleTabChange('game')}
              className={`px-4 py-2 rounded-full font-semibold transition ${activeTab === 'game' ? 'bg-white text-emerald-800' : 'bg-emerald-800 text-white hover:bg-emerald-600'}`}
            >
              The Simulation
            </button>
            <button
              onClick={() => handleTabChange('miracles')}
              className={`px-4 py-2 rounded-full font-semibold transition ${activeTab === 'miracles' ? 'bg-white text-emerald-800' : 'bg-emerald-800 text-white hover:bg-emerald-600'}`}
            >
              More Miracles
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-6">

        {activeTab === 'game' ? (
          selectedGroup === null ? renderGroupHub() :
          selectedGame === null ? renderGameHub() :
          selectedGame === 'game1' ? renderGame1() :
          selectedGame === 'game2' ? renderGame2() :
          selectedGame === 'game3' ? renderGame3() :
          selectedGame === 'game4' ? renderGame4() :
          selectedGame === 'game_6236_words' ? renderGame6236Words() :
          selectedGame === 'game_6236_ordering' ? renderGame6236Ordering() :
          renderGame6236Primes()
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Miracle 1: Land and Sea */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 group">
              <div className="h-3 bg-blue-500"></div>
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <Globe className="w-8 h-8 text-blue-500" />
                  <h3 className="text-xl font-bold text-slate-800">Land & Sea Ratio</h3>
                </div>
                <p className="text-slate-600 mb-6 text-sm leading-relaxed">
                  The word "Sea" (Al-Bahr) appears 32 times. The word "Land" (Al-Barr) appears 13 times.
                  The sum is 45.
                </p>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-blue-600">Sea (32/45)</span>
                      <span>71.1%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                      <div className="bg-blue-500 h-full w-[71.1%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-amber-700">Land (13/45)</span>
                      <span>28.9%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                      <div className="bg-amber-600 h-full w-[28.9%]"></div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-blue-50 rounded-lg text-xs text-blue-800 border border-blue-100">
                  Modern science confirms the ratio of water to land on Earth is exactly ~71% to ~29%.
                </div>
              </div>
            </div>

            {/* Miracle 2: Iron */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 group">
              <div className="h-3 bg-slate-600"></div>
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <Anchor className="w-8 h-8 text-slate-600" />
                  <h3 className="text-xl font-bold text-slate-800">The Iron (Al-Hadid)</h3>
                </div>
                <p className="text-slate-600 mb-6 text-sm leading-relaxed">
                  Surah Al-Hadid (Iron) is the 57th chapter. It sits right in the center of the Quran.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-center">
                    <div className="text-3xl font-black text-slate-700">57</div>
                    <div className="text-xs uppercase tracking-wider text-slate-500 mt-1">Surah Number</div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-center">
                    <div className="text-3xl font-black text-slate-700">57</div>
                    <div className="text-xs uppercase tracking-wider text-slate-500 mt-1">Iron Isotope</div>
                  </div>
                </div>

                <div className="mt-6 space-y-2 text-sm text-slate-600">
                  <p>• The numerical value (Gematria) of the word "Al-Hadid" is exactly 57.</p>
                  <p>• The atomic number of Iron is 26. The gematria of "Hadid" (without Al) is 26.</p>
                </div>
              </div>
            </div>

            {/* Miracle 3: The Golden Ratio */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300 group md:col-span-2">
              <div className="h-3 bg-yellow-500"></div>
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <BookOpen className="w-8 h-8 text-yellow-600" />
                  <h3 className="text-xl font-bold text-slate-800">The Golden Ratio (1.618)</h3>
                </div>
                <p className="text-slate-600 mb-4 text-sm leading-relaxed">
                  The Golden Ratio is found in nature, architecture, and aesthetics. It also appears in the Quran's geography.
                </p>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 text-sm text-yellow-900">
                  The verse 3:96 mentions the city of Mecca. If you measure the distance from the South Pole to Mecca, and from Mecca to the North Pole, the ratio is exactly 1.618 (Phi).
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 mt-12 text-center text-sm">
        <p>© 2025 Quranic Symmetry Project. Built for educational verification.</p>
        <p className="mt-2 text-slate-500">Statistical verification powered by pure JavaScript randomness.</p>
      </footer>
    </div>
  );
}
