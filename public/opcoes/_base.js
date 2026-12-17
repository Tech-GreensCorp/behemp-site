/* Comportamento compartilhado das opções de visual (Be4Hope). */
(function () {
  'use strict';

  var WHATSAPP = '5511932047360';
  var dentroDoVisor = window.parent !== window;
  // Na página publicada na Claude: sem downloads, sem window.open e sem rotas do site.
  var artefato = !!window.BE4_ARTEFATO;

  var B = (window.Be4 = {});
  B.artefato = artefato;
  B.urlEbook = function (arquivo) {
    return (artefato ? 'https://be4hope.org' : '') + '/ebooks/' + encodeURIComponent(arquivo);
  };

  B.$ = function (sel, raiz) {
    return (raiz || document).querySelector(sel);
  };
  B.$$ = function (sel, raiz) {
    return Array.prototype.slice.call((raiz || document).querySelectorAll(sel));
  };

  /* ---------- Aviso flutuante ---------- */
  var aviso;
  var avisoTempo;
  B.aviso = function (texto) {
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.className = 'aviso';
      aviso.setAttribute('role', 'status');
      document.body.appendChild(aviso);
    }
    aviso.textContent = texto;
    aviso.classList.add('visivel');
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(function () {
      aviso.classList.remove('visivel');
    }, 3200);
  };

  /* ---------- WhatsApp ---------- */
  B.linkWhatsApp = function (texto) {
    return (
      'https://wa.me/' +
      WHATSAPP +
      '?text=' +
      encodeURIComponent(
        texto || 'Olá! Vim pelo site da Be4Hope e gostaria de iniciar meu acolhimento.',
      )
    );
  };
  B.abrirWhatsApp = function (texto) {
    if (artefato) return;
    window.open(B.linkWhatsApp(texto), '_blank', 'noopener');
  };

  /* ---------- Troca de conteúdo com animação ---------- */
  B.animar = function (el) {
    if (!el) return;
    el.classList.remove('trocando');
    void el.offsetWidth;
    el.classList.add('trocando');
  };

  /* ---------- Máscara de telefone ---------- */
  B.mascaraTelefone = function (v) {
    var d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  };

  /* ---------- Validação de formulário ----------
     Campos: <label class="campo" data-regra="obrigatorio|email|telefone|nome"> com input/textarea
     e <span class="erro"> dentro. Aceite: <label class="aceite" data-regra="aceite">. */
  var REGRAS = {
    obrigatorio: function (v) {
      return v.trim() ? '' : 'Preencha este campo.';
    },
    nome: function (v) {
      v = v.trim();
      if (!v) return 'Conte para a gente o seu nome.';
      if (v.split(/\s+/).length < 2) return 'Escreva nome e sobrenome.';
      return '';
    },
    email: function (v) {
      v = v.trim();
      if (!v) return 'Informe o seu e-mail.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Este e-mail parece incompleto.';
    },
    telefone: function (v) {
      var d = v.replace(/\D/g, '');
      if (!d) return 'Informe o seu WhatsApp.';
      return d.length >= 10 ? '' : 'Inclua o DDD e o número completo.';
    },
    mensagem: function (v) {
      v = v.trim();
      if (!v) return 'Escreva a sua mensagem.';
      return v.length >= 10 ? '' : 'Conte um pouco mais (pelo menos 10 letras).';
    },
  };

  function validarCampo(label) {
    var regra = label.getAttribute('data-regra');
    var erroEl = B.$('.erro', label);
    var msg = '';
    if (regra === 'aceite') {
      msg = B.$('input', label).checked ? '' : 'Precisamos do seu aceite para continuar.';
    } else {
      var campo = B.$('input, textarea', label);
      msg = (REGRAS[regra] || REGRAS.obrigatorio)(campo.value);
    }
    if (msg) label.setAttribute('data-erro', '');
    else label.removeAttribute('data-erro');
    if (erroEl) erroEl.textContent = msg;
    return !msg;
  }

  B.validar = function (form) {
    var primeiro = null;
    B.$$('[data-regra]', form).forEach(function (label) {
      if (!validarCampo(label) && !primeiro) primeiro = label;
    });
    if (primeiro) {
      var alvo = B.$('input, textarea', primeiro);
      if (alvo) alvo.focus();
      return false;
    }
    return true;
  };

  B.dados = function (form) {
    var r = {};
    B.$$('input[name], textarea[name]', form).forEach(function (c) {
      r[c.name] = c.type === 'checkbox' ? c.checked : c.value.trim();
    });
    return r;
  };

  function prepararFormularios() {
    B.$$('[data-regra]').forEach(function (label) {
      var campo = B.$('input, textarea', label);
      if (!campo) return;
      if (!B.$('.erro', label) && label.getAttribute('data-regra') !== 'aceite') {
        var e = document.createElement('span');
        e.className = 'erro';
        e.setAttribute('aria-live', 'polite');
        label.appendChild(e);
      }
      // Revalida depois do primeiro erro, enquanto a pessoa corrige.
      campo.addEventListener(campo.type === 'checkbox' ? 'change' : 'input', function () {
        if (label.hasAttribute('data-erro')) validarCampo(label);
      });
      campo.addEventListener('blur', function () {
        if (campo.value) validarCampo(label);
      });
    });
    B.$$('input[data-mascara="telefone"]').forEach(function (c) {
      c.addEventListener('input', function () {
        c.value = B.mascaraTelefone(c.value);
      });
    });
  }

  /* ---------- Download de arquivo ---------- */
  B.baixar = function (arquivo) {
    if (artefato) return;
    var a = document.createElement('a');
    a.href = '/ebooks/' + encodeURIComponent(arquivo);
    a.download = arquivo;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  /* ---------- Janelas ---------- */
  B.abrirJanela = function (dlg) {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  };
  function prepararJanelas() {
    B.$$('dialog.janela').forEach(function (dlg) {
      dlg.addEventListener('click', function (e) {
        // Clique no fundo escuro fecha.
        if (e.target === dlg) dlg.close();
      });
      B.$$('[data-fechar]', dlg).forEach(function (b) {
        b.addEventListener('click', function () {
          dlg.close();
        });
      });
    });
  }

  /* ---------- Topo: menu do celular e navegação ---------- */
  function prepararTopo() {
    B.$$('.topo').forEach(function (topo) {
      var botao = B.$('.topo-menu', topo);
      if (!botao) return;
      botao.addEventListener('click', function () {
        var aberto = topo.classList.toggle('aberto');
        botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      });
      document.addEventListener('click', function (e) {
        if (!topo.contains(e.target)) {
          topo.classList.remove('aberto');
          botao.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          topo.classList.remove('aberto');
          botao.setAttribute('aria-expanded', 'false');
        }
      });
    });

    // Links entre as páginas de opções: dentro do visor, avisa o visor para trocar de aba.
    B.$$('a[data-pagina]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (!dentroDoVisor) return;
        e.preventDefault();
        window.parent.postMessage(
          { tipo: 'be4hope-opcoes', pagina: a.getAttribute('data-pagina') },
          artefato ? '*' : window.location.origin,
        );
      });
    });
  }

  /* ---------- Acordeão: um aberto por vez ---------- */
  function prepararAcordeoes() {
    B.$$('.acordeao').forEach(function (grupo) {
      var itens = B.$$('details', grupo);
      itens.forEach(function (d) {
        d.addEventListener('toggle', function () {
          if (!d.open) return;
          itens.forEach(function (o) {
            if (o !== d) o.open = false;
          });
        });
      });
    });
  }

  /* ---------- Links de WhatsApp com texto ---------- */
  function prepararWhatsApp() {
    B.$$('a[data-whatsapp]').forEach(function (a) {
      a.href = B.linkWhatsApp(a.getAttribute('data-whatsapp') || undefined);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  function iniciar() {
    prepararTopo();
    prepararFormularios();
    prepararJanelas();
    prepararAcordeoes();
    prepararWhatsApp();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
