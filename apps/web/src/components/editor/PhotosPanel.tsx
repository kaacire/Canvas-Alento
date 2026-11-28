import { useEffect, useRef, useState } from "react";
import { MEDIA_MAX_IMAGE_BYTES, type MediaItem } from "@hope/shared";
import { Link } from "react-router-dom";
import { ApiError, api, friendlyError, mediaUrl, uploadFile } from "../../lib/api";

interface Props {
  /** o plano atual permite enviar arquivos próprios? */
  canUpload: boolean;
  disabled: boolean;
  onPick(file: MediaItem, ratio: number): void;
  onDeleted(id: string): void;
}

/** Lê a proporção (altura ÷ largura) da imagem para o elemento nascer com o formato certo. */
const ratioOf = (url: string) =>
  new Promise<number>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1);
    img.onerror = () => resolve(1);
    img.src = url;
  });

/** Painel "Fotos": biblioteca pessoal, envio e uso no card. */
export function PhotosPanel({ canUpload, disabled, onPick, onDeleted }: Props) {
  const [files, setFiles] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api<{ files: MediaItem[] }>("/media").then((r) => setFiles(r.files)).catch((e) => { setError(friendlyError(e)); setFiles([]); });
  }, []);

  const upload = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    setError("");
    for (const f of Array.from(list)) {
      if (f.size > MEDIA_MAX_IMAGE_BYTES) {
        setError(`"${f.name}" passa de 8 MB.`);
        continue;
      }
      try {
        const r = await uploadFile<{ file: MediaItem }>("/media", f);
        setFiles((prev) => [r.file, ...(prev ?? [])]);
      } catch (e) {
        setError(friendlyError(e));
        if (e instanceof ApiError && e.code === "PLAN_REQUIRED") break;
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  };

  const remove = async (f: MediaItem) => {
    const warn = f.usedIn > 0 ? `Esta foto é usada em ${f.usedIn} card(s). Ela sai da biblioteca, mas continua nos cards. Continuar?` : `Excluir "${f.name}"?`;
    if (!window.confirm(warn)) return;
    try {
      await api(`/media/${f.id}`, { method: "DELETE" });
      setFiles((prev) => prev?.filter((x) => x.id !== f.id) ?? null);
      onDeleted(f.id);
    } catch (e) {
      setError(friendlyError(e));
    }
  };

  return (
    <div className="ed-photos">
      {canUpload ? (
        <>
          <button className="ed-upload" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Enviando…" : "+ Enviar fotos"}</button>
          <input ref={input} type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/avif,image/bmp" multiple hidden onChange={(e) => upload(e.target.files)} />
        </>
      ) : (
        <p className="ed-note">Enviar fotos próprias faz parte do plano Premium. <Link to="/planos">Ver planos</Link></p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      {files === null && <p className="ed-note">Carregando…</p>}
      {files?.length === 0 && canUpload && <p className="ed-note">Sua biblioteca está vazia.</p>}
      <div className="ed-photogrid">
        {files?.map((f) => (
          <div key={f.id} className="ed-photo">
            <button disabled={disabled} title={disabled ? "Selecione uma página de conteúdo" : `Adicionar ${f.name}`} aria-label={`Adicionar ${f.name}`} onClick={async () => onPick(f, await ratioOf(mediaUrl(f.id)))}>
              <img src={mediaUrl(f.id)} alt={f.name} />
            </button>
            <button className="ed-photo-del" aria-label={`Excluir ${f.name}`} onClick={() => remove(f)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}
