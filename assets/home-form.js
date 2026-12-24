import { contactEndpoint } from './contact-config.js';

const requests = [...document.querySelectorAll('[data-home-request]')];
let sending = false;
let delivered = false;
let lastPayload = '';
let requestId = '';
const RELAY_EMAIL = 'non-renseigne@mjwebpro.fr';

function newRequestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

function digits(value) {
  return value.replace(/\D/g, '');
}

function phoneOk(value) {
  const n = digits(value);
  return n.length === 10 || (n.length === 11 && n.startsWith('33')) || (n.length === 12 && n.startsWith('033'));
}

for (const container of requests) {
  const form = container.querySelector('form');
  const fields = form.elements;
  const status = container.querySelector('[role="status"]');
  form.addEventListener('input', event => {
    event.target.setCustomValidity?.('');
    status.replaceChildren();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || delivered) return;
    const name = fields.name.value.trim();
    const company = fields.company.value.trim();
    const trade = fields.trade.value.trim();
    const city = fields.city.value.trim();
    const email = fields.email.value.trim();
    const phone = fields.phone.value.trim();
    fields.phone.setCustomValidity(phoneOk(phone) ? '' : 'Indiquez un numéro de téléphone.');
    fields.name.setCustomValidity(name ? '' : 'Indiquez votre nom.');
    fields.trade.setCustomValidity(trade ? '' : 'Indiquez votre métier.');
    fields.city.setCustomValidity(city ? '' : 'Indiquez votre ville.');
    fields.email.value = email;
    if (email) fields.email.setCustomValidity(fields.email.checkValidity() ? '' : 'Indiquez un e-mail valide, ou laissez le champ vide.');
    if (!form.reportValidity()) return;

    const offerLabel = 'Site vitrine rapide';
    const payload = {
      kind: 'project',
      offer: 'Présence & visibilité',
      name,
      email: email || RELAY_EMAIL,
      company,
      message: 'Demande de maquette : ' + offerLabel +
        '\nOffre : ' + offerLabel +
        '\nTéléphone : ' + phone +
        '\nMétier : ' + trade +
        '\nNom : ' + name +
        '\nVille : ' + city +
        '\nEntreprise : ' + (company || 'non renseignée') +
        '\nE-mail : ' + (email || 'non renseigné'),
      url: '',
      website: fields.website.value
    };

    const fingerprint = JSON.stringify(payload);
    if (fingerprint !== lastPayload) {
      requestId = newRequestId();
      lastPayload = fingerprint;
    }
    payload.requestId = requestId;
    sending = true;
    for (const request of requests) {
      request.querySelector('fieldset').disabled = true;
      request.querySelector('[type="submit"]').disabled = true;
      request.querySelector('[role="status"]').replaceChildren();
    }
    status.textContent = 'Transmission en cours…';
    try {
      if (!contactEndpoint || payload.website) throw new Error('send');
      const response = await fetch(contactEndpoint, {
        method: 'POST', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
        signal: AbortSignal.timeout(18000)
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('send');
      delivered = true;
      const thanks = email
        ? 'Merci, c’est reçu. Je vous rappelle ou je vous réponds par e-mail.'
        : 'Merci, c’est reçu. Je vous rappelle au numéro indiqué.';
      for (const request of requests) {
        request.querySelector('form').hidden = true;
        const next = request.querySelector('.next-steps');
        if (next) next.hidden = true;
        request.querySelector('[role="status"]').textContent = thanks;
      }
      status.focus({ preventScroll: true });
      document.dispatchEvent(new CustomEvent('mj:form-success', { detail: { form: 'home-maquette-form' } }));
    } catch {
      const link = document.createElement('a');
      link.href = 'tel:+33632086837';
      link.textContent = '06 32 08 68 37';
      status.replaceChildren('L’envoi n’a pas abouti. Appelez-moi au ', link, '.');
    } finally {
      sending = false;
      if (!delivered) for (const request of requests) {
        request.querySelector('fieldset').disabled = false;
        request.querySelector('[type="submit"]').disabled = false;
      }
    }
  });
}
