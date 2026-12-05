"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Shop } from "@/types";

interface Props {
  shops: Shop[];
  me?: { lat: number; lng: number } | null;
}

type Located = Shop & { latitude: number; longitude: number };
type Point = [number, number];

function startingPrice(shop: Shop): number {
  return shop.vehicles.length ? Math.min(...shop.vehicles.map((v) => v.pricePerDay)) : 0;
}

function priceIcon(price: number) {
  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    html: `<div style="background:#1f4d45;color:#fff;font:600 12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:999px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);white-space:nowrap;display:inline-block;transform:translate(-50%,-50%)">&#8377;${price}</div>`,
  });
}

function FitBounds({ points }: { points: Point[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 });
  }, [points, map]);
  return null;
}

export default function ShopsMap({ shops, me }: Props) {
  const located = useMemo(
    () => shops.filter((s): s is Located => s.latitude != null && s.longitude != null),
    [shops]
  );
  const points = useMemo<Point[]>(() => {
    const p: Point[] = located.map((s) => [s.latitude, s.longitude]);
    if (me) p.push([me.lat, me.lng]);
    return p;
  }, [located, me]);

  if (located.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
        <p className="text-lg font-semibold">No map locations yet</p>
        <p className="mt-1 text-slate-500">These shops have no coordinates. Switch back to the list view.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative z-0 overflow-hidden rounded-2xl border border-line">
        <MapContainer center={points[0]} zoom={12} scrollWheelZoom={false} style={{ height: "560px", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds points={points} />
          {located.map((shop) => {
            const price = startingPrice(shop);
            const available = shop.vehicles.filter((v) => v.isAvailable).length;
            return (
              <Marker key={shop.id} position={[shop.latitude, shop.longitude]} icon={priceIcon(price)}>
                <Popup>
                  <div className="min-w-[190px]">
                    <div className="text-base font-semibold text-ink">{shop.name}</div>
                    <div className="mt-0.5 text-sm text-slate-500">
                      {shop.address}, {shop.city}
                    </div>
                    <div className="mt-2 text-sm text-slate-700">
                      &#9733; {shop.rating.toFixed(1)} &middot; {shop.reviewCount} reviews
                    </div>
                    <div className="mt-1 text-sm text-slate-700">
                      From &#8377;{price}/day &middot; {available} available
                    </div>
                    <Link
                      href={`/shops/${shop.id}`}
                      style={{ color: "#fff" }}
                      className="mt-3 inline-block rounded-full bg-brand px-4 py-1.5 text-sm font-semibold"
                    >
                      View shop
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
          {me && (
            <CircleMarker
              center={[me.lat, me.lng]}
              radius={8}
              pathOptions={{ color: "#a85d30", fillColor: "#a85d30", fillOpacity: 0.9 }}
            >
              <Popup>You are here</Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>
      <p className="mt-3 text-sm text-slate-500">
        {located.length} of {shops.length} shops shown on the map. Prices are the starting price per day.
      </p>
    </div>
  );
}