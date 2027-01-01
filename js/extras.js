// Histórico e alerta de preço no comparativo
(()=>{
  const full = document.getElementById('full');
  if (!full) return;

  function pintar() {
    if (!full.firstChild || full.querySelector('.hist')) return;

    const s = ['a', 'b'].map(k => PRODUTOS[+document.getElementById(k).value]);
    const box = document.createElement('div');
    box.className = 'mais hist';
    full.append(box);

    s.forEach(p => {
      const c = document.createElement('div');
      c.className = 'card';
      const link = (p.links || {}).ml || p.link || '';

      c.innerHTML = `
        <h3>${p.nome}</h3>
        <p class="h">Histórico de preços: ainda estamos juntando os registros.</p>
        <label>Avise-me quando custar até (R$)
          <input name="valor" type="number" min="1">
        </label>
        <label>Seu e-mail
          <input name="email" type="email">
        </label>
        <button>Criar alerta</button>
        <p role="status"></p>
        <small>Usamos seu e-mail só para este aviso. <a href="/privacidade">Privacidade</a></small>
      `;

      box.append(c);

      const [v, e] = c.querySelectorAll('input');
      const st = c.querySelector('[role=status]');

      c.querySelector('button').onclick = async () => {
        if (!v.value || !e.value || !e.checkValidity()) {
          st.textContent = 'Preencha o valor e um e-mail válido.';
          return;
        }

        try {
          const r = await fetch('https://formspree.io/f/mbgybngo', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              'Accept': 'application/json'
            },
            body: new URLSearchParams({
              produto: p.nome,
              valor: v.value,
              email: e.value
            })
          });

          st.textContent = r.ok
            ? 'Alerta criado.'
            : 'Não foi possível criar o alerta. Tente de novo mais tarde.';
        } catch {
          st.textContent = 'Sem conexão. Tente de novo.';
        }
      };

      // Histórico de preços: removido porque dependia de função do Netlify
      // que não existe mais no Cloudflare.
    });
  }

  new MutationObserver(pintar).observe(full, { childList: true });
  pintar();
})();
