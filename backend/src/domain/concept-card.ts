export interface TraceStep {
  iteration: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  comparison: string;
  action: string;
}

export interface ConceptCard {
  id: string;
  title: string;
  topic: string;
  notes: readonly string[];
  array: readonly number[];
  target: number;
  prompt: string;
  checkpoints: readonly string[];
  canonicalTrace: readonly TraceStep[];
  finalIndex: number;
  middleElementsInspected: number;
  referenceSolution: string;
}

export const BINARY_SEARCH_CONCEPT_CARD: ConceptCard = {
  id: "binary-search-trace-31",
  title: "Binary Search",
  topic: "Divide & Conquer Search on Sorted Arrays",
  notes: [
    "Binary search works on a sorted array using two boundary indices: low (initially 0) and high (initially array.length - 1).",
    "At each step, compute the middle index using integer division: mid = Math.floor((low + high) / 2).",
    "Compare array[mid] with the target:",
    "  - If array[mid] === target, the target is found at index mid.",
    "  - If array[mid] < target, discard the left half by setting low = mid + 1.",
    "  - If array[mid] > target, discard the right half by setting high = mid - 1.",
    "Repeat while low <= high. If the loop ends without a match, the target is not in the array.",
  ],
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
  target: 31,
  prompt:
    "Trace binary search on the sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56] (0-based indexing) to find target 31. Show each iteration's low, high, mid, and array[mid], then state the final index and how many middle elements were inspected.",
  checkpoints: [
    "Iteration 1: low=0, high=8 -> mid=4, array[4]=23 (< 31) -> update low=5",
    "Iteration 2: low=5, high=8 -> mid=6, array[6]=38 (> 31) -> update high=5",
    "Iteration 3: low=5, high=5 -> mid=5, array[5]=31 (== 31) -> Target found",
    "Final Index: 5 | Middle elements inspected: 3",
  ],
  canonicalTrace: [
    {
      iteration: 1,
      low: 0,
      high: 8,
      mid: 4,
      midValue: 23,
      comparison: "23 < 31",
      action: "update low = 5",
    },
    {
      iteration: 2,
      low: 5,
      high: 8,
      mid: 6,
      midValue: 38,
      comparison: "38 > 31",
      action: "update high = 5",
    },
    {
      iteration: 3,
      low: 5,
      high: 5,
      mid: 5,
      midValue: 31,
      comparison: "31 == 31",
      action: "Target found at index 5",
    },
  ],
  finalIndex: 5,
  middleElementsInspected: 3,
  referenceSolution: [
    "Binary Search Trace for target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56] (indices 0..8):",
    "1. Iteration 1: low = 0, high = 8 -> mid = floor((0 + 8) / 2) = 4, array[4] = 23. Since 23 < 31, update low = 4 + 1 = 5.",
    "2. Iteration 2: low = 5, high = 8 -> mid = floor((5 + 8) / 2) = 6, array[6] = 38. Since 38 > 31, update high = 6 - 1 = 5.",
    "3. Iteration 3: low = 5, high = 5 -> mid = floor((5 + 5) / 2) = 5, array[5] = 31. Since 31 == 31, target is found.",
    "Final Index: 5 | Middle elements inspected: 3 (indices 4, 6, 5).",
  ].join("\n"),
};
