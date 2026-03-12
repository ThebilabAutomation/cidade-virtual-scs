import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import type { Imovel } from '@/pages/CidadeVirtual';
import 'leaflet/dist/leaflet.css';

function getColor(transacao: string | null, tipo: string | null): string {
  if (tipo?.toLowerCase().includes('terreno')) return '#7c3aed';
  if (tipo?.toLowerCase().includes('comercial') || tipo?.toLowerCase().includes('sala') || tipo?.toLowerCase().includes('loja')) return '#f59e0b';
  if (transacao === 'aluguel') return '#10b981';
  return '#2563eb';
}

function formatCurrency(value: number | null): string {
  if (!value) return 'N/A';
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}k`;
  return `R$ ${value.toFixed(0)}`;
}

function MapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  const prevCenter = useRef(center);
  const prevZoom = useRef(zoom);

  useEffect(() => {
    if (prevCenter.current[0] !== center[0] || prevCenter.current[1] !== center[1] || prevZoom.current !== zoom) {
      map.flyTo(center, zoom, { duration: 1 });
      prevCenter.current = center;
      prevZoom.current = zoom;
    }
  }, [center, zoom, map]);

  return null;
}

interface Props {
  imoveis: Imovel[];
  center: [number, number];
  zoom: number;
}

export default function CidadeVirtualMap({ imoveis, center, zoom }: Props) {
  return (
    <div className="h-[420px] lg:h-[480px] w-full relative">
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full z-0"
        scrollWheelZoom={true}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CartoDB</a> · OSM'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapUpdater center={center} zoom={zoom} />
        {imoveis.map((im) => {
          if (!im.latitude || !im.longitude) return null;
          const color = getColor(im.transacao, im.tipo);
          return (
            <CircleMarker
              key={im.id}
              center={[im.latitude, im.longitude]}
              radius={6}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.7,
                weight: 1.5,
              }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <div className="text-xs space-y-0.5">
                  <p className="font-semibold capitalize">{im.transacao || 'N/A'} · {im.tipo || 'Imóvel'}</p>
                  <p className="font-mono font-bold">{formatCurrency(im.valor)}</p>
                  <p className="text-muted-foreground">{im.bairro}</p>
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-[500] bg-card/90 backdrop-blur-sm border rounded-lg px-3 py-2 text-[10px] flex gap-3">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" /> Venda</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Aluguel</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" /> Comercial</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed]" /> Terreno</span>
      </div>
    </div>
  );
}
