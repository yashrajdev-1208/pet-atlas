import { Request, Response } from 'express';
import axios from 'axios';

export interface PlaceItem {
  id: string;
  name: string;
  category: 'veterinary' | 'pharmacy' | 'pet_store';
  categoryLabel: string;
  street: string;
  address: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  phone: string;
  website: string;
  openingHours: string;
  doctorOrOperator: string;
  specialty: string;
  distanceKm: number;
  photo: string;
  googleMapsUrl: string;
  directionsUrl: string;
  source: string;
}

const placesCache = new Map<string, { expires: number; data: any }>();

const USER_AGENT = 'PetAtlas/2.0 (http://localhost:5000)';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function pickCategoryPhoto(category: 'veterinary' | 'pharmacy' | 'pet_store', idx: number): string {
  const vetPhotos = [
    '/public/hero_image.png',
    '/public/golden_retriever.jpg',
    '/public/pets_dataset/Golden_Retriever/Golden Retriever_1.jpg',
    '/public/pets_dataset/Labrador_Retriever/Labrador Retriever_1.jpg',
  ];
  const pharmacyPhotos = [
    '/public/pets_dataset/Beagle/Beagle_1.jpg',
    '/public/pets_dataset/Poodle/Poodle_1.jpg',
    '/public/hero.png',
  ];
  const petStorePhotos = [
    '/public/dog_bed.png',
    '/public/chew_rope_toy.png',
    '/public/leather_dog_collar.png',
    '/public/rope_toys.jpg',
  ];

  const pool =
    category === 'veterinary'
      ? vetPhotos
      : category === 'pharmacy'
      ? pharmacyPhotos
      : petStorePhotos;
  return pool[idx % pool.length];
}

function classifyOsmElement(tags: Record<string, string>): 'veterinary' | 'pharmacy' | 'pet_store' | null {
  if (tags.amenity === 'veterinary' || tags.healthcare === 'veterinary') return 'veterinary';
  if (tags.amenity === 'pharmacy' || tags.healthcare === 'pharmacy' || tags.shop === 'chemist') return 'pharmacy';
  if (tags.shop === 'pet' || tags.shop === 'pet_grooming' || tags.amenity === 'pet_shop') return 'pet_store';
  return null;
}

function formatCategoryLabel(cat: 'veterinary' | 'pharmacy' | 'pet_store'): string {
  if (cat === 'veterinary') return 'Veterinary Hospital & Doctors';
  if (cat === 'pharmacy') return 'Medicine Store / Pharmacy';
  return 'Pet Food & Supplies Store';
}

function buildAddressParts(tags: Record<string, string>, fallbackCity: string, fallbackState: string) {
  const house = tags['addr:housenumber'] || '';
  const street = tags['addr:street'] || tags['addr:road'] || tags['addr:place'] || '';
  const suburb = tags['addr:suburb'] || tags['addr:neighbourhood'] || '';
  const city = tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || fallbackCity || '';
  const state = tags['addr:state'] || fallbackState || '';
  const postcode = tags['addr:postcode'] || '';

  const streetLine = [house, street].filter(Boolean).join(' ').trim();
  const full =
    tags['addr:full'] ||
    [streetLine, suburb, city, state, postcode].filter(Boolean).join(', ') ||
    [city, state].filter(Boolean).join(', ');

  return {
    street: streetLine || suburb || (city ? `Near ${city} center` : 'Street listed on map'),
    address: full || 'See exact pin on map',
    city,
    state,
  };
}

async function geocodeLocation(locationQuery: string) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationQuery)}&format=json&addressdetails=1&limit=1`;
  const res = await axios.get(url, {
    headers: { 'User-Agent': USER_AGENT },
    timeout: 8000,
  });
  const first = Array.isArray(res.data) ? res.data[0] : null;
  if (!first) return null;

  const addr = first.address || {};
  return {
    lat: parseFloat(first.lat),
    lng: parseFloat(first.lon),
    displayName: String(first.display_name || locationQuery),
    city: addr.city || addr.town || addr.village || addr.county || locationQuery,
    state: addr.state || addr.region || '',
  };
}

async function reverseGeocode(lat: number, lng: number) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
  const res = await axios.get(url, {
    headers: { 'User-Agent': USER_AGENT },
    timeout: 8000,
  });
  const addr = res.data?.address || {};
  return {
    lat,
    lng,
    displayName: String(res.data?.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`),
    city: addr.city || addr.town || addr.village || addr.county || 'Your Location',
    state: addr.state || addr.region || '',
  };
}

async function queryOverpass(lat: number, lng: number, category: string, radiusMeters: number) {
  const clauses: string[] = [];
  if (category === 'all' || category === 'veterinary') {
    clauses.push(`nwr["amenity"="veterinary"](around:${radiusMeters},${lat},${lng});`);
    clauses.push(`nwr["healthcare"="veterinary"](around:${radiusMeters},${lat},${lng});`);
  }
  if (category === 'all' || category === 'pet_store') {
    clauses.push(`nwr["shop"="pet"](around:${radiusMeters},${lat},${lng});`);
    clauses.push(`nwr["shop"="pet_grooming"](around:${radiusMeters},${lat},${lng});`);
  }
  if (category === 'all' || category === 'pharmacy') {
    clauses.push(`nwr["amenity"="pharmacy"](around:${Math.min(radiusMeters, 10000)},${lat},${lng});`);
  }

  const query = `[out:json][timeout:14];(${clauses.join('')});out center 60;`;
  const endpoints = [
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await axios.post(
        endpoint,
        `data=${encodeURIComponent(query)}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': USER_AGENT,
          },
          timeout: 14000,
        }
      );
      if (res.data && Array.isArray(res.data.elements)) {
        return res.data.elements;
      }
    } catch (_err) {
      // Try next mirror
    }
  }
  return [];
}

async function queryPhotonFallback(lat: number, lng: number, category: string, city: string, state: string): Promise<PlaceItem[]> {
  const terms =
    category === 'veterinary'
      ? ['veterinary']
      : category === 'pharmacy'
      ? ['pharmacy']
      : category === 'pet_store'
      ? ['pet shop']
      : ['veterinary', 'pharmacy', 'pet shop'];

  const results: PlaceItem[] = [];
  let idx = 0;

  for (const term of terms) {
    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(term)}&lat=${lat}&lon=${lng}&limit=12`;
      const res = await axios.get(url, { headers: { 'User-Agent': USER_AGENT }, timeout: 7000 });
      const features = Array.isArray(res.data?.features) ? res.data.features : [];
      for (const f of features) {
        const p = f.properties || {};
        const coords = f.geometry?.coordinates || [];
        const pLng = Number(coords[0]);
        const pLat = Number(coords[1]);
        if (!p.name || Number.isNaN(pLat) || Number.isNaN(pLng)) continue;
        const dist = haversineKm(lat, lng, pLat, pLng);
        if (dist > 45) continue;

        const mappedCat: 'veterinary' | 'pharmacy' | 'pet_store' =
          term === 'veterinary' ? 'veterinary' : term === 'pharmacy' ? 'pharmacy' : 'pet_store';
        const streetLine = [p.housenumber, p.street].filter(Boolean).join(' ').trim();
        const address = [streetLine, p.city || city, p.state || state, p.postcode].filter(Boolean).join(', ');

        results.push({
          id: `photon-${p.osm_id || idx}`,
          name: p.name,
          category: mappedCat,
          categoryLabel: formatCategoryLabel(mappedCat),
          street: streetLine || p.district || `Near ${p.city || city}`,
          address: address || `${p.city || city}, ${p.state || state}`,
          city: p.city || city,
          state: p.state || state,
          lat: pLat,
          lng: pLng,
          phone: 'Check clinic listing on Google Maps',
          website: '',
          openingHours: 'Check local hours on Google Maps',
          doctorOrOperator: mappedCat === 'veterinary' ? 'Licensed Veterinary Staff' : 'Store Staff',
          specialty: mappedCat === 'veterinary' ? 'Veterinary Care & Consultation' : mappedCat === 'pharmacy' ? 'Pet & Veterinary Medicines' : 'Pet Food & Supplies',
          distanceKm: dist,
          photo: pickCategoryPhoto(mappedCat, idx++),
          googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${pLat},${pLng}`,
          directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${pLat},${pLng}`,
          source: 'OpenStreetMap / Photon',
        });
      }
    } catch (_err) {
      // ignore individual term failure
    }
  }
  return results;
}

export const searchPlaces = async (req: Request, res: Response): Promise<void> => {
  try {
    const location = String(req.query.location || '').trim();
    const category = String(req.query.category || 'all').trim().toLowerCase();
    const qLat = req.query.lat ? parseFloat(String(req.query.lat)) : NaN;
    const qLng = req.query.lng ? parseFloat(String(req.query.lng)) : NaN;

    const cacheKey = `${location.toLowerCase()}|${Number.isNaN(qLat) ? '' : qLat.toFixed(3)}|${Number.isNaN(qLng) ? '' : qLng.toFixed(3)}|${category}`;
    const cached = placesCache.get(cacheKey);
    if (cached && cached.expires > Date.now()) {
      res.json(cached.data);
      return;
    }

    let center: { lat: number; lng: number; displayName: string; city: string; state: string } | null = null;
    if (!Number.isNaN(qLat) && !Number.isNaN(qLng)) {
      try {
        center = await reverseGeocode(qLat, qLng);
      } catch (_err) {
        center = { lat: qLat, lng: qLng, displayName: 'Current Location', city: 'Your Area', state: '' };
      }
    } else {
      const targetQuery = location || 'San Francisco, CA';
      center = await geocodeLocation(targetQuery);
    }

    if (!center) {
      res.status(404).json({
        message: `Could not find location "${location}". Try entering a city and state (e.g., "Austin, TX" or "Mumbai, Maharashtra").`,
      });
      return;
    }

    let elements = await queryOverpass(center.lat, center.lng, category, 15000);
    if (elements.length < 4) {
      const wider = await queryOverpass(center.lat, center.lng, category, 30000);
      if (wider.length > elements.length) elements = wider;
    }

    const seen = new Set<string>();
    const places: PlaceItem[] = [];
    let idx = 0;

    for (const el of elements) {
      const tags: Record<string, string> = el.tags || {};
      const name = tags.name || tags['name:en'] || tags.operator;
      if (!name) continue;

      const cat = classifyOsmElement(tags);
      if (!cat) continue;
      if (category !== 'all' && cat !== category) continue;

      const lat = typeof el.lat === 'number' ? el.lat : el.center?.lat;
      const lng = typeof el.lon === 'number' ? el.lon : el.center?.lon;
      if (typeof lat !== 'number' || typeof lng !== 'number') continue;

      const dedupKey = `${name.toLowerCase()}-${lat.toFixed(4)}-${lng.toFixed(4)}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);

      const addrParts = buildAddressParts(tags, center.city, center.state);
      const phone = tags.phone || tags['contact:phone'] || tags['phone:mobile'] || tags['contact:mobile'] || '';
      const website = tags.website || tags['contact:website'] || tags.url || '';
      const openingHours = tags.opening_hours || '';
      const doctorOrOperator =
        tags['vet:doctor'] ||
        tags.operator ||
        tags.brand ||
        (cat === 'veterinary' ? 'Licensed Veterinary Doctors On-Site' : 'Verified Local Store');
      const specialty =
        tags['healthcare:speciality'] ||
        tags.description ||
        (cat === 'veterinary'
          ? tags.emergency === 'yes'
            ? '24/7 Emergency & Veterinary Hospital'
            : 'Veterinary Consultation, Vaccines & Diagnostics'
          : cat === 'pharmacy'
          ? 'Prescription Medicines & Care Supplies'
          : 'Pet Nutrition, Food & Accessories');

      places.push({
        id: `${el.type}-${el.id}`,
        name,
        category: cat,
        categoryLabel: formatCategoryLabel(cat),
        street: addrParts.street,
        address: addrParts.address,
        city: addrParts.city,
        state: addrParts.state,
        lat,
        lng,
        phone: phone || 'Not listed in map directory (see Google Maps)',
        website,
        openingHours: openingHours || 'Hours vary — verify via Google Maps',
        doctorOrOperator,
        specialty,
        distanceKm: haversineKm(center.lat, center.lng, lat, lng),
        photo: pickCategoryPhoto(cat, idx++),
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${addrParts.address}`)}`,
        directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
        source: 'OpenStreetMap Live Directory',
      });
    }

    if (places.length < 5) {
      const photonPlaces = await queryPhotonFallback(center.lat, center.lng, category, center.city, center.state);
      for (const p of photonPlaces) {
        const key = `${p.name.toLowerCase()}-${p.lat.toFixed(4)}-${p.lng.toFixed(4)}`;
        if (!seen.has(key)) {
          seen.add(key);
          places.push(p);
        }
      }
    }

    places.sort((a, b) => a.distanceKm - b.distanceKm);

    const payload = {
      center,
      total: places.length,
      places: places.slice(0, 45),
      googleEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(
        (category === 'veterinary'
          ? 'veterinary hospital near '
          : category === 'pharmacy'
          ? 'pharmacy medicine store near '
          : category === 'pet_store'
          ? 'pet food store near '
          : 'veterinary and pet store near ') + center.displayName
      )}&output=embed`,
    };

    placesCache.set(cacheKey, { expires: Date.now() + 5 * 60 * 1000, data: payload });
    res.json(payload);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to look up local veterinary & pet places' });
  }
};
