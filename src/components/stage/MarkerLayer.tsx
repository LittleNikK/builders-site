export interface MarkerLayerProps {
  markerRef: React.RefObject<HTMLDivElement | null>;
  children?: React.ReactNode;
}

export function MarkerLayer({ markerRef, children }: MarkerLayerProps) {
  return (
    <div ref={markerRef} className="marker-layer">
      {children}
    </div>
  );
}

