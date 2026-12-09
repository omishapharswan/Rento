"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";

interface Props {
  latitude: number;
  longitude: number;
  label: string;
}

export default function ShopMap({ latitude, longitude, label }: Props) {
  return (
    <div className="relative z-0 overflow-hidden rounded-2xl border border-line bg-slate-100">
      <MapContainer
        center={[latitude, longitude]}
        zoom={14}
        scrollWheelZoom={false}
        style={{ height: "260px", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarker center={[latitude, longitude]} radius={10} pathOptions={{ color: "#0e6b58", fillOpacity: 0.8 }}>
          <Popup>{label}</Popup>
        </CircleMarker>
      </MapContainer>
    </div>
  );
}