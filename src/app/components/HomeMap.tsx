import { useEffect, useRef, useState } from "react";
import mapBuffer from "../../assets/map-buffer.svg";
import { hasMapsKey, loadGoogleMaps, mapsRejected, onMapsRejected } from "../lib/googleMaps";

/** Where the map opens until the app knows the person's location. */
const CENTER = { lat: 25.204849, lng: 55.270783 };

/** The trip maps' quiet basemap, with the place names off too: streets and water only. */
const MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#F5F5F3" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#DCE6F2" }] },
];

/**
 * The map behind the home sheet: streets only, no markers or routes. The static map
 * shows while it loads and stays if there is no key or Google refuses the request.
 */
export default function HomeMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!hasMapsKey || mapsRejected());

  useEffect(() => onMapsRejected(() => setFailed(true)), []);

  useEffect(() => {
    if (failed || !ref.current) return;
    let cancelled = false;
    (async () => {
      try {
        const maps = await loadGoogleMaps();
        if (cancelled || !ref.current) return;
        new maps.Map(ref.current, {
          center: CENTER,
          zoom: 13,
          disableDefaultUI: true,
          gestureHandling: "greedy",
          keyboardShortcuts: false,
          clickableIcons: false,
          styles: MAP_STYLE,
        });
        setReady(true);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [failed]);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ backgroundColor: "#ECECE8" }}>
      <img src={mapBuffer} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
      {!failed && <div ref={ref} className="absolute inset-0" style={{ opacity: ready ? 1 : 0, transition: "opacity 0.3s ease" }} />}
    </div>
  );
}
