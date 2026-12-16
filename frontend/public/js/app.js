import { ApiError, pessoasApi } from './api.js';
import { validarPessoa } from './validador.js';
import * as ui from './ui.js';

/**
 * Trava de envio: a validação roda no cliente, mas o envio é assíncrono,
 * e dois toques no botão (ou Enter repetido) disparariam dois POSTs.
 * Enquanto um envio está em curso, os seguintes são ignorados — não
 * enfileirados — e o botão fica desabilitado para o usuário ver o estado.
 */
let enviando = false;

function tratarErro(erro, mensagemPadrao) {
  if (erro instanceof ApiError) {
    ui.mostrarErros(erro.fields);
    ui.exibirMensagem(erro.message, 'erro');
    return;
  }

  console.error(erro);
  ui.exibirMensagem(mensagemPadrao, 'erro');
}

async function carregarPessoas() {
  ui.exibirCarregando();

  try {
    const pessoas = await pessoasApi.listar();
    ui.renderizarTabela(pessoas, { aoEditar: iniciarEdicao, aoRemover: excluirPessoa });
    // A tabela foi redesenhada: reaplica a marca na linha que ainda está em edição.
    ui.destacarLinhaEmEdicao(ui.obterIdEmEdicao());
  } catch (erro) {
    if (!(erro instanceof ApiError)) {
      console.error(erro);
    }

    ui.exibirFalhaNaListagem(
      erro instanceof ApiError ? erro.message : 'Não foi possível carregar os cadastros.',
    );
  }
}

/** Sai do modo de edição: limpa o formulário e a marca na tabela. */
function encerrarEdicao() {
  ui.limparFormulario();
  ui.destacarLinhaEmEdicao(null);
}

async function iniciarEdicao(id) {
  try {
    const pessoa = await pessoasApi.buscar(id);
    ui.iniciarEdicao(pessoa);
    ui.destacarLinhaEmEdicao(pessoa.id);
    ui.exibirMensagem(`Editando o cadastro de ${pessoa.nome}.`, 'info');
  } catch (erro) {
    tratarErro(erro, 'Não foi possível carregar o cadastro.');
  }
}

async function salvar(evento) {
  evento.preventDefault();

  if (enviando) {
    return;
  }

  const dados = ui.obterDadosFormulario();
  const erros = validarPessoa(dados);

  if (Object.keys(erros).length > 0) {
    ui.mostrarErros(erros);
    ui.exibirMensagem('Revise os campos destacados antes de enviar.', 'erro');
    return;
  }

  ui.limparErros();
  const id = ui.obterIdEmEdicao();

  enviando = true;
  ui.definirEnvioEmAndamento(true);

  try {
    if (id === null) {
      await pessoasApi.criar(dados);
      ui.exibirMensagem('Pessoa cadastrada com sucesso.', 'sucesso');
    } else {
      await pessoasApi.atualizar(id, dados);
      ui.exibirMensagem('Cadastro atualizado com sucesso.', 'sucesso');
    }

    encerrarEdicao();
    await carregarPessoas();
  } catch (erro) {
    tratarErro(erro, 'Não foi possível salvar o cadastro.');
  } finally {
    enviando = false;
    ui.definirEnvioEmAndamento(false);
  }
}

async function excluirPessoa(pessoa) {
  const confirmado = await ui.confirmar({
    titulo: 'Excluir cadastro?',
    destaque: pessoa.nome,
    texto: 'O cadastro será removido e esta ação não pode ser desfeita.',
    rotuloConfirmar: 'Excluir',
  });

  if (!confirmado) {
    return;
  }

  try {
    await pessoasApi.remover(pessoa.id);

    if (ui.obterIdEmEdicao() === pessoa.id) {
      encerrarEdicao();
    }

    ui.exibirMensagem('Cadastro excluído com sucesso.', 'sucesso');
    await carregarPessoas();
  } catch (erro) {
    tratarErro(erro, 'Não foi possível excluir o cadastro.');
  }
}

function iniciar() {
  ui.aoSubmeter(salvar);
  ui.aoCancelarEdicao(() => {
    encerrarEdicao();
    ui.exibirMensagem('Edição cancelada.', 'info');
  });
  ui.aoTentarNovamente(carregarPessoas);
  ui.configurarEventosDeFormulario();
  carregarPessoas();
}

iniciar();
