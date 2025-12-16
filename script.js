const form = document.getElementById('quote-form');
const fields = {
  homeType: document.getElementById('home-type'),
  zip: document.getElementById('zip'),
  bedrooms: document.getElementById('bedrooms'),
  bathrooms: document.getElementById('bathrooms'),
  square: document.getElementById('square'),
  frequency: document.getElementById('frequency'),
};

const summaries = {
  total: document.getElementById('total-price'),
  discountNote: document.getElementById('discount-note'),
  bedroomsValue: document.getElementById('bedrooms-value'),
  bathroomsValue: document.getElementById('bathrooms-value'),
  squareValue: document.getElementById('square-value'),
  quoteNote: document.getElementById('quote-note'),
};

const addonInputs = [...document.querySelectorAll('.addon input')];

const prices = {
  base: {
    apartment: 3500,
    house: 4200,
    townhouse: 3900,
  },
  perBedroom: 750,
  perBathroom: 900,
  perSquare: 8, // per square meter beyond 50 m²
  addons: {
    deep: 1800,
    fridge: 800,
    oven: 900,
    windows: 1200,
    laundry: 600,
  },
  discounts: {
    weekly: 0.2,
    biweekly: 0.15,
    monthly: 0.1,
    once: 0,
  },
};

const formatMoney = (value) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(
    value,
  );

function calcBase() {
  const type = fields.homeType.value;
  const base = prices.base[type] || prices.base.apartment;
  const bedroomsPrice = fields.bedrooms.valueAsNumber * prices.perBedroom;
  const bathroomsPrice = fields.bathrooms.valueAsNumber * prices.perBathroom;
  const square = fields.square.valueAsNumber;
  const squareExtra = Math.max(square - 50, 0) * prices.perSquare;
  return base + bedroomsPrice + bathroomsPrice + squareExtra;
}

function calcAddons() {
  return addonInputs.reduce((sum, input) => (input.checked ? sum + prices.addons[input.value] : sum), 0);
}

function calcDiscount(baseWithAddons) {
  const code = fields.frequency.value;
  const discountRate = prices.discounts[code] || 0;
  return {
    discountRate,
    discountValue: Math.round(baseWithAddons * discountRate),
  };
}

function renderSummary() {
  summaries.bedroomsValue.textContent = fields.bedrooms.value;
  summaries.bathroomsValue.textContent = fields.bathrooms.value;
  summaries.squareValue.textContent = fields.square.value;

  const base = calcBase();
  const addons = calcAddons();
  const subtotal = base + addons;
  const { discountRate, discountValue } = calcDiscount(subtotal);
  const total = Math.max(subtotal - discountValue, 0);

  summaries.total.textContent = formatMoney(total);
  summaries.discountNote.textContent =
    discountRate > 0
      ? `Скидка за регулярность: −${Math.round(discountRate * 100)}% (${formatMoney(discountValue)})`
      : 'Без скидки';
  summaries.quoteNote.textContent = `Бронь: ${fields.bedrooms.value} спальни, ${fields.bathrooms.value} с/у, ${fields.square.value} м², ${fields.frequency.options[fields.frequency.selectedIndex].text}`;
}

function attachListeners() {
  Object.values(fields).forEach((input) => {
    input.addEventListener('input', renderSummary);
  });
  addonInputs.forEach((input) => input.addEventListener('change', renderSummary));
  document.getElementById('book-btn').addEventListener('click', () => {
    alert('Заявка отправлена! Мы свяжемся с вами для подтверждения.');
  });
}

renderSummary();
attachListeners();
