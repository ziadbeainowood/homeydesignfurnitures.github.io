/* ==========================================================
   HOMEY DESIGN & FURNITURES — script.js (Vanilla JS, no deps)
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- PRELOADER ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('hide'), 350);
  });
  // Fallback in case 'load' already fired or is slow
  setTimeout(() => preloader && preloader.classList.add('hide'), 2500);

  /* ---------- NAVBAR SCROLL STATE ---------- */
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    backToTop.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- MOBILE MENU ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen);
  });
  mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- LANGUAGE TOGGLE (EN <-> AR) ---------- */
  const langToggle = document.getElementById('langToggle');
  const enLabel = langToggle.querySelector('.lang-en');
  const arLabel = langToggle.querySelector('.lang-ar');
  let currentLang = localStorage.getItem('homey-lang') || 'en';

  function applyLanguage(lang){
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-en]').forEach(el => {
      const value = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
      if (value !== null) el.textContent = value;
    });
    document.querySelectorAll('[data-en-ph]').forEach(el => {
      const value = lang === 'ar' ? el.getAttribute('data-ar-ph') : el.getAttribute('data-en-ph');
      if (value !== null) el.setAttribute('placeholder', value);
    });

    enLabel.classList.toggle('active', lang === 'en');
    arLabel.classList.toggle('active', lang === 'ar');
    localStorage.setItem('homey-lang', lang);
  }

  langToggle.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    applyLanguage(currentLang);
  });

  applyLanguage(currentLang);

  /* ---------- GALLERY DATA ---------- */
  const galleries = {
    kitchen: {
      folder: 'image/Kitchen',
      files: ['00.jpeg','01.jpg','02.png','03.png','04.jpg','05.jpg','06.jpg','07.jpg','08.jpg','09.jpg',
              '10.jpg','11.jpg','12.png','13.jpeg','14.jpg','15.jpg','16.png','17.jpg','18.jpg','19.png','20.jpeg'],
      label: { en: 'Kitchen', ar: 'المطبخ' }
    },
    bedroom: {
      folder: 'image/Bedroom',
      files: ['01.png','02.png','03.png','04.png','05.png','06.png','07.png','08.png','09.jpg','10.jpg',
              '11.jpg','12.jpeg','13.jpg','14.jpeg','15.jpeg','16.jpeg','17.jpg','18.jpg','19.png','20.png'],
      label: { en: 'Bedroom', ar: 'غرفة النوم' }
    },
    livingroom: {
      folder: 'image/Living Room',
      files: ['01.jpg','02.jpeg','03.jpg','05.jpeg','06.jpeg','07.png','08.jpg','09.jpg','10.jpg',
              '11.jpg','12.jpg','13.jpg','14.jpg','15.jpeg','16.png','17.jpeg','18.jpeg','19.jpeg','20.jpeg'],
      label: { en: 'Living Room', ar: 'غرفة المعيشة' }
    },
    wallunit: {
      folder: 'image/Wall Unit',
      files: ['01.jpg','02.png','03.png','04.jpg','05.png','06.png','07.png','08.png','09.jpg','10.jpg',
              '11.jpg','12.jpg','13.jpg','14.jpg','15.jfif','16.jfif','17.jpg','18.jpg','19.jpg','20.jpg'],
      label: { en: 'Wall Unit', ar: 'وحدة الحائط' }
    },
    furnitures: {
      folder: 'image/Furnitures',
      files: ['01.jpg','02.jpg','03.jpeg','04.png','05.jpg','06.jpeg','07.png','08.png','09.jpeg','10.png',
              '11.png','12.png','13.png','14.png','15.png','16.png','17.png','18.png','19.png','20.png'],
      label: { en: 'Furnitures', ar: 'الأثاث' }
    }
  };

  // Flat list of every image across the site, used by the lightbox for prev/next
  const allImages = [];

  Object.entries(galleries).forEach(([key, data]) => {
    const grid = document.getElementById('grid-' + key);
    if (!grid) return;
    data.files.forEach((file, i) => {
      const src = `${data.folder}/${file}`;
      const name = file.split('.')[0];
      const altEn = `${data.label.en} ${name}`;
      const altAr = `${data.label.ar} ${name}`;

      const item = document.createElement('div');
      item.className = 'gallery-item';
      item.innerHTML = `
        <img src="${src}" alt="${altEn}" loading="lazy"
             data-en-alt="${altEn}" data-ar-alt="${altAr}"
             onerror="this.closest('.gallery-item').classList.add('img-missing')">
        <span class="zoom-hint">&#128269;</span>`;

      const globalIndex = allImages.length;
      allImages.push({ src, alt: altEn });

      item.addEventListener('click', () => openLightbox(globalIndex));
      grid.appendChild(item);
    });
  });

  /* ---------- LIGHTBOX (click an image to view it full-size) ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxCount = document.getElementById('lightboxCount');
  let activeIndex = 0;

  function openLightbox(index){
    activeIndex = index;
    renderLightbox();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function renderLightbox(){
    const item = allImages[activeIndex];
    if (!item) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCount.textContent = `${activeIndex + 1} / ${allImages.length}`;
  }
  function closeLightbox(){
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  function showPrev(){ activeIndex = (activeIndex - 1 + allImages.length) % allImages.length; renderLightbox(); }
  function showNext(){ activeIndex = (activeIndex + 1) % allImages.length; renderLightbox(); }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', showPrev);
  lightboxNext.addEventListener('click', showNext);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });

  /* ---------- CONTACT / FEEDBACK FORM ---------- */
  const form = document.getElementById('feedbackForm');
  const formStatus = document.getElementById('formStatus');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const message = form.querySelector('[name="message"]').value.trim();

    const subject = encodeURIComponent(`Feedback from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:info@homeydecordesign.com?subject=${subject}&body=${body}`;

    const isAr = document.documentElement.lang === 'ar';
    formStatus.textContent = isAr
      ? 'شكراً لك! سيتم فتح تطبيق البريد لإرسال ملاحظاتك.'
      : 'Thank you! Your email app will open to send your feedback.';
    form.reset();
  });

  /* ---------- BACK TO TOP ---------- */
  const backToTop = document.getElementById('backToTop');
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- FOOTER YEAR ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

});
