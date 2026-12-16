/**
 * Ícones em SVG montados com createElementNS: nada de innerHTML, pelo mesmo
 * motivo de a tabela usar textContent (nunca interpretar texto como HTML).
 * Traçados no estilo "Lucide" (24x24, linha de 2px); a cor vem do currentColor.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICONES = {
  editar: [
    ['path', { d: 'M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z' }],
    ['path', { d: 'm15 5 4 4' }],
  ],
  excluir: [
    ['path', { d: 'M3 6h18' }],
    ['path', { d: 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6' }],
    ['path', { d: 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2' }],
  ],
  sucesso: [
    ['circle', { cx: 12, cy: 12, r: 10 }],
    ['path', { d: 'm9 12 2 2 4-4' }],
  ],
  erro: [
    ['circle', { cx: 12, cy: 12, r: 10 }],
    ['path', { d: 'M12 8v4' }],
    ['path', { d: 'M12 16h.01' }],
  ],
  info: [
    ['circle', { cx: 12, cy: 12, r: 10 }],
    ['path', { d: 'M12 16v-4' }],
    ['path', { d: 'M12 8h.01' }],
  ],
  fechar: [
    ['path', { d: 'M18 6 6 18' }],
    ['path', { d: 'm6 6 12 12' }],
  ],
};

export function criarIcone(nome) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icone');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  (ICONES[nome] ?? ICONES.info).forEach(([tag, atributos]) => {
    const forma = document.createElementNS(SVG_NS, tag);

    Object.entries(atributos).forEach(([atributo, valor]) => {
      forma.setAttribute(atributo, String(valor));
    });

    svg.append(forma);
  });

  return svg;
}
