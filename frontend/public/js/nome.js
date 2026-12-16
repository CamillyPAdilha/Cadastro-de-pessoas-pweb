/**
 * Apresentação de nomes: iniciais e cor do avatar.
 * Funções puras, sem DOM, para serem testadas em Node como o restante.
 */

const PARTICULAS = new Set(['da', 'das', 'de', 'di', 'do', 'dos', 'du', 'e']);

/**
 * Matizes (graus no círculo HSL) permitidos para os avatares. Uma lista curta
 * e escolhida à mão dá uma paleta harmônica; sortear qualquer valor de 0 a 359
 * produziria cores que brigam entre si.
 */
const MATIZES = [212, 262, 322, 12, 38, 152, 178, 196];

function primeiraLetra(palavra) {
  return Array.from(palavra)[0];
}

/**
 * "Maria Aparecida da Silva" → "MS"; "Ana" → "A".
 * Partículas (da, de, dos...) não contam: ninguém é "MD" por causa do "de".
 */
export function iniciais(nome) {
  const palavras = String(nome ?? '').trim().split(/\s+/).filter(Boolean);

  if (palavras.length === 0) {
    return '?';
  }

  const relevantes = palavras.filter(
    (palavra) => !PARTICULAS.has(palavra.toLocaleLowerCase('pt-BR')),
  );
  const usadas = relevantes.length > 0 ? relevantes : palavras;
  const primeira = usadas[0];
  const ultima = usadas[usadas.length - 1];
  const letras = usadas.length === 1
    ? primeiraLetra(primeira)
    : primeiraLetra(primeira) + primeiraLetra(ultima);

  return letras.toLocaleUpperCase('pt-BR');
}

/**
 * Matiz estável para um nome: o mesmo nome tem sempre a mesma cor, ignorando
 * maiúsculas, acentos e espaços repetidos (editar "joao" → "João" não troca a cor).
 */
export function matizDoNome(nome) {
  const normalizado = String(nome ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .trim()
    .replace(/\s+/g, ' ');

  let hash = 0;

  for (const caractere of normalizado) {
    hash = (hash * 31 + caractere.codePointAt(0)) >>> 0;
  }

  return MATIZES[hash % MATIZES.length];
}
