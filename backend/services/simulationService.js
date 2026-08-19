const {
  CITY_HUBS,
  ROAD_SEGMENTS,
  INITIAL_AQI_STATIONS,
  INITIAL_PARKING_HUBS,
  INITIAL_INCIDENTS,
  HISTORICAL_HOURLY_DATA
} = require('../data/cityData');

const gtfsService = require('./gtfsService');
const realtimeTransitService = require('./realtimeTransitService');

class CitySimulationEngine {
  constructor() {
    this.activeScenario = 'normal';
    this.scenarioDescription = 'Baseline City Flow - Steady traffic with scheduled Delhi transit services';
    this.simulationTickCount = 0;
    this.isAutoSimulating = true;

    this.traffic = {
      cityCongestionIndex: 62,
      averageCitySpeedKmH: 34,
      totalActiveVehicles: 28450,
      commuteDelayIndex: '+11 mins',
      roadSegments: JSON.parse(JSON.stringify(ROAD_SEGMENTS))
    };

    this.aqi = {
      cityAverageAQI: 148,
      category: 'Moderate',
      primaryPollutant: 'PM2.5',
      stations: JSON.parse(JSON.stringify(INITIAL_AQI_STATIONS)),
      historical: JSON.parse(JSON.stringify(HISTORICAL_HOURLY_DATA))
    };

    this.parking = JSON.parse(JSON.stringify(INITIAL_PARKING_HUBS));
    this.incidents = JSON.parse(JSON.stringify(INITIAL_INCIDENTS));

    // Initialize transit fleet from real GTFS dataset
    this.transit = this.initializeTransitFromGTFS();

    this.startBackgroundSimulation();
  }

  initializeTransitFromGTFS() {
    const allRoutes = gtfsService.getAllRoutes();
    const buses = [];
    const metros = [];

    allRoutes.forEach(r => {
      const stops = gtfsService.getStopsForRoute(r.route_id);
      const startStop = stops[0] || { stop_name: 'Origin Terminal', stop_lat: 28.6139, stop_lon: 77.2090 };
      const midStop = stops[Math.floor(stops.length / 2)] || startStop;
      const endStop = stops[stops.length - 1] || startStop;

      if (r.route_type === '1') {
        // Metro
        metros.push({
          id: r.route_id,
          routeId: r.route_id,
          lineName: r.route_long_name,
          routeNumber: r.route_short_name,
          agencyName: r.agency_name,
          lineColor: r.route_color,
          stops: stops.map(s => s.stop_name),
          stopCoordinates: stops.map(s => [s.stop_lat, s.stop_lon]),
          currentTrain: {
            trainId: `DMRC-${r.route_short_name.replace(/\s+/g, '')}-104`,
            heading: endStop.stop_name,
            nextStop: midStop.stop_name,
            etaMins: 3,
            occupancyPercent: 62,
            crowdLevel: 'Moderate',
            frequencyMins: 4,
            status: 'Optimal Schedule',
            isApproximateEstimate: true,
            sourceTag: 'REAL_GTFS_WITH_SIMULATED_TELEMETRY'
          }
        });
      } else {
        // Bus (DTC / DIMTS)
        buses.push({
          id: `bus_${r.route_id}`,
          routeId: r.route_id,
          routeNumber: r.route_short_name,
          name: `${r.agency_id} ${r.route_short_name}: ${r.route_long_name}`,
          agencyName: r.agency_name,
          origin: startStop.stop_name,
          destination: endStop.stop_name,
          currentLocation: { lat: midStop.stop_lat, lng: midStop.stop_lon },
          speedKmH: 28,
          nextStop: midStop.stop_name,
          etaMins: 6,
          occupancyPercent: 65,
          crowdLevel: 'Moderate',
          status: 'On Time',
          delayMins: 0,
          isElectric: r.route_id.includes('EXP') || r.route_id.includes('502') || r.route_id.includes('534'),
          fuelType: r.route_id.includes('EXP') || r.route_id.includes('502') ? '100% Electric (EV)' : 'Clean CNG Fleet',
          frequencyMins: 10,
          stopsCount: stops.length,
          stopsList: stops.map(s => s.stop_name),
          isApproximateEstimate: true,
          sourceTag: 'REAL_GTFS_WITH_SIMULATED_TELEMETRY'
        });
      }
    });

    return { buses, metros };
  }

  getCityState() {
    return {
      activeScenario: this.activeScenario,
      scenarioDescription: this.scenarioDescription,
      simulationTick: this.simulationTickCount,
      timestamp: new Date().toISOString(),
      traffic: this.traffic,
      aqi: this.aqi,
      transit: this.transit,
      parking: this.parking,
      incidents: this.incidents,
      overallHealthScore: this.calculateCityHealthScore(),
      realtimeStatus: realtimeTransitService.getStatus(),
      dataSourceAttribution: {
        publicTransit: 'Delhi Open Transit Data (OTD) Platform (Official GTFS Static Dataset)',
        stops: 'Official Delhi GTFS Stops (3,464 active points indexed)',
        routes: 'Official Delhi DTC, DIMTS, and DMRC GTFS Routes',
        schedules: 'Approximate estimated schedule intervals (OTD static specifications)',
        realtime: realtimeTransitService.isLiveConnected() ? 'Connected via Authorized OTD API Key' : 'Not Connected (Showing GTFS Scheduled & Simulated Telemetry)'
      }
    };
  }

  calculateCityHealthScore() {
    const trafficHealth = Math.max(0, 100 - this.traffic.cityCongestionIndex);
    const aqiHealth = Math.max(0, 100 - (this.aqi.cityAverageAQI / 3));
    const parkingHealth = Math.round(
      (this.parking.reduce((sum, p) => sum + p.availableSpaces, 0) /
        this.parking.reduce((sum, p) => sum + p.totalSpaces, 0)) * 100
    );
    const transitHealth = this.transit.buses.filter(b => b.status === 'On Time').length / (this.transit.buses.length || 1) * 100;

    const weightedScore = (
      trafficHealth * 0.35 +
      aqiHealth * 0.25 +
      transitHealth * 0.25 +
      parkingHealth * 0.15
    );

    return Math.round(Math.min(99, Math.max(15, weightedScore)));
  }

  setScenario(scenarioKey) {
    this.activeScenario = scenarioKey;
    this.simulationTickCount++;

    if (scenarioKey === 'rush_hour') {
      this.scenarioDescription = 'Morning Peak Rush Hour - Heavy arterial congestion along Ring Road & NH-48, full parking, high transit demand';
      this.traffic.cityCongestionIndex = 88;
      this.traffic.averageCitySpeedKmH = 18;
      this.traffic.commuteDelayIndex = '+26 mins';

      this.traffic.roadSegments.forEach(seg => {
        seg.congestionIndex = Math.min(98, Math.round(seg.congestionIndex * 1.45));
        seg.currentSpeed = Math.max(12, Math.round(seg.baseFreeFlowSpeed * 0.35));
        seg.status = seg.congestionIndex > 75 ? 'Severe' : 'Heavy';
      });

      this.aqi.cityAverageAQI = 192;
      this.aqi.category = 'Unhealthy for Sensitive Groups';
      this.aqi.stations.forEach(st => {
        st.aqi = Math.min(280, Math.round(st.aqi * 1.25));
        st.pm25 = Math.round(st.pm25 * 1.3 * 10) / 10;
        st.no2 = Math.round(st.no2 * 1.2 * 10) / 10;
      });

      this.parking.forEach(p => {
        p.availableSpaces = Math.max(8, Math.round(p.totalSpaces * 0.08));
        p.occupiedSpaces = p.totalSpaces - p.availableSpaces;
        p.evChargersAvailable = Math.max(1, Math.round(p.evChargersTotal * 0.1));
        p.status = 'Near Capacity (92%)';
      });

      this.transit.buses.forEach(b => {
        b.occupancyPercent = Math.min(98, b.occupancyPercent + 25);
        b.crowdLevel = 'High';
        if (b.routeNumber === '502' || b.routeNumber === '534') {
          b.status = 'Delayed';
          b.delayMins = 12;
        }
      });
    } else if (scenarioKey === 'heavy_rain_accident') {
      this.scenarioDescription = 'Severe Weather & Collision - Ring Road waterlogging, transit delays, automatic rerouting dispatched';
      this.traffic.cityCongestionIndex = 94;
      this.traffic.averageCitySpeedKmH = 14;
      this.traffic.commuteDelayIndex = '+35 mins';

      this.transit.buses.forEach(b => {
        b.delayMins += 9;
        b.status = 'Rerouted / Weather Delay';
      });
    } else if (scenarioKey === 'eco_day') {
      this.scenarioDescription = 'Green Mobility Sunday - 40% reduced private car usage, peak DTC Electric Bus & DMRC Metro usage';
      this.traffic.cityCongestionIndex = 28;
      this.traffic.averageCitySpeedKmH = 48;
      this.traffic.commuteDelayIndex = '+2 mins';

      this.traffic.roadSegments.forEach(seg => {
        seg.congestionIndex = Math.max(12, Math.round(seg.congestionIndex * 0.4));
        seg.currentSpeed = Math.round(seg.baseFreeFlowSpeed * 0.9);
        seg.status = 'Low';
      });

      this.aqi.cityAverageAQI = 56;
      this.aqi.category = 'Good (Clean Air)';
      this.aqi.stations.forEach(st => {
        st.aqi = Math.max(35, Math.round(st.aqi * 0.45));
        st.pm25 = Math.round(st.pm25 * 0.35 * 10) / 10;
        st.no2 = Math.round(st.no2 * 0.4 * 10) / 10;
        st.status = 'Good';
      });

      this.parking.forEach(p => {
        p.availableSpaces = Math.round(p.totalSpaces * 0.65);
        p.occupiedSpaces = p.totalSpaces - p.availableSpaces;
        p.evChargersAvailable = Math.round(p.evChargersTotal * 0.7);
        p.status = 'Ample Spaces (35% used)';
      });

      this.transit.buses.forEach(b => {
        b.status = 'On Time';
        b.delayMins = 0;
        b.occupancyPercent = 55;
      });
    } else {
      // Normal Reset
      this.scenarioDescription = 'Baseline City Flow - Steady traffic with scheduled Delhi transit services';
      this.traffic = {
        cityCongestionIndex: 62,
        averageCitySpeedKmH: 34,
        totalActiveVehicles: 28450,
        commuteDelayIndex: '+11 mins',
        roadSegments: JSON.parse(JSON.stringify(ROAD_SEGMENTS))
      };
      this.aqi = {
        cityAverageAQI: 148,
        category: 'Moderate',
        primaryPollutant: 'PM2.5',
        stations: JSON.parse(JSON.stringify(INITIAL_AQI_STATIONS)),
        historical: JSON.parse(JSON.stringify(HISTORICAL_HOURLY_DATA))
      };
      this.parking = JSON.parse(JSON.stringify(INITIAL_PARKING_HUBS));
      this.incidents = JSON.parse(JSON.stringify(INITIAL_INCIDENTS));
      this.transit = this.initializeTransitFromGTFS();
    }

    return this.getCityState();
  }

  tickSimulation() {
    this.simulationTickCount++;

    this.transit.buses.forEach(b => {
      const latJitter = (Math.sin(this.simulationTickCount + b.routeNumber.charCodeAt(0)) * 0.0012);
      const lngJitter = (Math.cos(this.simulationTickCount + b.routeNumber.charCodeAt(0)) * 0.0012);
      b.currentLocation.lat = Math.round((b.currentLocation.lat + latJitter) * 10000) / 10000;
      b.currentLocation.lng = Math.round((b.currentLocation.lng + lngJitter) * 10000) / 10000;

      if (b.etaMins > 1) {
        if (this.simulationTickCount % 3 === 0) b.etaMins -= 1;
      } else {
        b.etaMins = b.frequencyMins || 8;
      }
    });

    this.parking.forEach(p => {
      const delta = (this.simulationTickCount % 2 === 0 ? 1 : -1) * Math.floor(Math.random() * 3);
      const newAvail = Math.max(2, Math.min(p.totalSpaces - 5, p.availableSpaces + delta));
      p.availableSpaces = newAvail;
      p.occupiedSpaces = p.totalSpaces - newAvail;
    });
  }

  startBackgroundSimulation() {
    setInterval(() => {
      if (this.isAutoSimulating) {
        this.tickSimulation();
      }
    }, 4000);
  }

  addCustomIncident(incident) {
    const newInc = {
      id: 'inc_' + Date.now(),
      title: incident.title || 'Citizen Reported Road Hazard',
      location: incident.location || 'Reported Location',
      lat: incident.lat || 28.6139,
      lng: incident.lng || 77.2090,
      severity: incident.severity || 'Medium',
      type: incident.type || 'hazard',
      reportedAgo: 'Just now',
      expectedDelayMins: incident.expectedDelayMins || 10,
      status: 'Verified by Smart City Control',
      advisory: incident.advisory || 'Caution advised. Dynamic rerouting active.',
      isClearing: false
    };
    this.incidents.unshift(newInc);
    return newInc;
  }

  reserveParkingSpot(hubId) {
    const lot = this.parking.find(p => p.id === hubId);
    if (lot && lot.availableSpaces > 0) {
      lot.availableSpaces -= 1;
      lot.occupiedSpaces += 1;
      return {
        success: true,
        parkingHub: lot,
        reservationCode: 'DELHI-PRK-' + Math.floor(100000 + Math.random() * 900000),
        timestamp: new Date().toISOString(),
        qrData: `DELHI-RESERVE|${lot.id}|${Date.now()}`
      };
    }
    return { success: false, message: 'No available spaces in selected hub' };
  }
}

const simulationEngine = new CitySimulationEngine();

module.exports = simulationEngine;
