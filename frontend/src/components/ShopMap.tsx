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
    <MapContainer
      center={[latitude, longitude]}
      zoom={14}
      scrollWheelZoom={false}
      style={{ height: "260px", width: "100%", borderRadius: "0.75rem" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <CircleMarker center={[latitude, longitude]} radius={10} pathOptions={{ color: "#2563eb", fillOpacity: 0.8 }}>
        <Popup>{label}</Popup>
      </CircleMarker>
    </MapContainer>
  );
}
