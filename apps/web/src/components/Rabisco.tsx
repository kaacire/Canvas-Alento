import { RABISCOS, type RabiscoName } from "../lib/rabiscos";

/** Rabisco do kit (desenho feito à mão em SVG), só decorativo. */
export function Rabisco({ name, size = 120, className, style }: { name: RabiscoName; size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: RABISCOS[name] }} />
  );
}
