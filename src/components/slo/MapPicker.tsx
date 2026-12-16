import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

type Props = { value: { lat: number; lng: number } | null; onChange: (v: { lat: number; lng: number }) => void };

function ClickHandler({ onChange }: Pick<Props, "onChange">) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

export default function MapPicker({ value, onChange }: Props) {
  return (
    <div role="region" aria-label="Peta lokasi instalasi">
    <MapContainer center={value ?? { lat: -6.3, lng: 106.8 }} zoom={value ? 15 : 9} className="h-72 w-full rounded-lg border border-border" scrollWheelZoom>
      <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <ClickHandler onChange={onChange} />
      {value && <Marker position={value} icon={icon} />}
    </MapContainer>
    </div>
  );
}
