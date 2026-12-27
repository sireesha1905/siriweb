const RESTAURANT = {
  name: 'Ganapathi Hotel',
  phone: '+91 95249 03280',
  phoneLink: '+919524903280',
  whatsappLink: '919524903280',
  address: '4, Near Outer Ring Road, Kariyammana Agrahara, Bellandur, Bengaluru, Karnataka 560103, India',
  plusCode: 'WMPP+HC Bengaluru, Karnataka',
};

// Keep unverified restaurant details unpublished. Add owner-confirmed entries here.
const MENU_ITEMS = [];
const OPENING_HOURS = [];
const activeCategory = { value: 'all' };

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const menuSearch = document.querySelector('#menu-search');
const menuResults = document.querySelector('#menu-results');
const reservationForm = document.querySelector('#reservation-form');
const reservationStatus = document.querySelector('#reservation-status');
const contactForm = document.querySelector('#contact-form');
const contactStatus = document.querySelector('#contact-status');
const yearElement = document.querySelector('#current-year');
const scrollProgress = document.querySelector('.scroll-progress');
const scrollProgressFill = scrollProgress?.querySelector('span');
let progressFrame = 0;

if (yearElement) yearElement.textContent = new Date().getFullYear();

function updateScrollProgress() {
  if (!scrollProgress || !scrollProgressFill || progressFrame) return;
  progressFrame = window.requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? Math.min(1, window.scrollY / scrollableHeight) : 0;
    scrollProgressFill.style.transform = `scaleX(${progress})`;
    scrollProgress.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    progressFrame = 0;
  });
}

updateScrollProgress();
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);

function setHeaderState() {
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
}

setHeaderState();
window.addEventListener('scroll', setHeaderState, { passive: true });

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  navigation?.classList.toggle('is-open', !isOpen);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
    navigation?.classList.remove('is-open');
  }
});

if ('IntersectionObserver' in window) {
  const sectionLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => link.removeAttribute('aria-current'));
      const activeLink = sectionLinks.find((link) => link.hash === `#${entry.target.id}`);
      activeLink?.setAttribute('aria-current', 'location');
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

  ['story', 'menu', 'gallery', 'reserve', 'visit'].forEach((id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });
}

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 })
  : null;

document.querySelectorAll('.reveal').forEach((element) => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add('is-visible');
});

function createMenuCard(item) {
  const card = document.createElement('article');
  card.className = 'menu-card';

  const top = document.createElement('div');
  top.className = 'menu-card-top';
  const title = document.createElement('h3');
  title.textContent = item.name;
  const price = document.createElement('span');
  price.className = 'menu-price';
  price.textContent = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(item.price);
  top.append(title, price);

  const description = document.createElement('p');
  description.textContent = item.description;
  const tags = document.createElement('div');
  tags.className = 'menu-tags';
  const diet = document.createElement('span');
  const indicator = document.createElement('span');
  indicator.className = `food-indicator ${item.vegetarian ? 'vegetarian' : 'non-vegetarian'}`;
  indicator.setAttribute('aria-hidden', 'true');
  diet.append(indicator, document.createTextNode(item.vegetarian ? 'Vegetarian' : 'Non-vegetarian'));
  tags.append(diet);
  if (item.popular) {
    const popularTag = document.createElement('span');
    popularTag.textContent = 'Popular';
    tags.append(popularTag);
  }

  card.append(top, description, tags);
  return card;
}

function renderMenu() {
  const query = (menuSearch?.value || '').trim().toLocaleLowerCase();
  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory = activeCategory.value === 'all'
      || (activeCategory.value === 'vegetarian' && item.vegetarian)
      || (activeCategory.value === 'non-vegetarian' && !item.vegetarian)
      || (activeCategory.value === 'popular' && item.popular);
    const matchesQuery = `${item.name} ${item.description}`.toLocaleLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  menuResults.replaceChildren();
  if (filteredItems.length) {
    const grid = document.createElement('div');
    grid.className = 'menu-card-grid';
    filteredItems.forEach((item) => grid.append(createMenuCard(item)));
    menuResults.append(grid);
    return;
  }

  const emptyState = document.createElement('div');
  emptyState.className = 'menu-empty';
  const title = document.createElement('h3');
  const description = document.createElement('p');
  const link = document.createElement('a');
  link.className = 'text-link text-link-light';
  link.href = '#visit';
  link.append(document.createTextNode('Ask us about the menu '));
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  link.append(arrow);

  if (!MENU_ITEMS.length) {
    title.textContent = 'Our menu is being updated.';
    description.textContent = 'Verified dishes and prices are not available online yet. Please contact us for the current selection.';
  } else {
    title.textContent = 'Nothing on the menu just yet.';
    description.textContent = 'Try a different search or category, or get in touch with us.';
  }

  emptyState.append(title, description, link);
  menuResults.append(emptyState);
}

document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => {
    activeCategory.value = button.dataset.category || 'all';
    document.querySelectorAll('.filter-button').forEach((filter) => {
      const isActive = filter === button;
      filter.classList.toggle('is-active', isActive);
      filter.setAttribute('aria-pressed', String(isActive));
    });
    renderMenu();
  });
});

menuSearch?.addEventListener('input', renderMenu);
renderMenu();

function buildWhatsAppUrl(message) {
  return `https://wa.me/${RESTAURANT.whatsappLink}?text=${encodeURIComponent(message)}`;
}

reservationForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!reservationForm.reportValidity()) return;

  const formData = new FormData(reservationForm);
  const date = new Date(`${formData.get('date')}T00:00:00`);
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  const message = [
    `Hello ${RESTAURANT.name}, I would like to enquire about a dine-in table.`,
    `Name: ${formData.get('name')}`,
    `Preferred date: ${formattedDate}`,
    `Preferred time: ${formData.get('time')}`,
    `Guests: ${formData.get('guests')}`,
    'Please let me know if this is available. I understand this enquiry is not a confirmed reservation.',
  ].join('\n');

  reservationStatus.textContent = 'WhatsApp is opening with your enquiry. Your table is not confirmed until the restaurant replies.';
  window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
});

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const message = [
    `Hello ${RESTAURANT.name},`,
    `My name is ${formData.get('name')}.`,
    String(formData.get('message')),
  ].join('\n');

  contactStatus.textContent = 'WhatsApp is opening with your message. It remains a draft until you choose to send it.';
  window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
});

const hoursElement = document.querySelector('#contact-hours');
if (hoursElement && OPENING_HOURS.length) {
  const list = document.createElement('span');
  list.className = 'opening-hours-list';
  OPENING_HOURS.forEach(({ day, hours }, index) => {
    if (index) list.append(document.createElement('br'));
    list.append(document.createTextNode(`${day}: ${hours}`));
  });
  hoursElement.replaceChildren(list);
}

const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
const lightbox = document.querySelector('#lightbox');
const lightboxImage = lightbox?.querySelector('figure img');
const lightboxCaption = lightbox?.querySelector('figcaption');
let activeImageIndex = 0;

function showLightboxImage(index) {
  activeImageIndex = (index + galleryItems.length) % galleryItems.length;
  const sourceImage = galleryItems[activeImageIndex]?.querySelector('img');
  if (!sourceImage || !lightboxImage || !lightboxCaption) return;
  lightboxImage.src = sourceImage.currentSrc || sourceImage.src;
  lightboxImage.alt = sourceImage.alt;
  lightboxCaption.textContent = sourceImage.alt;
}

galleryItems.forEach((item, index) => {
  item.addEventListener('click', () => {
    showLightboxImage(index);
    lightbox?.showModal();
  });
});

lightbox?.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.close());
lightbox?.querySelector('.lightbox-prev')?.addEventListener('click', () => showLightboxImage(activeImageIndex - 1));
lightbox?.querySelector('.lightbox-next')?.addEventListener('click', () => showLightboxImage(activeImageIndex + 1));
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showLightboxImage(activeImageIndex - 1);
  if (event.key === 'ArrowRight') showLightboxImage(activeImageIndex + 1);
});

const dateInput = reservationForm?.querySelector('input[name="date"]');
if (dateInput) {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  dateInput.min = localDate;
}
