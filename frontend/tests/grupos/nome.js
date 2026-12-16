import { iniciais, matizDoNome } from '../../public/js/nome.js';
import { afirmar, afirmarIgual } from '../assertivas.js';

/**
 * Avatar da listagem: iniciais e cor derivadas só do nome.
 * A cor precisa ser estável, senão o avatar "pisca" a cada recarga.
 */
export function testeNome() {
  let casos = 0;

  afirmarIgual('MS', iniciais('Maria Aparecida da Silva'), 'usa primeiro e último nome');
  casos += 1;
  afirmarIgual('ÁC', iniciais('Álvaro de Campos'), 'ignora partículas e preserva o acento');
  casos += 1;
  afirmarIgual('A', iniciais('Ana'), 'nome único dá uma letra só');
  casos += 1;
  afirmarIgual('JA', iniciais('  joão   pedro   almeida '), 'ignora espaços extras e põe em maiúsculas');
  casos += 1;
  afirmarIgual('D', iniciais('da'), 'só partícula: usa a própria palavra em vez de ficar vazio');
  casos += 1;
  afirmarIgual('?', iniciais('   '), 'sem texto devolve um marcador, nunca string vazia');
  casos += 1;
  afirmarIgual('?', iniciais(null), 'e não quebra com null');
  casos += 1;

  const matiz = matizDoNome('Maria da Silva');
  afirmarIgual(matiz, matizDoNome('Maria da Silva'), 'mesmo nome, mesma cor');
  casos += 1;
  afirmarIgual(matiz, matizDoNome('  MARIA   da silva '), 'maiúsculas e espaços não mudam a cor');
  casos += 1;
  afirmarIgual(matizDoNome('Joao'), matizDoNome('João'), 'acentos não mudam a cor');
  casos += 1;

  const nomes = ['Ana', 'Bruno', 'Carla', 'Daniel', 'Eduarda', 'Fábio', 'Gisele', 'Heitor'];
  const matizes = new Set(nomes.map(matizDoNome));
  afirmar('nomes diferentes variam de cor', matizes.size >= 3, `só ${matizes.size} cor(es) distinta(s)`);
  casos += 1;
  afirmar(
    'matiz é um ângulo válido',
    nomes.every((nome) => Number.isInteger(matizDoNome(nome)) && matizDoNome(nome) >= 0 && matizDoNome(nome) < 360),
  );
  casos += 1;

  return casos;
}
