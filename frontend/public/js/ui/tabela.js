import { formatarCpf } from '../cpf.js';
import { iniciais, matizDoNome } from '../nome.js';
import { criarIcone } from './icones.js';

/**
 * Tabela de cadastros: carregamento, falha, estado vazio e renderização das linhas.
 * Consulta o DOM sob demanda (sem efeito colateral no import).
 */

const TOTAL_COLUNAS = 5;
const LINHAS_ESQUELETO = 3;

/** Rótulos das colunas: no celular a tabela vira cartões e cada dado mostra o seu. */
const ROTULOS = {
  cpf: 'CPF',
  rg: 'RG',
  genitora: 'Nome da genitora',
};

function elemento(seletor) {
  return document.querySelector(seletor);
}

function mostrarSomente({ tabela = false, vazio = false, erro = false }) {
  elemento('#area-tabela').hidden = !tabela;
  elemento('#estado-vazio').hidden = !vazio;
  elemento('#estado-erro').hidden = !erro;
}

export function exibirCarregando() {
  const corpoTabela = elemento('#corpo-tabela');
  corpoTabela.replaceChildren();
  corpoTabela.setAttribute('aria-busy', 'true');

  for (let indice = 0; indice < LINHAS_ESQUELETO; indice += 1) {
    corpoTabela.append(criarLinhaEsqueleto(indice === 0));
  }

  mostrarSomente({ tabela: true });
  elemento('#contador').textContent = '';
}

export function renderizarTabela(pessoas, acoes) {
  const corpoTabela = elemento('#corpo-tabela');
  corpoTabela.replaceChildren();
  corpoTabela.removeAttribute('aria-busy');

  pessoas.forEach((pessoa) => {
    corpoTabela.append(criarLinha(pessoa, acoes));
  });

  mostrarSomente({ tabela: pessoas.length > 0, vazio: pessoas.length === 0 });
  elemento('#contador').textContent = pessoas.length === 0
    ? ''
    : pessoas.length === 1 ? '1 pessoa' : `${pessoas.length} pessoas`;
}

/**
 * Falha ao carregar não é lista vazia: mostrar "nenhuma pessoa cadastrada"
 * quando o servidor está fora do ar diria ao usuário algo que não é verdade.
 */
export function exibirFalhaNaListagem(mensagem) {
  const corpoTabela = elemento('#corpo-tabela');
  corpoTabela.replaceChildren();
  corpoTabela.removeAttribute('aria-busy');

  elemento('#texto-erro-listagem').textContent = mensagem;
  elemento('#contador').textContent = '';
  mostrarSomente({ erro: true });
}

export function aoTentarNovamente(handler) {
  elemento('#botao-recarregar').addEventListener('click', handler);
}

/** Marca a linha da pessoa em edição (ou desmarca todas, com null). */
export function destacarLinhaEmEdicao(id) {
  document.querySelectorAll('#corpo-tabela tr.linha-em-edicao').forEach((linha) => {
    linha.classList.remove('linha-em-edicao');
  });

  if (id === null) {
    return;
  }

  elemento(`#corpo-tabela tr[data-id="${Number(id)}"]`)?.classList.add('linha-em-edicao');
}

function criarLinhaEsqueleto(anunciar) {
  const linha = document.createElement('tr');
  const rotulos = ['Nome', ROTULOS.cpf, ROTULOS.rg, ROTULOS.genitora, 'Ações'];

  rotulos.forEach((rotulo, indice) => {
    const celula = document.createElement('td');
    celula.dataset.label = rotulo;

    if (indice === 0) {
      celula.className = 'celula-nome';
      const pessoa = document.createElement('div');
      pessoa.className = 'pessoa';
      pessoa.append(criarBarraEsqueleto('esqueleto esqueleto--avatar'), criarBarraEsqueleto('esqueleto'));
      celula.append(pessoa);
    } else {
      celula.className = indice === TOTAL_COLUNAS - 1 ? 'celula-acoes' : '';
      celula.append(criarBarraEsqueleto(indice === TOTAL_COLUNAS - 1 ? 'esqueleto esqueleto--acao' : 'esqueleto'));
    }

    // Leitores de tela não enxergam as barras; este texto avisa o que está acontecendo.
    if (anunciar && indice === 0) {
      const aviso = document.createElement('span');
      aviso.className = 'visualmente-oculto';
      aviso.textContent = 'Carregando cadastros...';
      celula.append(aviso);
    }

    linha.append(celula);
  });

  return linha;
}

function criarBarraEsqueleto(classes) {
  const barra = document.createElement('span');
  barra.className = classes;
  barra.setAttribute('aria-hidden', 'true');

  return barra;
}

function criarLinha(pessoa, acoes) {
  const linha = document.createElement('tr');
  linha.dataset.id = String(pessoa.id);
  linha.append(
    criarCelulaNome(pessoa.nome),
    criarCelula(formatarCpf(pessoa.cpf), ROTULOS.cpf, 'dado-numerico'),
    criarCelula(pessoa.rg, ROTULOS.rg, 'dado-numerico'),
    criarCelula(pessoa.nome_genitora, ROTULOS.genitora),
    criarCelulaAcoes(pessoa, acoes),
  );

  return linha;
}

function criarCelula(texto, rotulo, classe = '') {
  const celula = document.createElement('td');
  celula.textContent = texto;
  celula.dataset.label = rotulo;
  celula.className = classe;

  return celula;
}

function criarCelulaNome(nome) {
  const celula = document.createElement('td');
  celula.className = 'celula-nome';

  const pessoa = document.createElement('div');
  pessoa.className = 'pessoa';

  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.style.setProperty('--matiz', String(matizDoNome(nome)));
  avatar.textContent = iniciais(nome);

  const texto = document.createElement('span');
  texto.className = 'pessoa__nome';
  texto.textContent = nome;

  pessoa.append(avatar, texto);
  celula.append(pessoa);

  return celula;
}

function criarBotaoAcao({ rotulo, icone, rotuloAcessivel, classe, aoClicar }) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classe;
  botao.setAttribute('aria-label', rotuloAcessivel);
  botao.addEventListener('click', aoClicar);
  botao.append(criarIcone(icone), document.createTextNode(rotulo));

  return botao;
}

function criarCelulaAcoes(pessoa, { aoEditar, aoRemover }) {
  const celula = document.createElement('td');
  celula.className = 'celula-acoes';

  const grupo = document.createElement('div');
  grupo.className = 'grupo-acoes';

  grupo.append(
    criarBotaoAcao({
      rotulo: 'Editar',
      icone: 'editar',
      rotuloAcessivel: `Editar ${pessoa.nome}`,
      classe: 'botao-acao',
      aoClicar: () => aoEditar(pessoa.id),
    }),
    criarBotaoAcao({
      rotulo: 'Excluir',
      icone: 'excluir',
      rotuloAcessivel: `Excluir ${pessoa.nome}`,
      classe: 'botao-acao botao-acao--perigo',
      aoClicar: () => aoRemover(pessoa),
    }),
  );

  celula.append(grupo);

  return celula;
}
