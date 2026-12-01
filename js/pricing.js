import { faceSVG } from './faces.js';
import { PLANS } from './plans.js';
document.querySelector('[data-logo]').innerHTML = faceSVG('forma');
const grid = document.querySelector('#price-grid');
const buttons = [...document.querySelectorAll('[data-billing]')];
let billing = 'monthly';
function render() {
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.billing === billing)));
  grid.innerHTML = Object.entries(PLANS).map(([id, plan]) => {
    const price = id === 'school' ? '<span class="talk">Not announced</span>' : `<span class="price-value">A$${id === 'teacher' && billing === 'annual' ? plan.annual / 12 : plan.monthly}</span><span class="price-unit">/ month</span>`;
    const billingCopy = id === 'school' ? 'For schools and teaching teams' : id === 'free' ? 'No charge' : id === 'teacher' && billing === 'annual' ? `A$${plan.annual} per year, proposed` : 'Proposed monthly billing';
    return `<article class="price-card ${id === 'teacher' ? 'featured' : ''}"><div><h2>${plan.name}</h2><p class="price-amount">${price}</p><p class="price-billing">${billingCopy}</p></div><div class="price-includes"><p>Proposed inclusions</p><ul>${plan.features.map(feature => `<li><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>${feature}</li>`).join('')}</ul></div></article>`;
  }).join('');
}
buttons.forEach(button => button.addEventListener('click', () => { billing = button.dataset.billing; render(); }));
render();
