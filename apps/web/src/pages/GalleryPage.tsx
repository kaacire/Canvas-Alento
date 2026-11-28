import { TemplateGrid } from "../components/TemplateGrid";

export function GalleryPage() {
  return (
    <section>
      <h1>Modelos</h1>
      <p>Cada modelo vira uma cópia sua: editar não altera o original.</p>
      <TemplateGrid />
    </section>
  );
}
