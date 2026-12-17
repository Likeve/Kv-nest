const facilities = [
  ['Exclusive property','Building.svg'],['Working area','Icons-8.svg'],['City skyline view','Icons-6.svg'],['International Wifi','Icons-5.svg'],
  ['Facilities customizable','Icons-4.svg'],['Bilingual service','Frame 75.svg'],['Self-check-in','Icons-7.svg'],['Long term stays allowed','Icons-3.svg'],
  ['Balcony','Icons-2.svg'],['Ergonomic desk & chair','Frame 81.svg'],['Smart Washer','Icons-1.svg'],['Vacuum cleaner','Frame 82.svg'],['Open kitchen','Icons.svg'],
  ['Air-conditioning','air-conditioning.svg'],['Open kitchen','open-kitchen.svg'],['Balcony','balcony.svg'],['Smart doorbell','smart-doorbell.svg'],
  ['High-chairs','high-chairs.webp'],['Ergonomic desk & chair','ergonomic-desk-chair.webp'],['Sofa','sofa.webp'],['Coffee table','coffee-table.webp'],
  ['Refrigerator','refrigerator.webp'],['Microwave','microwave.webp'],['Rice cooker','rice-cooker.webp'],['Kitchen hood','kitchen-hood.webp'],['Electric cooktop','electric-cooktop.webp'],
  ['Wardrobe','wardrobe.webp'],['Bedside table','bedside-table.webp'],['Smart Washer','smart-washer.webp'],['Vacuum cleaner','vacuum-cleaner.webp'],['Drying rack','drying-rack.webp'],
  ['Western-style toilet','western-toilet.webp'],['Shower','shower.webp'],['Hair-dryer','hair-dryer.webp'],['Toiletries','toiletries.webp'],
];
const categories = ['Featured offers','Housing facilities','Living room (Working area)','Bathroom','Kitchen','Bedroom & Balcony'];
const groups = [[0,1,2,3,4,5,6,7,8,9,10,11,12],[13,14,15,16],[17,18,19,20],[31,32,33,34],[21,22,23,24,25],[26,27,28,29,30]];

const apartmentItem = ([name, icon]) => `<div class="apartment-item"><img src="/images/apartment-icons/${encodeURIComponent(icon)}" width="20" height="20" alt=""><span>${name}</span></div>`;

export const apartmentMarkup = `<section id="apartment" class="apartment-section" aria-labelledby="apartment-title"><div class="wrap">
  <div class="apartment-heading"><div><div class="apartment-eyebrow reveal-fade">02 / The apartment</div><h2 id="apartment-title" class="reveal-heading">Everything you need.<br><span>Room to breathe.</span></h2></div><p>Approximately 60 m² of private living space in Chengdu. A place to live and work without sharing your home with strangers.</p></div>
  <div class="apartment-board">
    <nav class="apartment-tabs" role="tablist" aria-label="Apartment facilities">${categories.map((name,i)=>`<button type="button" role="tab" id="apartment-tab-${i}" data-apartment-tab="${i}" aria-controls="apartment-group-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${name}</button>`).join('')}</nav>
    <div class="apartment-groups">${groups.map((group,i)=>`<div class="apartment-group" id="apartment-group-${i}" role="tabpanel" aria-labelledby="apartment-tab-${i}"><h3 class="apartment-group-title">${categories[i]}</h3><div class="apartment-grid">${group.map(index=>apartmentItem(facilities[index])).join('')}</div></div>`).join('')}</div>
  </div>
</div></section>`;

export function initializeApartmentTabs() {
  const tabs = [...document.querySelectorAll('.apartment-tabs [role="tab"]')];
  const groups = [...document.querySelectorAll('.apartment-group')];
  const tabsEl = document.querySelector('.apartment-tabs');
  const groupsEl = document.querySelector('.apartment-groups');
  let current = -1;

  function setActive(i) {
    if (i === current) return;
    current = i;
    tabs.forEach((tab, k) => {
      const on = k === i;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
  }

  function matchHeights() {
    if (!tabsEl || !groupsEl) return;
    if (window.innerWidth > 900) {
      groupsEl.style.height = tabsEl.offsetHeight + 'px';
    } else {
      groupsEl.style.height = '';
    }
  }

  function readingOffset() {
    if (!groupsEl || !groups.length) return 24;
    const maxScroll = Math.max(0, groupsEl.scrollHeight - groupsEl.clientHeight);
    if (maxScroll <= 0) return 24;
    const lastTop = groups[groups.length - 1].offsetTop;
    return Math.max(24, lastTop - maxScroll);
  }

  function scrollToGroup(i) {
    const g = document.getElementById('apartment-group-' + i);
    if (g && groupsEl) groupsEl.scrollTo({ top: Math.max(0, g.offsetTop - readingOffset()), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  tabs.forEach((tab, index) => {
    tab.onclick = () => { setActive(index); scrollToGroup(index); };
    tab.onkeydown = (event) => {
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      setActive(next);
      scrollToGroup(next);
      tabs[next].focus();
    };
  });

  function spy() {
    if (!groupsEl) return;
    const offset = readingOffset();
    let idx = 0;
    groups.forEach((g, i) => { if (g.offsetTop <= groupsEl.scrollTop + offset) idx = i; });
    setActive(idx);
  }
  if (groupsEl) groupsEl.addEventListener('scroll', () => { window.requestAnimationFrame(spy); }, { passive: true });

  matchHeights();
  window.addEventListener('resize', matchHeights);
  spy();
}
