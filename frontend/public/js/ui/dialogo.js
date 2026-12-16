/**
 * Confirmação de ações destrutivas com o <dialog> nativo, no lugar de
 * window.confirm(): o navegador já cuida de prender o foco, fechar com Esc
 * e bloquear a página por trás. Aqui só ficam os textos e a Promise.
 *
 * Devolve true se o usuário confirmou; Esc, "Cancelar" e clique fora dão false.
 */

function elemento(seletor) {
  return document.querySelector(seletor);
}

export function confirmar({
  titulo,
  destaque = '',
  texto = '',
  rotuloConfirmar = 'Confirmar',
}) {
  const dialogo = elemento('#dialogo-confirmacao');

  // Navegador sem suporte a <dialog>: cai no confirm() nativo, que sempre funciona.
  if (typeof dialogo?.showModal !== 'function') {
    return Promise.resolve(window.confirm([titulo, destaque, texto].filter(Boolean).join('\n')));
  }

  elemento('#dialogo-titulo').textContent = titulo;
  elemento('#dialogo-destaque').textContent = destaque;
  elemento('#dialogo-destaque').hidden = destaque === '';
  elemento('#dialogo-texto').textContent = texto;
  elemento('#dialogo-confirmar').textContent = rotuloConfirmar;

  return new Promise((resolve) => {
    const limpeza = new AbortController();

    // O diálogo não tem padding: um clique cujo alvo é o próprio <dialog>
    // caiu no fundo escurecido (backdrop), fora do conteúdo.
    dialogo.addEventListener('click', (evento) => {
      if (evento.target === dialogo) {
        dialogo.close('cancelar');
      }
    }, { signal: limpeza.signal });

    dialogo.addEventListener('close', () => {
      limpeza.abort();
      resolve(dialogo.returnValue === 'confirmar');
    }, { once: true });

    dialogo.returnValue = '';
    dialogo.showModal();
  });
}
