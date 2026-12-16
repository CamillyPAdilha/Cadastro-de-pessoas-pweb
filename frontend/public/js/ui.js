/**
 * Fachada da apresentação: ponto de import único usado por app.js,
 * delegando cada responsabilidade ao seu próprio módulo.
 *
 * - ui/formulario.js → campos, erros de validação e eventos
 * - ui/tabela.js     → listagem, estado de carregamento e ações
 * - ui/mensagens.js  → avisos de feedback
 * - ui/dialogo.js    → confirmação de ações destrutivas
 * - ui/icones.js     → ícones SVG (usado pelos módulos acima)
 */
export * from './ui/formulario.js';
export * from './ui/tabela.js';
export * from './ui/mensagens.js';
export * from './ui/dialogo.js';
