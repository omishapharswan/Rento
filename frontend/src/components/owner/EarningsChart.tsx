"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dateShort, money, moneyCompact } from "@/lib/format";

export default function EarningsChart({ data }: { data: { day: string; amount: number }[] }) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="earn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e6b58" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#0e6b58" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="day" tickFormatter={(d) => dateShort(d)} tick={{ fontSize: 11, fill: "#637570" }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tickFormatter={(v) => moneyCompact(v)} tick={{ fontSize: 11, fill: "#637570" }} axisLine={false} tickLine={false} width={56} />
          <Tooltip
            formatter={(v) => [money(Number(v)), "Earnings"]}
            labelFormatter={(d) => dateShort(String(d))}
            contentStyle={{ borderRadius: 12, border: "1px solid #e2e8e5", boxShadow: "0 8px 24px -8px rgb(15 26 23 / 0.2)" }}
          />
          <Area type="monotone" dataKey="amount" stroke="#0e6b58" strokeWidth={2.5} fill="url(#earn)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
