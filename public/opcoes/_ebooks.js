/* Download de ebooks com cadastro (usado nas duas opções de Ebooks).
   No site de verdade o cadastro vai para o mesmo lugar do formulário atual
   (Leads de ebooks no painel). Aqui, na prévia, ele só libera o download. */
(function () {
  'use strict';
  var B = window.Be4;
  var D = window.Be4Dados;
  var CHAVE = 'be4hope:lead-ebook';

  function lerLead() {
    try {
      return JSON.parse(sessionStorage.getItem(CHAVE) || 'null');
    } catch (e) {
      return null;
    }
  }
  function guardarLead(dados) {
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify(dados));
    } catch (e) {
      /* sem armazenamento: segue sem lembrar */
    }
  }

  var atual = null;

  function concluir(ebook, nome) {
    B.baixar(ebook.arquivo);
    var pdf = B.$('#je-pdf');
    if (pdf) pdf.href = B.urlEbook(ebook.arquivo);
    var feito = B.$('#je-feito-texto');
    if (feito) {
      feito.textContent =
        (nome ? 'Obrigado, ' + nome.split(' ')[0] + '! ' : '') +
        (B.artefato ? 'O ebook "' : 'O download de "') +
        ebook.titulo +
        '" (' +
        ebook.paginas +
        ' páginas, ' +
        ebook.tamanho +
        (B.artefato
          ? '). Toque em "Abrir o PDF" para ler ou salvar.'
          : ') já começou. Se não começar, use o botão "Abrir o PDF".');
    }
  }

  /** Pede o ebook: se a pessoa já se cadastrou nesta visita, baixa direto. */
  B.pedirEbook = function (id) {
    var ebook = D.ebooks.filter(function (e) {
      return e.id === id;
    })[0];
    if (!ebook) return;
    atual = ebook;
    var lead = lerLead();
    if (lead && B.artefato) {
      // Sem download direto na página publicada: mostra o link do PDF.
      concluir(ebook, lead.nome);
      B.$('#je-form-area').hidden = true;
      B.$('#je-feito').hidden = false;
      B.abrirJanela(B.$('#janela-ebook'));
      return;
    }
    if (lead) {
      B.baixar(ebook.arquivo);
      B.aviso('Baixando "' + ebook.titulo + '" (' + ebook.tamanho + ')');
      return;
    }
    var dlg = B.$('#janela-ebook');
    B.$('#je-selo').textContent = ebook.selo + ' · ' + ebook.paginas + ' páginas';
    B.$('#je-titulo').textContent = ebook.titulo;
    B.$('#je-form-area').hidden = false;
    B.$('#je-feito').hidden = true;
    B.abrirJanela(dlg);
    setTimeout(function () {
      var c = B.$('#je-form input[name="nome"]');
      if (c) c.focus();
    }, 50);
  };

  /** Cadastro feito fora da janela (formulário da Opção B). */
  B.cadastrarEBaixar = function (form, id) {
    if (!B.validar(form)) return false;
    var dados = B.dados(form);
    guardarLead(dados);
    var ebook = D.ebooks.filter(function (e) {
      return e.id === id;
    })[0];
    B.baixar(ebook.arquivo);
    return dados;
  };

  B.jaCadastrou = function () {
    return !!lerLead();
  };

  document.addEventListener('DOMContentLoaded', function () {
    var form = B.$('#je-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!atual || !B.validar(form)) return;
      var dados = B.dados(form);
      guardarLead(dados);
      concluir(atual, dados.nome);
      B.$('#je-form-area').hidden = true;
      B.$('#je-feito').hidden = false;
      document.dispatchEvent(new CustomEvent('be4:cadastrou'));
    });
  });
})();
