(() => {
  'use strict';
  const cities = ['Mekelle','Adigrat','Shire (Inda Selassie)','Axum','Adwa','Wukro','Alamata','Maychew','Humera','Abi Adi'];
  const cityTi = {'Mekelle':'መቐለ','Adigrat':'ዓዲግራት','Shire (Inda Selassie)':'ሽረ (እንዳስላሴ)','Axum':'ኣኽሱም','Adwa':'ዓድዋ','Wukro':'ውቕሮ','Alamata':'ኣላማጣ','Maychew':'ማይጨው','Humera':'ሑመራ','Abi Adi':'ዓብዪ ዓዲ'};
  const $ = id => document.getElementById(id);
  let originValue = '', destinationValue = '', selectedBus = null, selectedPayment = 'Telebirr', language = 'en';
  const tr = (en, ti) => language === 'ti' ? ti : en;
  const labelCity = city => language === 'ti' ? (cityTi[city] || city) : city;
  const pickerConfig = [
    {key:'origin', trigger:$('originTrigger'), panel:$('originPicker'), placeholder:'Choose departure', tiPlaceholder:'መበገሲ ምረጹ'},
    {key:'destination', trigger:$('destinationTrigger'), panel:$('destinationPicker'), placeholder:'Choose destination', tiPlaceholder:'መዳረሻ ምረጹ'}
  ];
  function closePickers(except = '') {
    pickerConfig.forEach(item => {
      if (item.key === except) return;
      item.panel.hidden = true;
      item.trigger.setAttribute('aria-expanded','false');
      item.trigger.closest('.city-field').classList.remove('open');
    });
  }
  function renderPicker(item) {
    const current = item.key === 'origin' ? originValue : destinationValue;
    const other = item.key === 'origin' ? destinationValue : originValue;
    item.panel.innerHTML = `<div class="picker-panel-top"><span>${tr('SELECT A CITY','ከተማ ምረጹ')}</span><span class="picker-direction">${item.key === 'origin' ? 'FROM' : 'TO'} <i>· ${cities.length.toString().padStart(2,'0')} ${tr('CITIES','ከተማታት')}</i></span></div>` + cities.map((city,index) => {
      const disabled = city === other;
      const active = city === current;
      return `<button type="button" class="city-option${active?' selected':''}" role="option" aria-selected="${active}" ${disabled?'disabled':''} data-city="${city.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"><span class="city-option-index">${String(index+1).padStart(2,'0')}</span><span class="city-option-name">${labelCity(city)}</span><span class="city-option-check">${active?'✓':'↗'}</span></button>`;
    }).join('');
    item.panel.querySelectorAll('[data-city]').forEach(button => button.addEventListener('click', () => {
      if (item.key === 'origin') originValue = button.dataset.city; else destinationValue = button.dataset.city;
      updatePickerLabels(); closePickers();
      $('results').hidden = true;
      $('routeNote').textContent = tr('Select your departure and destination to see available demo buses.','ኣውቶቡሳት ንምርኣይ ከተማ መበገሲን መዳረሻን ምረጹ');
    }));
  }
  function updatePickerLabels() {
    pickerConfig.forEach(item => {
      const value = item.key === 'origin' ? originValue : destinationValue;
      const valueNode = item.trigger.querySelector('.picker-value');
      valueNode.textContent = value ? labelCity(value) : tr(item.placeholder,item.tiPlaceholder);
      item.trigger.classList.toggle('has-value',!!value);
      renderPicker(item);
    });
  }
  function togglePicker(item) {
    const opening = item.panel.hidden;
    closePickers(item.key);
    item.panel.hidden = !opening;
    item.trigger.setAttribute('aria-expanded',String(opening));
    item.trigger.closest('.city-field').classList.toggle('open',opening);
    if (opening) renderPicker(item);
  }
  // The entire departure/destination card is a touch target, not only its text.
  pickerConfig.forEach(item => {
    const field = item.trigger.closest('.city-field');
    field.setAttribute('role','group');
    field.addEventListener('click', event => {
      if (event.target.closest('[data-city]')) return;
      if (event.target.closest('button') && !event.target.closest('.picker-trigger')) return;
      togglePicker(item);
    });
    field.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target === field) {
        event.preventDefault(); togglePicker(item);
      }
    });
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.city-field')) closePickers();
  });
  function setLanguage(lang) {
    language = lang;
    document.documentElement.lang = lang === 'ti' ? 'ti' : 'en';
    document.querySelectorAll('[data-en],[data-ti]').forEach(el => {
      const value = el.getAttribute(lang === 'ti' ? 'data-ti' : 'data-en');
      if (value !== null) el.textContent = value;
    });
    document.querySelectorAll('[data-en-html],[data-ti-html]').forEach(el => {
      const value = el.getAttribute(lang === 'ti' ? 'data-ti-html' : 'data-en-html');
      if (value !== null) el.innerHTML = value;
    });
    document.querySelectorAll('.language-option').forEach(button => {
      const active = button.dataset.lang === lang;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    updatePickerLabels();
    if (selectedBus) updateCheckoutSummary();
    closePickers();
  }
  document.querySelectorAll('.language-option').forEach(button => button.addEventListener('click',() => setLanguage(button.dataset.lang)));
  const sampleBuses = [
    {operator:'RAAS Coach',type:'Executive coach',depart:'06:30',arrive:'10:15',duration:'3h 45m',fare:650,seats:18},
    {operator:'Tigray Express',type:'Standard coach',depart:'08:00',arrive:'12:10',duration:'4h 10m',fare:520,seats:24},
    {operator:'Highland Travel',type:'Comfort coach',depart:'10:30',arrive:'14:20',duration:'3h 50m',fare:720,seats:12}
  ];
  function updateCheckoutSummary() {
    if (!selectedBus) return;
    $('checkoutSummary').innerHTML = `<strong>${selectedBus.operator}</strong><br>${labelCity(selectedBus.from)} → ${labelCity(selectedBus.to)}<br>${selectedBus.depart} ${tr('departure','መበገሲ')} · ${selectedBus.type}<br><strong>ETB ${selectedBus.fare.toLocaleString()}</strong> <span style="color:#888">(${tr('sample fare','ናይ ሙከራ ዋጋ')}</span>`;
  }
  function renderBuses() {
    const from = originValue, to = destinationValue;
    if (!from || !to) {
      $('routeNote').textContent = tr('Choose both cities to continue.','ንምቕጻል ክልቲአን ከተማታት ምረጹ');
      return;
    }
    if (from === to) {
      $('routeNote').textContent = tr('Departure and destination must be different cities.','መበገሲን መዳረሻን ዝተፈላለዩ ከተማታት ክኾኑ ኣለዎም');
      return;
    }
    $('routeNote').textContent = tr(`Showing sample coach options for ${from} → ${to}.`,`ን${labelCity(from)} → ${labelCity(to)} ናይ ሙከራ ኣማራጺታት ኣውቶቡስ ይርከቡ`);
    $('routeTitle').textContent = `${labelCity(from)}  →  ${labelCity(to)}`;
    $('busList').innerHTML = sampleBuses.map((bus,index) => `<article class="bus-card"><div class="bus-company">${bus.operator}<small>${tr(bus.type,bus.type==='Executive coach'?'ኤክዚኪዩቲቭ ኣውቶቡስ':bus.type==='Standard coach'?'ስታንዳርድ ኣውቶቡስ':'ኮምፈርት ኣውቶቡስ')}</small></div><div class="bus-meta"><strong>${bus.depart} <span style="color:#777">→</span> ${bus.arrive}</strong><small>${bus.duration} · ${tr('Sample departure','ናይ ሙከራ መበገሲ')}</small></div><div class="bus-price">ETB ${bus.fare.toLocaleString()}<small>${bus.seats} ${tr('sample seats shown','ናይ ሙከራ መቀመጢ')}</small></div><button class="choose-bus" type="button" data-bus="${index}">${tr('CHOOSE BUS','ኣውቶቡስ ምረጹ')} ↗</button></article>`).join('');
    $('results').hidden = false;
    $('results').scrollIntoView({behavior:'smooth',block:'start'});
    $('busList').querySelectorAll('[data-bus]').forEach(button => button.addEventListener('click',() => openCheckout(Number(button.dataset.bus))));
  }
  $('searchBuses').addEventListener('click',renderBuses);
  $('swapCities').addEventListener('click',() => {
    [originValue,destinationValue] = [destinationValue,originValue];
    updatePickerLabels(); $('results').hidden = true;
  });
  function openCheckout(index) {
    selectedBus = {...sampleBuses[index],from:originValue,to:destinationValue};
    updateCheckoutSummary(); $('bookingConfirmation').hidden = true; $('completePayment').disabled = false;
    $('completePayment').innerHTML = `<span>${tr('CONFIRM DEMO BOOKING','ክፍሊት ይፈጽሙ')}</span> <span>↗</span>`;
    $('checkout').hidden = false;
  }
  $('closeCheckout').addEventListener('click',() => $('checkout').hidden = true);
  $('checkout').addEventListener('click',event => { if (event.target === $('checkout')) $('checkout').hidden = true; });
  $('paymentOptions').querySelectorAll('[data-method]').forEach(button => button.addEventListener('click',() => {
    selectedPayment = button.dataset.method;
    $('paymentOptions').querySelectorAll('.payment-option').forEach(item => item.classList.toggle('selected',item === button));
  }));
  $('completePayment').addEventListener('click',() => {
    if (!selectedBus) return;
    const reference = 'RAAS-' + Math.random().toString(36).slice(2,8).toUpperCase();
    $('bookingConfirmation').innerHTML = `<strong>${tr('DEMO BOOKING CONFIRMED','ናይ ሙከራ ምምዝጋብ ተረጋጊጹ')}</strong><br>${tr('Reference','መለለዪ')}: ${reference}<br>${tr('Payment method','ኣገባብ ክፍሊት')}: ${selectedPayment}<br><br>${tr('No payment was processed. This is a local demonstration only.','ክፍሊት ኣይተፈጸመን። እዚ ናይ ሙከራ ጥራይ እዩ።')}`;
    $('bookingConfirmation').hidden = false; $('completePayment').disabled = true;
    $('completePayment').textContent = tr('DEMO BOOKING CREATED','ክፍሊት ተፈጺሙ');
  });
  document.addEventListener('keydown',event => { if (event.key === 'Escape') { $('checkout').hidden = true; closePickers(); } });
  updatePickerLabels();
})();
