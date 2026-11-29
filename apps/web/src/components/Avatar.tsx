import { useState } from "react";

/** Foto de perfil; se não houver (ou a imagem não abrir), mostra a inicial do nome. */
export function Avatar({ name, url, size = 56 }: { name: string; url?: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (url && !broken) return <img className="avatar" style={style} src={url} alt="" onError={() => setBroken(true)} />;
  return <span className="avatar avatar-initial" style={style} aria-hidden="true">{(name.trim()[0] ?? "?").toUpperCase()}</span>;
}
