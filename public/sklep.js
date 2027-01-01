const koszyk = new Map(); // id -> nazwa
const el = (id) => document.getElementById(id);

function odswiez() {
  el('licznik').textContent = koszyk.size;
  el('lista').replaceChildren(...[...koszyk].map(([id, nazwa]) => {
    const li = document.createElement('li');
    const usun = document.createElement('button');
    usun.textContent = 'Usuń';
    usun.onclick = () => { koszyk.delete(id); odswiez(); };
    li.append(nazwa + ' ', usun);
    return li;
  }));
}

document.querySelectorAll('[data-id]').forEach((b) => {
  b.onclick = () => { koszyk.set(b.dataset.id, b.dataset.nazwa); odswiez(); };
});

el('zamow').onclick = async () => {
  const nick = el('nick').value.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) { el('info').textContent = 'Wpisz poprawny nick.'; return; }
  if (!koszyk.size) { el('info').textContent = 'Koszyk jest pusty.'; return; }
  el('info').textContent = 'Wysyłanie...';
  try {
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nick, items: [...koszyk.keys()] }),
    });
    el('info').textContent = await res.text();
  } catch {
    el('info').textContent = 'Błąd połączenia.';
  }
};
