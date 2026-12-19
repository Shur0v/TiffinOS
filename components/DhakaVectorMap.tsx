'use client';

import React from 'react';
import { Branch, DeliveryStop, DemandZone } from '@/types/ecosystem';

interface HeatmapMapProps {
  mode: 'heatmap';
  zones: DemandZone[];
  branches?: Branch[];
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
}

interface RouteMapProps {
  mode: 'route';
  depot: { x: number; y: number; name: string };
  stops: DeliveryStop[];
  selectedStopId?: string | null;
  onSelectStop?: (stopId: string) => void;
  showOptimized?: boolean;
}

type DhakaVectorMapProps = HeatmapMapProps | RouteMapProps;

export default function DhakaVectorMap(props: DhakaVectorMapProps) {
  // Base subtle river/road geography evoking Dhaka Metro (Turag west, Buriganga south, Balu east)
  const renderDhakaGeography = () => (
    <g aria-hidden="true">
      {/* Subtle land grid lines */}
      {[20, 40, 60, 80].map((v) => (
        <React.Fragment key={v}>
          <line x1={v} y1={0} x2={v} y2={100} stroke="#E4E7E4" strokeWidth={0.25} strokeDasharray="1.5 1.5" />
          <line x1={0} y1={v} x2={100} y2={v} stroke="#E4E7E4" strokeWidth={0.25} strokeDasharray="1.5 1.5" />
        </React.Fragment>
      ))}
      {/* Turag River (west edge) */}
      <path
        d="M 10,0 C 12,18 6,34 11,52 C 15,68 18,80 28,94"
        fill="none"
        stroke="#DCE6EA"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* Buriganga River (south edge) */}
      <path
        d="M 28,94 C 44,98 62,96 76,88 C 84,84 92,82 100,80"
        fill="none"
        stroke="#DCE6EA"
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      {/* Balu River (east edge) */}
      <path
        d="M 92,0 C 90,22 95,40 91,60 C 89,70 91,78 96,84"
        fill="none"
        stroke="#DCE6EA"
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Major north-south arterial spine (Airport Rd → VIP Rd) */}
      <path
        d="M 55,6 L 56,22 L 58,38 L 56,56 L 62,76"
        fill="none"
        stroke="#D4D9D4"
        strokeWidth={0.9}
      />
      {/* Secondary cross-city arteries (Mirpur Rd / Panthapath / Pragati Sarani) */}
      <path
        d="M 24,18 L 28,36 L 34,58 L 46,64 L 68,60 L 82,58"
        fill="none"
        stroke="#D4D9D4"
        strokeWidth={0.7}
      />
      <path
        d="M 58,38 L 72,34 L 83,26"
        fill="none"
        stroke="#D4D9D4"
        strokeWidth={0.7}
      />
      <path
        d="M 28,26 L 56,14 L 82,28"
        fill="none"
        stroke="#E0E4E0"
        strokeWidth={0.5}
      />
      {/* Subtle geographic water captions */}
      <text x={5} y={44} fontSize={2.4} fill="#8FA3AC" transform="rotate(-82 5 44)">
        Turag
      </text>
      <text x={42} y={97.5} fontSize={2.4} fill="#8FA3AC">
        Buriganga
      </text>
    </g>
  );

  if (props.mode === 'heatmap') {
    const maxDemand = Math.max(...props.zones.map((z) => z.potentialDemand), 1);
    return (
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-[#F2F5F2] rounded-lg border border-line overflow-hidden">
        <svg viewBox="0 0 100 100" className="w-full h-full select-none" role="img" aria-label="Dhaka aggregated catering demand heatmap">
          {renderDhakaGeography()}

          {/* Demand zones */}
          {props.zones.map((zone) => {
            const intensity = zone.potentialDemand / maxDemand;
            const radius = 5 + intensity * 8.5;
            const isSelected = props.selectedZoneId === zone.id;
            const fillColor =
              intensity > 0.78
                ? '#0F5132'
                : intensity > 0.6
                ? '#1E6F49'
                : intensity > 0.45
                ? '#4A8E6E'
                : '#84B59E';

            return (
              <g
                key={zone.id}
                onClick={() => props.onSelectZone(zone.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') props.onSelectZone(zone.id);
                }}
              >
                {/* Soft outer demand halo */}
                <circle
                  cx={zone.x}
                  cy={zone.y}
                  r={radius}
                  fill={fillColor}
                  opacity={isSelected ? 0.34 : 0.22}
                />
                {/* Core zone marker */}
                <circle
                  cx={zone.x}
                  cy={zone.y}
                  r={isSelected ? 3.4 : 2.5}
                  fill={fillColor}
                  stroke="#FFFFFF"
                  strokeWidth={isSelected ? 1 : 0.65}
                />
                {/* Label */}
                <text
                  x={zone.x}
                  y={zone.y - (isSelected ? 5.1 : 4.2)}
                  textAnchor="middle"
                  fontSize={isSelected ? 3.1 : 2.6}
                  fontWeight={isSelected ? 700 : 600}
                  fill={isSelected ? '#0F5132' : '#1F2937'}
                >
                  {zone.name}
                </text>
                <text
                  x={zone.x}
                  y={zone.y + (isSelected ? 6.2 : 5.4)}
                  textAnchor="middle"
                  fontSize={2.3}
                  fill="#4B5563"
                  className="font-mono"
                >
                  {zone.potentialDemand.toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Existing/Planned Vendor Branches */}
          {props.branches?.map((b) => (
            <g key={b.id} pointerEvents="none">
              <rect
                x={b.x + 2.8}
                y={b.y - 1.2}
                width={2.4}
                height={2.4}
                rx={0.5}
                fill={b.status === 'active' ? '#111827' : '#B45309'}
                stroke="#FFFFFF"
                strokeWidth={0.45}
              />
            </g>
          ))}
        </svg>

        {/* Quiet legend */}
        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-x-4 gap-y-1 bg-white/95 backdrop-blur-sm border border-line rounded-md px-3 py-1.5 text-[11px] text-ink-secondary">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-14 h-2 rounded-sm bg-gradient-to-r from-[#84B59E] via-[#4A8E6E] to-[#0F5132]" />
            <span>Low → High demand</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-[2px] bg-ink" />
            <span>Active branch</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-[2px] bg-warn" />
            <span>Planned</span>
          </div>
        </div>

        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm border border-line rounded-md px-2.5 py-1 text-[11px] text-ink-muted">
          Dhaka · Aggregated data only
        </div>
      </div>
    );
  }

  // Route mode
  const sortedStops = [...props.stops].sort((a, b) => a.sequence - b.sequence);
  const pathPoints = [
    `${props.depot.x},${props.depot.y}`,
    ...sortedStops.map((s) => `${s.x},${s.y}`),
  ].join(' ');

  return (
    <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] bg-[#F2F5F2] rounded-lg border border-line overflow-hidden">
      <svg viewBox="0 0 100 100" className="w-full h-full select-none" role="img" aria-label="Optimized delivery route schematic across Dhaka">
        {renderDhakaGeography()}

        {/* Route polyline */}
        {sortedStops.length > 0 && (
          <polyline
            points={pathPoints}
            fill="none"
            stroke={props.showOptimized ? '#0F5132' : '#64748B'}
            strokeWidth={props.showOptimized ? 1.05 : 0.85}
            strokeDasharray={props.showOptimized ? undefined : '2 1.6'}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Branch depot */}
        <g>
          <rect
            x={props.depot.x - 2.3}
            y={props.depot.y - 2.3}
            width={4.6}
            height={4.6}
            rx={1}
            fill="#111827"
            stroke="#FFFFFF"
            strokeWidth={0.7}
          />
          <text
            x={props.depot.x}
            y={props.depot.y + 0.9}
            textAnchor="middle"
            fontSize={2.4}
            fontWeight={700}
            fill="#FFFFFF"
          >
            K
          </text>
          <text
            x={props.depot.x}
            y={props.depot.y + 5.6}
            textAnchor="middle"
            fontSize={2.3}
            fontWeight={600}
            fill="#111827"
          >
            Kitchen Depot
          </text>
        </g>

        {/* Stop pins */}
        {sortedStops.map((stop) => {
          const isSelected = props.selectedStopId === stop.id;
          const pinColor =
            stop.status === 'delivered'
              ? '#0F5132'
              : stop.status === 'unavailable'
              ? '#B91C1C'
              : stop.status === 'in_transit'
              ? '#B45309'
              : '#1F2937';

          return (
            <g
              key={stop.id}
              onClick={() => props.onSelectStop?.(stop.id)}
              className="cursor-pointer"
            >
              {isSelected && (
                <circle
                  cx={stop.x}
                  cy={stop.y}
                  r={5.2}
                  fill="#0F5132"
                  opacity={0.18}
                />
              )}
              <circle
                cx={stop.x}
                cy={stop.y}
                r={isSelected ? 3.5 : 3}
                fill={pinColor}
                stroke="#FFFFFF"
                strokeWidth={0.7}
              />
              <text
                x={stop.x}
                y={stop.y + 0.95}
                textAnchor="middle"
                fontSize={2.4}
                fontWeight={700}
                fill="#FFFFFF"
                className="font-mono"
              >
                {stop.sequence}
              </text>
              <text
                x={stop.x}
                y={stop.y - 4.3}
                textAnchor="middle"
                fontSize={2.4}
                fontWeight={600}
                fill="#111827"
              >
                {stop.area}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/95 backdrop-blur-sm border border-line rounded-md px-3 py-1.5 text-[11px] text-ink-secondary">
        <span className="font-medium text-ink">K · Branch Kitchen</span>
        <span aria-hidden="true">·</span>
        <span>Solid green: Optimized</span>
        <span aria-hidden="true">·</span>
        <span>Amber: En route</span>
      </div>
    </div>
  );
}
