/* ============================================================
   ALADIM SOLUÇÕES — Script principal (temática Lâmpada Mágica)
   Interatividade:
   1. Typing effect no título do hero (frases em loop)
   2. Menu responsivo (hamburguer) no mobile
   3. Header com sombra ao rolar + link ativo
   4. Scroll suave na navegação
   5. Reveal on scroll — animações suaves de entrada
   6. Contadores animados dos números de confiança
   7. Validação do formulário de contato (feedback amigável)
   8. Ano dinâmico no rodapé
   ============================================================ */

'use strict';

/* ============================================================
   1. TYPING EFFECT — Título do hero digitando em loop
   ============================================================ */
(function initTypingEffect() {
  const typingEl = document.getElementById('typing-text');
  if (!typingEl) return;

  // Frases que serão digitadas em loop
  const phrases = [
    'software incrível',
    'sites que vendem',
    'sistemas sob medida',
    'IA que trabalha por você',
    'resultados reais'
  ];

  let phraseIndex = 0;   // frase atual
  let charIndex = 0;     // caractere atual
  let deleting = false;  // modo apagar

  const typeSpeed = 70;         // ms por caractere (digitando)
  const deleteSpeed = 38;       // ms por caractere (apagando)
  const pauseAfterType = 2200;  // pausa com a frase completa
  const pauseAfterDelete = 300; // pausa antes da próxima frase

  function type() {
    const current = phrases[phraseIndex];

    if (!deleting) {
      // Digitando
      charIndex++;
      typingEl.textContent = current.slice(0, charIndex);

      if (charIndex === current.length) {
        deleting = true;
        setTimeout(type, pauseAfterType);
        return;
      }
      setTimeout(type, typeSpeed);
    } else {
      // Apagando
      charIndex--;
      typingEl.textContent = current.slice(0, charIndex);

      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(type, pauseAfterDelete);
        return;
      }
      setTimeout(type, deleteSpeed);
    }
  }

  // Pequeno atraso para a página "assentar" ao carregar
  setTimeout(type, 900);
})();

/* ============================================================
   2. MENU RESPONSIVO + HEADER
   ============================================================ */
(function initNavigation() {
  const header = document.getElementById('header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');

  // Abre/fecha o menu no mobile ao clicar no hamburguer
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    // Fecha o menu ao clicar em qualquer link (mobile)
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menu');
      });
    });

    // Fecha o menu ao clicar fora dele
    document.addEventListener('click', (event) => {
      if (
        navMenu.classList.contains('open') &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Adiciona sombra ao header quando a página rola
  function handleHeaderScroll() {
    header.classList.toggle('scrolled', window.scrollY > 30);
  }

  // Marca o link da seção visível como "ativo"
  function setupActiveLink() {
    const sections = document.querySelectorAll('main section[id]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute('href') === `#${entry.target.id}`;
              link.classList.toggle('active', isMatch);
            });
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll(); // estado inicial
  setupActiveLink();
})();

/* ============================================================
   3. SCROLL SUAVE
   O CSS já define scroll-behavior: smooth. Este bloco garante
   o offset do header fixo e fecha o menu no mobile.
   ============================================================ */
(function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      const headerOffset = 80;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({ top: targetPosition, behavior: 'smooth' });

      // Atualiza a URL sem "pular" a página
      history.pushState(null, '', targetId);
    });
  });
})();

/* ============================================================
   4. REVEAL ON SCROLL — animações de entrada
   ============================================================ */
(function initReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  // Fallback para navegadores sem IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target); // anima apenas uma vez
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => observer.observe(el));
})();

/* ============================================================
   5. CONTADORES ANIMADOS (números de confiança)
   ============================================================ */
(function initCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  /**
   * Anima um número de 0 até o valor final com easing suave.
   * @param {HTMLElement} el - elemento que exibe o número
   * @param {number} target - valor final
   * @param {string} suffix - sufixo (+, %, etc)
   * @param {number} duration - duração em ms
   */
  function animateCounter(el, target, suffix, duration = 1800) {
    const start = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);

      // Easing suave (easeOutCubic)
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(target * eased);

      el.textContent = currentValue + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // Fallback sem IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    statNumbers.forEach((el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || '';
      el.textContent = target + suffix;
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10) || 0;
          const suffix = el.dataset.suffix || '';
          animateCounter(el, target, suffix);
          obs.unobserve(el); // conta apenas uma vez
        }
      });
    },
    { threshold: 0.4 }
  );

  statNumbers.forEach((el) => observer.observe(el));
})();

/* ============================================================
   6. VALIDAÇÃO DO FORMULÁRIO DE CONTATO
   ============================================================ */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nomeInput = document.getElementById('nome');
  const emailInput = document.getElementById('email');
  const mensagemInput = document.getElementById('mensagem');
  const successMsg = document.getElementById('form-success');

  function isValidEmail(value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  }

  function showError(input) {
    input.closest('.form-group').classList.add('error');
  }

  function clearError(input) {
    input.closest('.form-group').classList.remove('error');
  }

  function validateField(input) {
    const value = input.value.trim();

    if (input.type === 'email') {
      if (!value || !isValidEmail(value)) {
        showError(input);
        return false;
      }
    } else {
      if (!value) {
        showError(input);
        return false;
      }
    }

    clearError(input);
    return true;
  }

  // Limpa o erro enquanto o usuário corrige o campo
  [nomeInput, emailInput, mensagemInput].forEach((input) => {
    input.addEventListener('input', () => {
      if (input.closest('.form-group').classList.contains('error')) {
        validateField(input);
      }
    });
  });

  // Submissão real via FormSubmit (AJAX — sem recarregar a página)
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const nomeOk = validateField(nomeInput);
    const emailOk = validateField(emailInput);
    const mensagemOk = validateField(mensagemInput);

    if (nomeOk && emailOk && mensagemOk) {
      const originalText = form.querySelector('button[type="submit"] .btn-text')?.textContent || '';
      const btn = form.querySelector('button[type="submit"]');
      const btnLabel = btn.querySelector('.btn-text') || btn;

      btnLabel.textContent = 'Enviando...';
      btn.disabled = true;

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
        .then((res) => {
          if (!res.ok) throw new Error('Falha no envio');
          successMsg.classList.add('visible');
          form.reset();
          successMsg.setAttribute('tabindex', '-1');
          successMsg.focus();
          setTimeout(() => successMsg.classList.remove('visible'), 6000);
        })
        .catch(() => {
          alert('Não foi possível enviar agora. Por favor, escreva para aladimsolucoes@gmail.com');
        })
        .finally(() => {
          btnLabel.textContent = originalText || 'Realizar pedido';
          btn.disabled = false;
        });
    }
  });
})();

/* ============================================================
   7. EXTRAS
   ============================================================ */
(function initExtras() {
  // Ano dinâmico no rodapé
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
