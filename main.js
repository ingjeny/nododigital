const WA_NUMBER = '573177159427';

document.body.classList.add('js-ready');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 70);
    }
  });
}, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });

const revealEls = document.querySelectorAll('.reveal');
revealEls.forEach(el => revealObs.observe(el));

setTimeout(() => revealEls.forEach(el => el.classList.add('visible')), 600);

const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

function closeMobile() {
  mobileMenu.classList.remove('open');
}

document.querySelectorAll('#svc-grid .sel-item').forEach(item => {
  item.addEventListener('click', () => {
    item.classList.toggle('on');
    calcular();
  });
});

// Addons
document.querySelectorAll('#addons-grid .add-item').forEach(item => {
  item.addEventListener('click', () => {
    item.classList.toggle('on');
    calcular();
  });
});

// Recalcular al escribir
document.getElementById('c-nombre').addEventListener('input', calcular);

/** Formatea número: 400000 → "400K", 1500000 → "1.5M" */
function fmt(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return (v % 1 === 0 ? v : v.toFixed(1)) + 'M';
  }
  if (n >= 1000) return Math.round(n / 1000) + 'K';
  return String(n);
}

function calcular() {
  const svcOn   = document.querySelectorAll('#svc-grid .sel-item.on');
  const addOn   = document.querySelectorAll('#addons-grid .add-item.on');

  let minT = 0, maxT = 0;
  let lineas = [];
  let tieneConsultar = false;

  svcOn.forEach(item => {
    const min  = parseInt(item.dataset.min);
    const max  = parseInt(item.dataset.max);
    const nom  = item.dataset.n;

    if (min === 0 && max === 0) {
      tieneConsultar = true;
      lineas.push({ n: nom, p: 'A consultar' });
    } else {
      minT += min;
      maxT += max;
      const r = min === max ? '$' + fmt(min) : '$' + fmt(min) + ' – $' + fmt(max);
      lineas.push({ n: nom, p: r });
    }
  });

  addOn.forEach(item => {
    const precio = parseInt(item.dataset.p);
    const nom    = item.dataset.n;
    if (precio > 0) {
      minT += precio;
      maxT += precio;
      lineas.push({ n: nom, p: '+$' + fmt(precio) });
    } else {
      tieneConsultar = true;
      lineas.push({ n: nom, p: 'A consultar' });
    }
  });

  // DOM — lista
  const lista = document.getElementById('res-lista');
  if (lineas.length === 0) {
    lista.innerHTML = '<p class="res-empty">Selecciona servicios<br>para ver el estimado 👆</p>';
  } else {
    lista.innerHTML = lineas
      .map(l => `<div class="res-line"><span class="n">${l.n}</span><span class="p">${l.p}</span></div>`)
      .join('');
  }

  // DOM — precio
  const priceEl = document.getElementById('res-price');
  const rangeEl = document.getElementById('res-range');

  if (lineas.length === 0) {
    priceEl.textContent = '—';
    rangeEl.textContent = '';
  } else {
    priceEl.textContent = '$' + fmt(minT);
    rangeEl.textContent = maxT > minT
      ? 'hasta $' + fmt(maxT) + ' COP'
      : 'COP' + (tieneConsultar ? ' + a consultar' : '');
  }

  // DOM — botón WhatsApp
  const btnWa = document.getElementById('btn-wa');

  if (lineas.length > 0) {
    const nombre  = document.getElementById('c-nombre').value.trim() || 'un cliente';
    const detalle = document.getElementById('c-detalle').value.trim();
    const txt     = lineas.map(l => `• ${l.n}: ${l.p}`).join('\n');

    const partes = [
      `¡Hola Ximena! Soy ${nombre} y quiero cotizar con Nodo Digital 🌿`,
      '',
      'Servicios de interés:',
      txt,
      '',
      `Estimado desde: $${fmt(minT)} COP`
    ];
    if (detalle) partes.push('', `Detalle: ${detalle}`);

    const msg = partes.join('\n');
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

    btnWa.classList.remove('off');
    btnWa.setAttribute('href', url);

    // Quitar el listener anterior para no duplicar
    btnWa.onclick = function (e) {
      e.preventDefault();
      window.open(url, '_blank');
    };
  } else {
    btnWa.classList.add('off');
    btnWa.setAttribute('href', '#');
    btnWa.onclick = null;
  }
}

document.getElementById('btn-contacto').addEventListener('click', function () {
  const nombre   = document.getElementById('f-nombre').value.trim();
  const contacto = document.getElementById('f-contacto').value.trim();
  const mensaje  = document.getElementById('f-mensaje').value.trim();

  if (!nombre || !contacto || !mensaje) {
    this.style.outline = '1.5px solid rgba(168,213,181,0.4)';
    setTimeout(() => this.style.outline = '', 1500);
    return;
  }

  const orig = this.textContent;
  this.textContent = 'Enviado ✓';
  this.style.background = 'var(--verde2)';

  setTimeout(() => {
    this.textContent = orig;
    this.style.background = '';
    ['f-nombre','f-contacto','f-mensaje'].forEach(id => {
      document.getElementById(id).value = '';
    });
  }, 3000);
});