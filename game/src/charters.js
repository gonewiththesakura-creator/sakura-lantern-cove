// Harbor Charter Contracts: tactical catch missions with bonus coin payouts.

export const CHARTERS = [
  {
    id: 'reef_golden_haul',
    title: 'Harbor Charter',
    summary: 'Catch Golden Mahi-Mahi & 2 Snappers',
    bonus: 180,
    requirements: [
      { speciesId: 'mahimahi', label: 'Mahi-Mahi', target: 1 },
      { speciesId: 'snapper', label: 'Snappers', target: 2 },
    ],
  },
  {
    id: 'thermocline_survey',
    title: 'Thermocline Charter',
    summary: 'Catch Spotted Eagle Ray & Coral Grouper',
    bonus: 260,
    requirements: [
      { speciesId: 'eagleray', label: 'Eagle Ray', target: 1 },
      { speciesId: 'grouper', label: 'Grouper', target: 1 },
    ],
  },
  {
    id: 'pelagic_crown',
    title: 'Pelagic Legend Charter',
    summary: 'Catch Regal Swordfish & Giant Manta',
    bonus: 420,
    requirements: [
      { speciesId: 'swordfish', label: 'Swordfish', target: 1 },
      { speciesId: 'manta', label: 'Giant Manta', target: 1 },
    ],
  },
];

export function createCharterState() {
  return {
    activeIndex: 0,
    counts: {},
    completedIds: [],
    totalBonusEarned: 0,
  };
}

export function getActiveCharter(charterState) {
  return CHARTERS[Math.min(charterState.activeIndex, CHARTERS.length - 1)];
}

export function recordCharterCatch(charterState, speciesId) {
  const charter = getActiveCharter(charterState);
  if (charterState.completedIds.includes(charter.id)) return { completed: false, bonus: 0, charter };

  const req = charter.requirements.find((r) => r.speciesId === speciesId);
  if (req) {
    const prev = charterState.counts[speciesId] || 0;
    charterState.counts[speciesId] = Math.min(req.target, prev + 1);
  }

  const allDone = charter.requirements.every((r) => (charterState.counts[r.speciesId] || 0) >= r.target);
  if (allDone) {
    charterState.completedIds.push(charter.id);
    charterState.totalBonusEarned += charter.bonus;
    if (charterState.activeIndex < CHARTERS.length - 1) {
      charterState.activeIndex += 1;
      charterState.counts = {};
    }
    return { completed: true, bonus: charter.bonus, charter };
  }
  return { completed: false, bonus: 0, charter };
}

export function formatCharterProgress(charterState) {
  const charter = getActiveCharter(charterState);
  const doneAll = charterState.completedIds.includes(charter.id);
  const progressParts = charter.requirements.map((r) => {
    const cur = doneAll ? r.target : charterState.counts[r.speciesId] || 0;
    return `${cur}/${r.target} ${r.label}`;
  });
  return {
    charter,
    doneAll,
    progressText: progressParts.join(' · '),
  };
}
