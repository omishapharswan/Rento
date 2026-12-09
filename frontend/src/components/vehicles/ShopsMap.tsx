"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import type { Shop } from "@/lib/types";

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
    html: `<div style="background:#0e6b58;color:#fff;font-weight:600;font-size:12px;line-height:1;font-family:inherit;padding:6px 10px;border-radius:999px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);white-space:nowrap;display:inline-block;transform:translate(-50%,-50%)">&#8377;${price}</div>`,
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
  const summary = useMemo(() => {
    const available = located.reduce((n, s) => n + s.vehicles.filter((v) => v.isAvailable).length, 0);
    const prices = located.map(startingPrice).filter((p) => p > 0);
    return { available, lowest: prices.length ? Math.min(...prices) : null };
  }, [located]);

  if (located.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <p className="text-lg font-semibold">No map locations yet</p>
        <p className="mt-1 text-sm text-slate-600">These shops have no coordinates. Switch back to the list view.</p>
      </div>
    );
  }

  return (
    <div>
      <div
        role="region"
        aria-label="Map of rental shops"
        className="relative z-0 h-[68vh] min-h-[460px] overflow-hidden rounded-2xl border border-line bg-slate-100"
      >
        <MapContainer center={points[0]} zoom={12} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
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
                    <div className="mt-0.5 text-sm text-slate-600">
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

        <div className="pointer-events-none absolute left-3 top-3 z-[1100] w-[calc(100%-1.5rem)] max-w-md sm:left-4 sm:top-4">
          <div className="pointer-events-auto rounded-2xl border border-line bg-white/95 p-4 shadow-lg backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">Shops on map</p>
            <dl className="mt-2 grid grid-cols-3 gap-3">
              <div className="flex flex-col-reverse">
                <dt className="text-xs text-slate-600">Shops</dt>
                <dd className="text-2xl font-semibold tabular-nums text-ink">{located.length}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-xs text-slate-600">Vehicles available</dt>
                <dd className="text-2xl font-semibold tabular-nums text-ink">{summary.available}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-xs text-slate-600">Lowest per day</dt>
                <dd className="text-2xl font-semibold tabular-nums text-ink">
                  {summary.lowest === null ? "--" : <>&#8377;{summary.lowest}</>}
                </dd>
              </div>
            </dl>
            <div className="mt-3 hidden flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-xs text-slate-600 sm:flex">
              <span className="inline-flex items-center gap-2">
                <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">&#8377;</span>
                Starting price per day
              </span>
              {me && (
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-copper" />
                  You are here
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        {located.length} of {shops.length} shops shown on the map. Prices are the starting price per day.
      </p>
    </div>
  );
}