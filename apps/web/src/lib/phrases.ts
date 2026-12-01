/** Frases curtas (até 18 caracteres) da faixa do topo, uma por tela, como nos mockups. */
export const PHRASE_MAX_LENGTH = 18;

const BY_ROUTE: [prefix: string, phrase: string][] = [
  ["/entrar", "Bem-vindo(a)."],
  ["/cadastro", "Uma nova semente."],
  ["/planos", "Flores no tempo."],
  ["/comunidade", "Cartas viajam."],
  ["/criadores", "Um jardim."],
  ["/app/biblioteca", "Bem guardado."],
  ["/app/modelos", "Escolha com calma."],
  ["/templates", "Escolha com calma."],
  ["/app/minigames", "Hora de brincar."],
  ["/app/perfil", "Do seu jeito."],
  ["/app/configuracoes", "Tudo no lugar."],
  ["/app/criar", "Quase lá."],
];

export function phraseFor(pathname: string): string {
  const hit = BY_ROUTE.find(([p]) => pathname === p || pathname.startsWith(p + "/"));
  return hit ? hit[1] : "É um belo dia.";
}
