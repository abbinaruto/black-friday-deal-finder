// The honest "is it really a deal" signal. Each deal carries a verdict and
// the evidence behind it; this file only turns the verdict into the words
// and the badge class the page shows.

export const VERDICTS = {
  "new-low": { label: "NEW LOW", rank: 0, note: "Lowest price reported this season" },
  strong: { label: "STRONG PRICE", rank: 1, note: "A real cut on a current product" },
  routine: { label: "ROUTINE SALE", rank: 2, note: "A fair cut, not a record" },
  modest: { label: "MODEST CUT", rank: 3, note: "A small saving — check before you buy" },
};

export function verdictLabel(verdict) {
  return (VERDICTS[verdict] || VERDICTS.routine).label;
}

export function verdictRank(verdict) {
  return (VERDICTS[verdict] || VERDICTS.routine).rank;
}
