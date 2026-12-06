const RELEVANT_TERMS = [
  "low",
  "high",
  "mid",
  "index",
  "indices",
  "array",
  "binary",
  "search",
  "target",
  "step",
  "iteration",
  "floor",
  "element",
  "half",
  "split",
  "left",
  "right",
  "start",
  "end",
  "don't know",
  "dont know",
  "help",
  "hint",
  "solution",
  "answer",
];

const RELEVANT_NUMBERS = new Set([
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "12",
  "17",
  "23",
  "31",
  "38",
  "42",
  "56",
]);

export function isLikelyOffTopic(message: string): boolean {
  const lower = message.trim().toLowerCase();
  if (lower.length === 0) {
    return false;
  }

  for (const term of RELEVANT_TERMS) {
    if (lower.includes(term)) {
      return false;
    }
  }

  const numberTokens = lower.match(/\b\d+\b/g) ?? [];
  for (const num of numberTokens) {
    if (RELEVANT_NUMBERS.has(num)) {
      return false;
    }
  }

  return true;
}
