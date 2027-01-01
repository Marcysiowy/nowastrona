function show() {
  const h = location.hash
  const id = h === '#oneblock' ? 'oneblock' : h.startsWith('#/topki') ? 'topki' : h.startsWith('#/statystyki') ? 'statystyki' : h.startsWith('#/pomoc') ? 'pomoc' : 'start'
  document.querySelectorAll('.page').forEach(p => p.hidden = p.dataset.page !== id)
  const t = h.length > 1 && !h.startsWith('#/') && document.getElementById(h.slice(1))
  if (t) t.scrollIntoView(); else scrollTo(0, 0)
}
addEventListener('hashchange', show); show()
document.addEventListener('submit', e => { e.preventDefault(); alert('Wersja testowa: to jeszcze nie działa.') })
document.addEventListener('click', e => { const b = e.target.closest('button[type=button]'); if (b) alert('Wersja testowa: to jeszcze nie działa.') })
