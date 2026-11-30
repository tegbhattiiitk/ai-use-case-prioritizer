// Weighted score = w.value*value + w.feasibility*feasibility
//                  - w.cost*(cost scaled 0-5 against the costliest proposal)
//                  - w.risk*risk.
// Order of checks: no approved data -> investigate (a high score never
// overrides this); over budget -> defer; otherwise the top-scoring eligible
// proposal is the pilot and the rest are deferred.
export function score(p, weights, maxCost) {
  const costScaled = maxCost > 0 ? (p.costUsd / maxCost) * 5 : 0;
  return Number((weights.value * p.value + weights.feasibility * p.feasibility - weights.cost * costScaled - weights.risk * p.risk).toFixed(4));
}

export function recommend(proposals, weights, budget) {
  const maxCost = Math.max(...proposals.map((p) => p.costUsd));
  const scored = proposals.map((p) => ({ ...p, score: score(p, weights, maxCost) }));
  const eligible = scored.filter((p) => p.dataApproved && p.costUsd <= budget).sort((a, b) => b.score - a.score);
  const topId = eligible[0]?.id ?? null;
  const rows = scored.map((p) => {
    let recommendation, reason;
    if (!p.dataApproved) { recommendation = 'investigate'; reason = 'No approved data yet - resolve data access before any pilot, however high the value.'; }
    else if (p.costUsd > budget) { recommendation = 'defer'; reason = `Cost ${p.costUsd} exceeds the ${budget} budget.`; }
    else if (p.id === topId) { recommendation = 'pilot'; reason = 'Highest weighted score among proposals with approved data and affordable cost.'; }
    else { recommendation = 'defer'; reason = 'Eligible, but another eligible proposal scores higher.'; }
    return { ...p, recommendation, reason };
  });
  return { rows: rows.sort((a, b) => b.score - a.score), topEligibleId: topId };
}
