import { useEffect, useId, useRef } from 'react';
import CopyButton from './CopyButton.jsx';
import { CURIEX } from '../content/curiex.js';

const RIT_LATLNG = [9.5781, 76.6224]; // [lat, lng] — Rajiv Gandhi Institute of Technology, Velloor, Pampady, Kottayam
const DESKTOP_CENTER = [9.5774, 76.6174]; // Nudged slightly west so pin sits clear of bottom-left floating card

const TRANSIT_ROUTES = [
  {
    code: 'RAIL',
    hub: 'Kottayam Railway Station',
    dist: '~14 km · 25 min',
    note: 'Direct taxis, autos & Pampady buses from station exit',
  },
  {
    code: 'BUS',
    hub: 'Pampady / Velloor Stop',
    dist: '~2 km · 5 min',
    note: 'Frequent KSRTC & private buses along KK Road',
  },
];

const PACK_ESSENTIALS = [
  {
    label: 'Laptop & Charger',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="11.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M2 19H22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: 'Student / IEEE ID',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="9" cy="11" r="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6.5 15.5C7 14 8 13.5 9 13.5C10 13.5 11 14 11.5 15.5M14 10H18M14 13.5H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: 'Extension / Adapters',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M13 3L6 13H12L11 21L18 11H12L13 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: 'Overnight Essentials',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5A7.5 7.5 0 1 0 19 14.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
];

/**
 * Geographically accurate, stylized interactive Venue Map powered by Leaflet +
 * CARTO Voyager Retina OpenStreetMap tiles (lazy-loaded near viewport, zero WebGL overhead)
 * with a custom CURIE X crimson-gold marker locked onto RIT Kottayam (9.5781° N, 76.6224° E).
 */
export default function VenueSection() {
  const coordsId = useId();
  const stageRef = useRef(null);
  const mapHostRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const isConfirmed = Boolean(CURIEX.venue.confirmed);

  useEffect(() => {
    const stage = stageRef.current;
    const host = mapHostRef.current;
    if (!stage || !host) return undefined;

    let cancelled = false;
    let started = false;

    const initMap = async () => {
      if (started || cancelled) return;
      started = true;

      try {
        const [LMod] = await Promise.all([
          import('leaflet'),
          import('leaflet/dist/leaflet.css'),
        ]);
        if (cancelled || !mapHostRef.current) return;

        const L = LMod.default || LMod;
        let lastWide = window.innerWidth >= 768;

        const map = L.map(mapHostRef.current, {
          center: lastWide ? DESKTOP_CENTER : RIT_LATLNG,
          zoom: 15,
          zoomControl: false,
          attributionControl: false,
          dragging: false,
          touchZoom: false,
          doubleClickZoom: false,
          scrollWheelZoom: false,
          boxZoom: false,
          keyboard: false,
          tap: false,
        });

        mapInstanceRef.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
          subdomains: 'abc',
          maxZoom: 19,
        }).addTo(map);

        const markerIcon = L.divIcon({
          className: 'venue-leaflet-icon',
          iconSize: [34, 44],
          iconAnchor: [17, 42],
          html: `
            <div class="venue-live-marker">
              <span class="venue-live-marker__pulse" aria-hidden="true"></span>
              <span class="venue-live-marker__pin" aria-hidden="true">
                <svg width="34" height="44" viewBox="0 0 34 44" fill="none">
                  <path d="M17 2C8.72 2 2 8.72 2 17C2 28.25 17 42 17 42C17 42 32 28.25 32 17C32 8.72 25.28 2 17 2Z" fill="#65162B" stroke="#FFFFFF" stroke-width="2.5"/>
                  <circle cx="17" cy="17" r="5.5" fill="#F4D893"/>
                </svg>
              </span>
              <span class="venue-live-marker__tag"><img src="/assets/logos/curiex-logo.webp" alt="CURIE X" class="curiex-logo curiex-logo--inline" /> · RIT</span>
            </div>
          `,
        });

        L.marker(RIT_LATLNG, { icon: markerIcon, interactive: false }).addTo(map);

        if (typeof ResizeObserver !== 'undefined' && mapHostRef.current) {
          const ro = new ResizeObserver(() => {
            if (cancelled || !mapInstanceRef.current) return;
            mapInstanceRef.current.invalidateSize();
            const wide = window.innerWidth >= 768;
            if (wide !== lastWide) {
              lastWide = wide;
              mapInstanceRef.current.setView(wide ? DESKTOP_CENTER : RIT_LATLNG, 15, { animate: false });
            }
          });
          ro.observe(mapHostRef.current);
          map._curiexRo = ro;
        }
      } catch {
        // graceful fallback handled by base styling
      }
    };

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            observer?.disconnect();
            initMap();
          }
        },
        { rootMargin: '520px 0px' }
      );
      observer.observe(stage);
    } else {
      initMap();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current._curiexRo?.disconnect();
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <section id="venue" className="section section--sheet section--marble section--venue" aria-labelledby="venue-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <p className="eyebrow eyebrow--wine">THE AGORA · HOST CAMPUS</p>
          <h2 id="venue-heading" className="section-title section-title--editorial section-title--marble">
            Find the <em>Agora.</em>
          </h2>
          <p className="section-subtitle section-subtitle--marble">
            Bring your laptop and curiosity. Hosted amidst the green hills of Pampady, Kottayam.
          </p>
        </header>

        {/* Full-bleed rounded stylized static map with floating venue card */}
        <div ref={stageRef} className="venue-map-stage reveal-card">
          <div
            ref={mapHostRef}
            className="venue-live-map"
            aria-label="Map of Rajiv Gandhi Institute of Technology, Pampady, Kottayam"
          />

          {/* Clean Top-Left Map Attribution Pill */}
          <div className="venue-map-attrib">
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap · HOT</a>
          </div>

          {/* Floating Bottom-Left Venue Card */}
          <div className="venue-float-card">
            <div className="venue-float-card__top">
              <span className="venue-pin-badge">
                <span className="venue-pin-dot" aria-hidden="true"></span>
                {isConfirmed ? 'Confirmed Venue' : 'Host Campus · Tentative'}
              </span>
            </div>

            <h3 className="venue-float-card__name">Rajiv Gandhi Institute of Technology</h3>
            <p className="venue-float-card__addr">Velloor P.O., Pampady, Kottayam, Kerala 686501</p>

            <div className="venue-coords-row">
              <code id={coordsId} className="venue-coords-val">9.5781° N, 76.6224° E</code>
              <CopyButton
                targetId={coordsId}
                ariaLabel="Copy RIT Kottayam GPS coordinates"
                variant="marble"
              />
            </div>

            <a
              href="https://maps.google.com/?q=9.5781,76.6224"
              target="_blank"
              rel="noopener noreferrer"
              className="venue-maps-link"
            >
              <span>Open in Google Maps</span>
              <svg width="13" height="13" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>

        {/* Transit & Packing Dual Row */}
        <div className="venue-logistics-grid reveal-card">
          <div className="venue-transit-panel">
            <span className="venue-panel-kicker">HOW TO REACH</span>
            <ul className="venue-transit-list">
              {TRANSIT_ROUTES.map((route) => (
                <li key={route.code}>
                  <span className="venue-transit-code">{route.code}</span>
                  <div className="venue-transit-copy">
                    <strong>{route.hub}</strong>
                    <span>{route.note}</span>
                  </div>
                  <span className="venue-transit-dist">{route.dist}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="venue-pack-panel">
            <span className="venue-panel-kicker">WHAT TO BRING</span>
            <p className="venue-pack-note">{CURIEX.venue.whatToBring}</p>
            <ul className="venue-pack-chips">
              {PACK_ESSENTIALS.map((item) => (
                <li key={item.label}>
                  <span className="venue-pack-ico">{item.icon}</span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
