import { prisma } from "../../lib/prisma";
import { removeFile } from "../../lib/storage";

/**
 * Apaga de vez os arquivos que o dono já tinha tirado da biblioteca e que agora
 * não são usados por nenhum card (o último uso acabou). Chame depois de salvar ou excluir um card.
 */
export async function purgeOrphans(ownerId: string): Promise<number> {
  const orphans = await prisma.mediaFile.findMany({
    where: { ownerId, removedFromLibraryAt: { not: null }, usages: { none: {} }, musicOf: { none: {} } },
    select: { id: true, storageKey: true },
  });
  for (const f of orphans) {
    await prisma.mediaFile.delete({ where: { id: f.id } });
    await removeFile(f.storageKey);
  }
  return orphans.length;
}
