var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu mobile
var toggle = document.querySelector('.menu-toggle');
var menu = document.getElementById('menu');
if (toggle && menu) {
  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// Année du pied de page
var year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Boutons CV : visibles uniquement si le fichier cv.pdf existe à la racine du site
var cvItems = document.querySelectorAll('[data-cv]');
if (cvItems.length && location.protocol.indexOf('http') === 0) {
  fetch('cv.pdf', { method: 'HEAD' }).then(function (r) {
    if (r.ok) cvItems.forEach(function (el) { el.hidden = false; });
  }).catch(function () {});
}

// Surligne le lien de la section visible (menu de l'accueil, sommaire des pages projet)
var links = document.querySelectorAll('.menu a[href^="#"], .toc a[href^="#"]');
if (links.length && 'IntersectionObserver' in window) {
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      var current = byId[entry.target.id];
      if (current) current.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  Object.keys(byId).forEach(function (id) {
    var target = document.getElementById(id);
    if (target) spy.observe(target);
  });
}

// Apparition douce des blocs au défilement
var reveals = document.querySelectorAll('.reveal');
if (reveals.length) {
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }
}

// Reflet qui suit la souris sur les blocs
if (!reduced && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tile').forEach(function (tile) {
    tile.addEventListener('pointermove', function (e) {
      var r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      tile.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
}

// Démonstration du dashboard : démarrer et arrêter des machines virtuelles
(function () {
  var demo = document.querySelector('.demo');
  if (!demo) return;
  var BASE = 12;
  var nodes = [].slice.call(demo.querySelectorAll('.dn'));
  var vms = [].slice.call(demo.querySelectorAll('.vm'));
  var count = demo.querySelector('.demo-count');

  function render() {
    var load = nodes.map(function () { return BASE; });
    var running = 0;
    vms.forEach(function (vm) {
      if (vm.getAttribute('data-state') === 'on') {
        load[+vm.getAttribute('data-node')] += +vm.getAttribute('data-w');
        running++;
      }
    });
    var best = 0;
    load.forEach(function (v, i) { if (v < load[best]) best = i; });
    nodes.forEach(function (n, i) {
      var pct = Math.min(load[i], 100);
      n.style.setProperty('--w', pct / 100);
      n.querySelector('.dn-pct').textContent = pct + ' %';
      n.querySelector('.reco').hidden = i !== best;
      n.classList.toggle('hot', pct >= 75);
    });
    count.textContent = running + ' machine' + (running > 1 ? 's' : '') + ' en marche sur ' + vms.length;
  }

  vms.forEach(function (vm) {
    var btn = vm.querySelector('button');
    var label = vm.querySelector('.vm-state');
    var name = vm.querySelector('.vm-name').firstChild.textContent.trim();
    btn.addEventListener('click', function () {
      var wasOn = vm.getAttribute('data-state') === 'on';
      btn.disabled = true;
      vm.setAttribute('data-state', wasOn ? 'stopping' : 'starting');
      label.textContent = wasOn ? 'Arrêt…' : 'Démarrage…';
      setTimeout(function () {
        vm.setAttribute('data-state', wasOn ? 'off' : 'on');
        label.textContent = wasOn ? 'Arrêtée' : 'En marche';
        btn.textContent = wasOn ? 'Démarrer' : 'Arrêter';
        btn.setAttribute('aria-label', btn.textContent + ' ' + name);
        btn.disabled = false;
        render();
      }, wasOn ? 800 : 1300);
    });
  });
  render();
})();

// Veille : affiche les articles de veille.json (mis à jour par le flux RSS)
(function () {
  var list = document.getElementById('veille-list');
  if (!list) return;
  fetch('veille.json', { cache: 'no-cache' }).then(function (r) {
    return r.ok ? r.json() : null;
  }).then(function (data) {
    if (!data || !data.items || !data.items.length) return;
    list.textContent = '';
    data.items.slice(0, 12).forEach(function (it) {
      if (!/^https?:\/\//i.test(it.url || '')) return;
      var li = document.createElement('li'); li.className = 'tile veille-item';
      var a = document.createElement('a'); a.href = it.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      var h = document.createElement('h3'); h.textContent = it.title || it.url;
      var m = document.createElement('p'); m.className = 'veille-meta';
      var d = it.date ? new Date(it.date) : null;
      m.textContent = (it.source || '') + (d && !isNaN(d) ? ' · ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
      a.appendChild(h); a.appendChild(m); li.appendChild(a); list.appendChild(li);
    });
    var u = document.getElementById('veille-update');
    var g = data.updated ? new Date(data.updated) : null;
    if (u && g && !isNaN(g)) { u.textContent = 'Dernière mise à jour : ' + g.toLocaleDateString('fr-FR'); u.hidden = false; }
  }).catch(function () {});
})();
