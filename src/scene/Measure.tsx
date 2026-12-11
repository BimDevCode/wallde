import { useMemo } from 'react';
import { Html, Line } from '@react-three/drei';
import { useStore, type Point3 } from '../state/store';

const COLOUR = '#4cc9f0';

export const formatLength = (m: number): string => (m < 1 ? `${Math.round(m * 100)} cm` : `${m.toFixed(2)} m`);
export const lengthOf = (a: Point3, b: Point3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

function Span({ a, b, pending }: { a: Point3; b: Point3; pending?: boolean }) {
  const ends = useMemo(() => new Float32Array([...a, ...b]), [a, b]);
  const length = lengthOf(a, b);
  const mid: Point3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (
    <>
      {length > 0.002 && (
        <Line
          points={[a, b]}
          color={COLOUR}
          lineWidth={pending ? 1.5 : 2.5}
          dashed={pending}
          dashSize={0.07}
          gapSize={0.05}
          depthTest={false}
          transparent
          renderOrder={40}
          toneMapped={false}
        />
      )}
      {/* Fixed-size markers, so the ends stay findable from across the building. */}
      <points key={ends.join()} renderOrder={41}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ends, 3]} />
        </bufferGeometry>
        <pointsMaterial color={COLOUR} size={9} sizeAttenuation={false} depthTest={false} transparent toneMapped={false} />
      </points>
      {length > 0.002 && (
        <Html position={mid} center zIndexRange={[2, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`measure-label${pending ? ' pending' : ''}`}>{formatLength(length)}</div>
        </Html>
      )}
    </>
  );
}

/** Finished measurements, plus the one being drawn. They sit outside the model, so exports leave them out. */
export function Measurements() {
  const measures = useStore((s) => s.measures);
  const start = useStore((s) => s.measureStart);
  const hover = useStore((s) => s.measureHover);
  return (
    <>
      {measures.map((m) => (
        <Span key={m.id} a={m.a} b={m.b} />
      ))}
      {start && <Span a={start} b={hover ?? start} pending />}
    </>
  );
}
