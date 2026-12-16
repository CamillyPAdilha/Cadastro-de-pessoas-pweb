import { criarIcone } from './icones.js';

/**
 * Feedback ao usuário. A mensagem é um aviso fixo na tela (não fica no meio da
 * página), então aparece onde a pessoa está olhando, não importa a rolagem.
 * Consulta o DOM sob demanda: importar este módulo não acessa a página.
 */

const DURACAO_MS = 5000;

/** Erros ficam até serem fechados ou trocados: a pessoa precisa conseguir ler. */
const TIPOS_TEMPORARIOS = new Set(['sucesso', 'info']);

let temporizadorMensagem = null;

function areaMensagem() {
  return document.querySelector('#mensagem');
}

export function fecharMensagem() {
  window.clearTimeout(temporizadorMensagem);
  areaMensagem().hidden = true;
}

export function exibirMensagem(texto, tipo = 'info') {
  const area = areaMensagem();

  window.clearTimeout(temporizadorMensagem);

  const icone = document.createElement('span');
  icone.className = 'mensagem__icone';
  icone.append(criarIcone(tipo === 'sucesso' || tipo === 'erro' ? tipo : 'info'));

  const conteudo = document.createElement('p');
  conteudo.className = 'mensagem__texto';
  conteudo.textContent = texto;

  const fechar = document.createElement('button');
  fechar.type = 'button';
  fechar.className = 'mensagem__fechar';
  fechar.setAttribute('aria-label', 'Fechar mensagem');
  fechar.append(criarIcone('fechar'));
  fechar.addEventListener('click', fecharMensagem);

  area.replaceChildren(icone, conteudo, fechar);
  area.className = `mensagem mensagem--${tipo}`;
  area.hidden = false;

  if (TIPOS_TEMPORARIOS.has(tipo)) {
    temporizadorMensagem = window.setTimeout(fecharMensagem, DURACAO_MS);
  }
}
