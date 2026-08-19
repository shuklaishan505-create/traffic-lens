/**
 * Dynamic Smart Recommendation Engine
 * Generates proactive, context-aware city mobility suggestions based on live state.
 */

function generateSmartRecommendations(cityState) {
  const recommendations = [];

  const { traffic, aqi, transit, parking, incidents, activeScenario } = cityState;

  // 1. Traffic vs Public Transit Recommendation
  if (traffic.cityCongestionIndex > 65) {
    recommendations.push({
      id: 'rec_metro_shift',
      category: 'Transit Switch',
      type: 'warning',
      icon: 'Train',
      title: 'Heavy Arterial Traffic Detected',
      message: 'Highway congestion is at 78%. Switching to Blue Metro Line (M1) will bypass road bottlenecks and save ~18 minutes.',
      actionLabel: 'View Metro Timetable',
      targetModule: 'transit'
    });
  }

  // 2. Air Quality & Eco-Commute Recommendation
  if (aqi.cityAverageAQI > 150) {
    recommendations.push({
      id: 'rec_aqi_alert',
      category: 'Air Quality & Health',
      type: 'danger',
      icon: 'ShieldAlert',
      title: 'Pollution Spike in Central & Old Town Zones',
      message: 'AQI reached 182 in Cyber Corridor. Commuting via Multi-Modal Metro or AC Electric Buses reduces exposure to PM2.5 by 85%.',
      actionLabel: 'Check Pollution Map',
      targetModule: 'aqi'
    });
  } else {
    recommendations.push({
      id: 'rec_eco_savings',
      category: 'Carbon Offset',
      type: 'success',
      icon: 'Leaf',
      title: 'Eco-Friendly Route Advantage',
      message: 'Choosing Multi-Modal E-Bike + Metro eliminates approx. 2.4 kg of CO₂ compared to solo driving.',
      actionLabel: 'Plan Green Journey',
      targetModule: 'routes'
    });
  }

  // 3. Smart Parking Recommendation
  const techParkLot = parking.find(p => p.id === 'park_techpark');
  if (techParkLot && (techParkLot.availableSpaces / techParkLot.totalSpaces) < 0.20) {
    recommendations.push({
      id: 'rec_parking_tight',
      category: 'Smart Parking',
      type: 'warning',
      icon: 'SquareParking',
      title: 'Cyber Tech Park Garage Almost Full',
      message: `Only ${techParkLot.availableSpaces} spaces remain (${Math.round((techParkLot.occupiedSpaces / techParkLot.totalSpaces) * 100)}% full). Reserve a spot now or use Metro Intermodal Hub.`,
      actionLabel: 'Reserve Parking Slot',
      targetModule: 'parking'
    });
  }

  // 4. Optimal Public Bus recommendation
  const fastBus = transit.buses.find(b => b.status === 'On Time' && b.etaMins <= 8);
  if (fastBus) {
    recommendations.push({
      id: 'rec_bus_fast',
      category: 'Public Bus Fleet',
      type: 'info',
      icon: 'Bus',
      title: `Bus ${fastBus.routeNumber} Arriving in ${fastBus.etaMins} mins`,
      message: `${fastBus.name} has ${100 - fastBus.occupancyPercent}% seats open and is operating with 100% Electric powertrain.`,
      actionLabel: 'Track Bus',
      targetModule: 'transit'
    });
  }

  // 5. Departure Timing AI recommendation
  if (activeScenario === 'rush_hour') {
    recommendations.push({
      id: 'rec_departure_shift',
      category: 'AI Timing Optimization',
      type: 'info',
      icon: 'Clock',
      title: 'Departure Window Advisory',
      message: 'Rush-hour peak is building. Leaving 20 minutes earlier or shifting to rail transit reduces door-to-door commute time by 26%.',
      actionLabel: 'View AI Predictions',
      targetModule: 'predictions'
    });
  }

  return recommendations;
}

module.exports = {
  generateSmartRecommendations
};
