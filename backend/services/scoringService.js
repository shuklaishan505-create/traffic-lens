/**
 * Smart Transportation Scoring Service
 * 
 * Implements the normalized multi-criteria utility algorithm:
 * Smart Score = 100 - (
 *   0.40 * normalizedTime +
 *   0.25 * normalizedTraffic +
 *   0.20 * normalizedCO2 +
 *   0.15 * normalizedCost
 * )
 * 
 * NORMALIZATION LOGIC:
 * All four metrics are converted into a standardized 0-100 penalty scale:
 * 0 = Best possible performance (0 penalty / no drawback)
 * 100 = Worst possible performance (maximum penalty)
 * 
 * Subtracting the weighted sum of penalties from 100 produces an intuitive 0-100 Score
 * where 100 is an optimal, frictionless, zero-emission journey and 0 is severe gridlock.
 */

// Normalization baseline constants for realistic urban journeys (5 - 35 km)
const NORMALIZATION_BOUNDS = {
  // Travel time per km benchmark (mins)
  minMinutesPerKm: 0.8,   // ~75 km/h high-speed transit/highway
  maxMinutesPerKm: 4.5,   // ~13 km/h crawling in heavy congestion
  
  // Traffic congestion index (0 = empty road, 100 = total gridlock)
  minTrafficIndex: 0,
  maxTrafficIndex: 100,

  // CO2 emission in grams per passenger-km (g/km)
  minCO2PerKm: 0,         // Zero-emission active transport (Walking/Cycling)
  maxCO2PerKm: 220,       // Solo ICE passenger car (220g CO2/km)

  // Cost in INR per passenger-km
  minCostPerKm: 0,        // Free walking / personal active
  maxCostPerKm: 14.0      // Fuel + vehicle depreciation + parking amortized
};

/**
 * Normalizes raw metrics into [0, 100] penalty values
 * @param {Object} rawParams
 * @param {number} rawParams.durationMinutes - Total travel time in minutes
 * @param {number} rawParams.distanceKm - Total route distance in km
 * @param {number} rawParams.trafficIndex - Route congestion index (0 to 100)
 * @param {number} rawParams.co2Grams - Total estimated CO2 emission in grams
 * @param {number} rawParams.costINR - Total estimated cost in INR
 * @returns {Object} Normalized penalty metrics (0-100)
 */
function normalizeRouteMetrics({ durationMinutes, distanceKm, trafficIndex, co2Grams, costINR }) {
  const dist = Math.max(distanceKm, 1.0); // prevent divide-by-zero

  // 1. Time Normalization: time-efficiency relative to distance
  const minutesPerKm = durationMinutes / dist;
  const timePenalty = ((minutesPerKm - NORMALIZATION_BOUNDS.minMinutesPerKm) / 
    (NORMALIZATION_BOUNDS.maxMinutesPerKm - NORMALIZATION_BOUNDS.minMinutesPerKm)) * 100;
  const normalizedTime = Math.min(100, Math.max(0, timePenalty));

  // 2. Traffic Normalization: congestion severity penalty
  const trafficPenalty = ((trafficIndex - NORMALIZATION_BOUNDS.minTrafficIndex) / 
    (NORMALIZATION_BOUNDS.maxTrafficIndex - NORMALIZATION_BOUNDS.minTrafficIndex)) * 100;
  const normalizedTraffic = Math.min(100, Math.max(0, trafficPenalty));

  // 3. CO2 Normalization: emission intensity per km
  const co2PerKm = co2Grams / dist;
  const co2Penalty = ((co2PerKm - NORMALIZATION_BOUNDS.minCO2PerKm) / 
    (NORMALIZATION_BOUNDS.maxCO2PerKm - NORMALIZATION_BOUNDS.minCO2PerKm)) * 100;
  const normalizedCO2 = Math.min(100, Math.max(0, co2Penalty));

  // 4. Cost Normalization: monetary expenditure per km
  const costPerKm = costINR / dist;
  const costPenalty = ((costPerKm - NORMALIZATION_BOUNDS.minCostPerKm) / 
    (NORMALIZATION_BOUNDS.maxCostPerKm - NORMALIZATION_BOUNDS.minCostPerKm)) * 100;
  const normalizedCost = Math.min(100, Math.max(0, costPenalty));

  return {
    normalizedTime: Math.round(normalizedTime * 10) / 10,
    normalizedTraffic: Math.round(normalizedTraffic * 10) / 10,
    normalizedCO2: Math.round(normalizedCO2 * 10) / 10,
    normalizedCost: Math.round(normalizedCost * 10) / 10
  };
}

/**
 * Calculates the final Smart Transportation Score using the official formula:
 * Smart Score = 100 - (0.40 * normalizedTime + 0.25 * normalizedTraffic + 0.20 * normalizedCO2 + 0.15 * normalizedCost)
 */
function calculateSmartScore(normalized) {
  const penalty = (
    0.40 * normalized.normalizedTime +
    0.25 * normalized.normalizedTraffic +
    0.20 * normalized.normalizedCO2 +
    0.15 * normalized.normalizedCost
  );

  const rawScore = 100 - penalty;
  return Math.max(1, Math.min(99, Math.round(rawScore)));
}

/**
 * Evaluates an entire list of candidate routes and attaches scores and recommendation rationale
 */
function scoreAndRankRoutes(routes) {
  const scoredRoutes = routes.map((route, index) => {
    const normalized = normalizeRouteMetrics({
      durationMinutes: route.durationMinutes,
      distanceKm: route.distanceKm,
      trafficIndex: route.trafficIndex,
      co2Grams: route.co2Grams,
      costINR: route.costINR
    });

    const smartScore = calculateSmartScore(normalized);

    return {
      ...route,
      routeKey: route.routeKey || `Route ${String.fromCharCode(65 + index)}`,
      normalizedMetrics: normalized,
      smartScore: smartScore,
      scoreBreakdown: {
        timeContribution: Math.round(0.40 * normalized.normalizedTime * 10) / 10,
        trafficContribution: Math.round(0.25 * normalized.normalizedTraffic * 10) / 10,
        co2Contribution: Math.round(0.20 * normalized.normalizedCO2 * 10) / 10,
        costContribution: Math.round(0.15 * normalized.normalizedCost * 10) / 10,
        totalPenalty: Math.round((100 - smartScore) * 10) / 10
      }
    };
  });

  // Sort strictly by highest smartScore (NOT fastest time)
  scoredRoutes.sort((a, b) => b.smartScore - a.smartScore);

  // Mark the #1 route as recommended
  if (scoredRoutes.length > 0) {
    scoredRoutes[0].isRecommended = true;

    // Generate smart comparative explanation
    const best = scoredRoutes[0];
    const fastest = [...scoredRoutes].sort((a, b) => a.durationMinutes - b.durationMinutes)[0];

    if (best.id !== fastest.id) {
      const timeDiff = best.durationMinutes - fastest.durationMinutes;
      const co2SavingsKg = ((fastest.co2Grams - best.co2Grams) / 1000).toFixed(1);
      const costSavingsINR = Math.round(fastest.costINR - best.costINR);

      best.recommendationRationale = `Recommended over the fastest option (${fastest.name}): Takes ${timeDiff > 0 ? `${timeDiff} mins longer` : 'similar time'}, but reduces CO₂ by ${co2SavingsKg} kg and saves ₹${costSavingsINR} with significantly lighter traffic.`;
    } else {
      best.recommendationRationale = `Optimal route balancing fast commute time (${best.durationMinutes} mins), low congestion (${best.trafficLevel}), and minimal environmental impact.`;
    }
  }

  return scoredRoutes;
}

module.exports = {
  NORMALIZATION_BOUNDS,
  normalizeRouteMetrics,
  calculateSmartScore,
  scoreAndRankRoutes
};
