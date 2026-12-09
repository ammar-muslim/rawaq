/* رواق العقارية: تشغيل الصفحة (فلترة، نافذة التفاصيل، فورم التواصل) */
(function () {
  'use strict';

  var grid = document.getElementById('cards');
  var resultsText = document.getElementById('results-text');
  var resetBtn = document.getElementById('reset-btn');
  var emptyBox = document.getElementById('empty');
  var typeSelect = document.getElementById('f-type');
  var areaSelect = document.getElementById('f-area');
  var priceSelect = document.getElementById('f-price');
  var dialog = document.getElementById('pd');
  var lastFocus = null;

  function millions(value) {
    return String(value).replace('.', '.') + ' مليون جنيه';
  }

  function matchesPrice(property, bucket) {
    if (!bucket) return true;
    if (bucket === 'under10') return property.price < 10;
    if (bucket === '10to15') return property.price >= 10 && property.price < 15;
    if (bucket === '15to20') return property.price >= 15 && property.price < 20;
    if (bucket === 'over20') return property.price >= 20;
    return true;
  }

  function cardMarkup(property) {
    return '' +
      '<article class="card" data-id="' + property.id + '" tabindex="0" role="button" ' +
      'aria-label="' + property.title + ' في ' + property.area + '، ' + millions(property.price) + '. اعرض التفاصيل">' +
        '<div class="card__media">' +
          '<img src="' + property.photos[0].src + '" alt="' + property.photos[0].alt + '" width="1100" height="825" loading="lazy" decoding="async">' +
          '<span class="card__tag">' + property.type + '</span>' +
        '</div>' +
        '<div class="card__body">' +
          '<p class="card__price">' + millions(property.price) + '</p>' +
          '<h3 class="card__title">' + property.title + '</h3>' +
          '<p class="card__loc"><svg class="i" aria-hidden="true"><use href="#i-pin"/></svg>' +
            property.area + '، ' + property.district + '</p>' +
          '<div class="card__meta">' +
            '<span><svg class="i" aria-hidden="true"><use href="#i-area"/></svg>' + property.size + ' م²</span>' +
            '<span><svg class="i" aria-hidden="true"><use href="#i-bed"/></svg>' + property.beds + ' غرف</span>' +
            '<span><svg class="i" aria-hidden="true"><use href="#i-bath"/></svg>' + property.baths + ' حمام</span>' +
          '</div>' +
          '<span class="card__cta">شوف التفاصيل<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></span>' +
        '</div>' +
      '</article>';
  }

  function render(list, filtered) {
    grid.innerHTML = list.map(cardMarkup).join('');
    emptyBox.hidden = list.length > 0;
    resetBtn.hidden = !filtered;
    resultsText.textContent = list.length === 0
      ? 'لا توجد وحدات مطابقة'
      : (filtered ? list.length + ' وحدات مطابقة لبحثك' : list.length + ' وحدات متاحة');
  }

  function applyFilters(scroll) {
    var type = typeSelect.value;
    var area = areaSelect.value;
    var bucket = priceSelect.value;
    var list = PROPERTIES.filter(function (property) {
      return (!type || property.type === type) &&
        (!area || property.area === area) &&
        matchesPrice(property, bucket);
    });
    render(list, Boolean(type || area || bucket));
    if (scroll) {
      document.getElementById('properties').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  document.getElementById('search-btn').addEventListener('click', function () {
    applyFilters(true);
  });

  [typeSelect, areaSelect, priceSelect].forEach(function (select) {
    select.addEventListener('change', function () { applyFilters(false); });
  });

  resetBtn.addEventListener('click', function () {
    typeSelect.value = '';
    areaSelect.value = '';
    priceSelect.value = '';
    applyFilters(false);
  });

  /* نافذة تفاصيل الوحدة */
  function fact(label, value) {
    return '<div class="pd__fact"><span>' + label + '</span><strong>' + value + '</strong></div>';
  }

  function openProperty(id) {
    var property = PROPERTIES.filter(function (item) { return item.id === id; })[0];
    if (!property) return;

    document.getElementById('pd-code').textContent = 'كود الوحدة ' + property.code;
    document.getElementById('pd-price').textContent = millions(property.price);
    document.getElementById('pd-title').textContent = property.title;
    document.getElementById('pd-loc').innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-pin"/></svg>' +
      property.area + '، ' + property.district;
    document.getElementById('pd-desc').textContent = property.desc;

    var images = document.querySelectorAll('.pd__media img');
    images[0].src = property.photos[0].src;
    images[0].alt = property.photos[0].alt;
    images[1].src = property.photos[1].src;
    images[1].alt = property.photos[1].alt;

    document.getElementById('pd-facts').innerHTML =
      fact('المساحة', property.size + ' م²') +
      fact('الغرف', property.beds + ' غرف') +
      fact('الحمامات', property.baths) +
      fact('النوع', property.type) +
      fact('التسليم', property.delivery) +
      fact('الكود', property.code);

    document.getElementById('pd-features').innerHTML = property.features.map(function (feature) {
      return '<li><svg class="i" aria-hidden="true"><use href="#i-check"/></svg>' + feature + '</li>';
    }).join('');

    document.getElementById('pd-wa').href = 'https://wa.me/' + SITE.whatsapp + '?text=' +
      encodeURIComponent('مرحباً، أستفسر عن الوحدة ' + property.code + '، ' + property.title + ' في ' + property.area);

    lastFocus = document.activeElement;
    dialog.showModal();
    document.documentElement.classList.add('is-locked');
    document.getElementById('pd-close').focus();
  }

  function closeProperty() {
    if (!dialog.open) return;
    dialog.close();
    document.documentElement.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  grid.addEventListener('click', function (event) {
    var card = event.target.closest('.card');
    if (card) openProperty(card.getAttribute('data-id'));
  });

  grid.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var card = event.target.closest('.card');
    if (!card) return;
    event.preventDefault();
    openProperty(card.getAttribute('data-id'));
  });

  document.getElementById('pd-close').addEventListener('click', closeProperty);
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) closeProperty();
  });
  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('is-locked');
  });
  document.getElementById('pd-visit').addEventListener('click', function () {
    closeProperty();
  });

  /* فورم التواصل */
  var formBtn = document.getElementById('form-btn');
  var status = document.getElementById('form-status');
  var nameInput = document.getElementById('c-name');
  var phoneInput = document.getElementById('c-phone');

  formBtn.addEventListener('click', function () {
    var digits = phoneInput.value.replace(/\D/g, '');
    if (nameInput.value.trim().length < 3 || digits.length < 10) {
      status.textContent = 'اكتب الاسم ورقم موبايل صحيح (11 رقماً) قبل الإرسال.';
      status.classList.add('is-on', 'is-error');
      return;
    }
    status.textContent = 'وصلنا طلبك يا ' + nameInput.value.trim().split(' ')[0] + '. سنتواصل معك خلال ساعات العمل.';
    status.classList.remove('is-error');
    status.classList.add('is-on');
    nameInput.value = '';
    phoneInput.value = '';
    document.getElementById('c-msg').value = '';
  });

  /* قائمة الموبايل */
  var toggle = document.querySelector('.nav-toggle');
  var panel = document.getElementById('nav-panel');
  toggle.addEventListener('click', function () {
    var open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  });
  panel.addEventListener('click', function (event) {
    if (event.target.tagName === 'A') {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  render(PROPERTIES, false);
})();
