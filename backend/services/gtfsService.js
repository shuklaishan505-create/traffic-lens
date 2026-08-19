const fs = require('fs');
const path = require('path');

const GTFS_DIR = path.join(__dirname, '../data/gtfs');

class GTFSService {
  constructor() {
    this.agencies = new Map();
    this.calendars = new Map();
    this.routes = new Map();
    this.stops = new Map();
    this.trips = new Map();
    this.stopTimesByTrip = new Map();
    this.stopTimesByStop = new Map();
    this.routeStopsMap = new Map(); // routeId -> ordered array of stops
    this.stopRoutesMap = new Map(); // stopId -> Set of routeIds

    this.isLoaded = false;
    this.loadDataset();
  }

  // Parse CSV lines into array of objects handling commas and trims
  parseCSV(filePath) {
    if (!fs.existsSync(filePath)) {
      console.warn(`[GTFSService] Warning: GTFS file not found: ${filePath}`);
      return [];
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    const records = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Handle simple CSV splitting
      const values = line.split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = values[idx] !== undefined ? values[idx] : '';
      });
      records.push(obj);
    }

    return records;
  }

  loadDataset() {
    console.log('🔄 [GTFSService] Loading Official Delhi GTFS Static Datasets...');

    // 1. Agencies
    const rawAgencies = this.parseCSV(path.join(GTFS_DIR, 'agency.txt'));
    rawAgencies.forEach(a => {
      this.agencies.set(a.agency_id, a);
    });

    // 2. Calendar
    const rawCalendar = this.parseCSV(path.join(GTFS_DIR, 'calendar.txt'));
    rawCalendar.forEach(c => {
      this.calendars.set(c.service_id, c);
    });

    // 3. Stops
    const rawStops = this.parseCSV(path.join(GTFS_DIR, 'stops.txt'));
    rawStops.forEach(s => {
      const stopObj = {
        stop_id: s.stop_id,
        stop_code: s.stop_code,
        stop_name: s.stop_name,
        stop_lat: parseFloat(s.stop_lat),
        stop_lon: parseFloat(s.stop_lon),
        zone_id: s.zone_id || 'DELHI_NCT',
        location_type: s.location_type || '0'
      };
      this.stops.set(s.stop_id, stopObj);
    });

    // 4. Routes
    const rawRoutes = this.parseCSV(path.join(GTFS_DIR, 'routes.txt'));
    rawRoutes.forEach(r => {
      const agency = this.agencies.get(r.agency_id) || { agency_name: r.agency_id };
      const routeObj = {
        route_id: r.route_id,
        agency_id: r.agency_id,
        agency_name: agency.agency_name,
        route_short_name: r.route_short_name,
        route_long_name: r.route_long_name,
        route_type: r.route_type,
        mode_label: r.route_type === '1' ? 'Metro Rail' : 'Public Bus',
        route_color: r.route_color ? `#${r.route_color}` : '#0066CC',
        route_text_color: r.route_text_color ? `#${r.route_text_color}` : '#FFFFFF'
      };
      this.routes.set(r.route_id, routeObj);
    });

    // 5. Trips
    const rawTrips = this.parseCSV(path.join(GTFS_DIR, 'trips.txt'));
    rawTrips.forEach(t => {
      this.trips.set(t.trip_id, t);
    });

    // 6. Stop Times
    const rawStopTimes = this.parseCSV(path.join(GTFS_DIR, 'stop_times.txt'));
    rawStopTimes.forEach(st => {
      const parsedStopTime = {
        trip_id: st.trip_id,
        arrival_time: st.arrival_time,
        departure_time: st.departure_time,
        stop_id: st.stop_id,
        stop_sequence: parseInt(st.stop_sequence, 10),
        stop_headsign: st.stop_headsign || ''
      };

      // Index by trip
      if (!this.stopTimesByTrip.has(st.trip_id)) {
        this.stopTimesByTrip.set(st.trip_id, []);
      }
      this.stopTimesByTrip.get(st.trip_id).push(parsedStopTime);

      // Index by stop
      if (!this.stopTimesByStop.has(st.stop_id)) {
        this.stopTimesByStop.set(st.stop_id, []);
      }
      this.stopTimesByStop.get(st.stop_id).push(parsedStopTime);
    });

    // Sort stop times by sequence
    this.stopTimesByTrip.forEach((times) => {
      times.sort((a, b) => a.stop_sequence - b.stop_sequence);
    });

    // Build Route <-> Stops Associations
    this.trips.forEach((trip) => {
      const times = this.stopTimesByTrip.get(trip.trip_id) || [];
      if (!this.routeStopsMap.has(trip.route_id)) {
        this.routeStopsMap.set(trip.route_id, []);
      }

      const existingStops = this.routeStopsMap.get(trip.route_id);
      times.forEach(t => {
        const stop = this.stops.get(t.stop_id);
        if (stop && !existingStops.some(s => s.stop_id === stop.stop_id)) {
          existingStops.push(stop);
        }

        // Map stop to route
        if (!this.stopRoutesMap.has(t.stop_id)) {
          this.stopRoutesMap.set(t.stop_id, new Set());
        }
        this.stopRoutesMap.get(t.stop_id).add(trip.route_id);
      });
    });

    this.isLoaded = true;
    console.log(`✅ [GTFSService] GTFS Static Data Loaded Successfully:`);
    console.log(`   - Routes: ${this.routes.size}`);
    console.log(`   - Stops: ${this.stops.size}`);
    console.log(`   - Trips: ${this.trips.size}`);
    console.log(`   - Stop Times: ${rawStopTimes.length}`);
    console.log(`   - Agencies: ${this.agencies.size} (${Array.from(this.agencies.values()).map(a => a.agency_name).join(', ')})`);
  }

  getGTFSStats() {
    return {
      isLoaded: this.isLoaded,
      source: 'Delhi Open Transit Data (OTD) Platform',
      sourceUrl: 'https://otd.delhi.gov.in/',
      disclaimer: 'Static stop_times are approximate schedule estimates per official OTD specifications.',
      routesCount: this.routes.size,
      stopsCount: this.stops.size,
      tripsCount: this.trips.size,
      agencies: Array.from(this.agencies.values())
    };
  }

  getAllRoutes() {
    return Array.from(this.routes.values()).map(r => {
      const stops = this.routeStopsMap.get(r.route_id) || [];
      return {
        ...r,
        stopsCount: stops.length,
        originStop: stops[0]?.stop_name || 'Terminal 1',
        destinationStop: stops[stops.length - 1]?.stop_name || 'Terminal 2'
      };
    });
  }

  getRouteById(routeId) {
    const route = this.routes.get(routeId);
    if (!route) return null;

    const stops = this.getStopsForRoute(routeId);
    const trips = this.getTripsForRoute(routeId);

    return {
      ...route,
      stops,
      trips,
      totalStops: stops.length
    };
  }

  getAllStops() {
    return Array.from(this.stops.values()).map(s => {
      const routeIds = Array.from(this.stopRoutesMap.get(s.stop_id) || []);
      const servingRoutes = routeIds.map(id => {
        const r = this.routes.get(id);
        return r ? { route_id: r.route_id, short_name: r.route_short_name, mode: r.mode_label } : null;
      }).filter(Boolean);

      return {
        ...s,
        routesCount: servingRoutes.length,
        servingRoutes
      };
    });
  }

  getStopById(stopId) {
    const stop = this.stops.get(stopId);
    if (!stop) return null;

    const upcoming = this.getUpcomingScheduledServices(stopId);
    const routeIds = Array.from(this.stopRoutesMap.get(stopId) || []);
    const servingRoutes = routeIds.map(id => this.routes.get(id)).filter(Boolean);

    return {
      ...stop,
      servingRoutes,
      upcomingScheduledServices: upcoming
    };
  }

  getStopsForRoute(routeId) {
    return this.routeStopsMap.get(routeId) || [];
  }

  getTripsForRoute(routeId) {
    const matchedTrips = [];
    this.trips.forEach(t => {
      if (t.route_id === routeId) {
        const times = this.stopTimesByTrip.get(t.trip_id) || [];
        matchedTrips.push({
          ...t,
          firstDeparture: times[0]?.departure_time || 'N/A',
          lastArrival: times[times.length - 1]?.arrival_time || 'N/A',
          stopCount: times.length,
          schedule: times.map(time => {
            const stop = this.stops.get(time.stop_id);
            return {
              stop_id: time.stop_id,
              stop_name: stop?.stop_name || time.stop_id,
              stop_sequence: time.stop_sequence,
              arrival_time: time.arrival_time,
              departure_time: time.departure_time
            };
          })
        });
      }
    });
    return matchedTrips;
  }

  getStopTimes(tripId) {
    return this.stopTimesByTrip.get(tripId) || [];
  }

  searchStops(query) {
    if (!query) return this.getAllStops().slice(0, 10);
    const q = query.toLowerCase().trim();
    return Array.from(this.stops.values())
      .filter(s => s.stop_name.toLowerCase().includes(q) || s.stop_code.toLowerCase().includes(q) || s.stop_id.toLowerCase().includes(q))
      .map(s => {
        const routeIds = Array.from(this.stopRoutesMap.get(s.stop_id) || []);
        return {
          ...s,
          routesCount: routeIds.length,
          routes: routeIds.map(id => this.routes.get(id)?.route_short_name).filter(Boolean)
        };
      });
  }

  searchRoutes(query) {
    if (!query) return this.getAllRoutes();
    const q = query.toLowerCase().trim();
    return this.getAllRoutes().filter(r => 
      r.route_short_name.toLowerCase().includes(q) ||
      r.route_long_name.toLowerCase().includes(q) ||
      r.agency_name.toLowerCase().includes(q)
    );
  }

  getUpcomingScheduledServices(stopId, limit = 6) {
    const times = this.stopTimesByStop.get(stopId) || [];
    const now = new Date();
    const currentHHMMSS = [
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0'),
      String(now.getSeconds()).padStart(2, '0')
    ].join(':');

    // Find services scheduled for today
    const services = times.map(st => {
      const trip = this.trips.get(st.trip_id);
      const route = trip ? this.routes.get(trip.route_id) : null;
      return {
        trip_id: st.trip_id,
        route_id: route?.route_id || 'UNKNOWN',
        route_number: route?.route_short_name || 'N/A',
        route_name: route?.route_long_name || 'N/A',
        agency: route?.agency_name || 'DTC',
        mode: route?.mode_label || 'Bus',
        headsign: trip?.trip_headsign || route?.route_long_name || 'Destination',
        scheduled_arrival: st.arrival_time,
        scheduled_departure: st.departure_time,
        stop_sequence: st.stop_sequence,
        isApproximateEstimate: true,
        sourceTag: 'REAL_GTFS_SCHEDULED'
      };
    });

    // Sort by scheduled arrival
    services.sort((a, b) => a.scheduled_arrival.localeCompare(b.scheduled_arrival));

    return services.slice(0, limit);
  }
}

// Singleton GTFS service instance
const gtfsService = new GTFSService();

module.exports = gtfsService;
