import {CINEMA_90S} from './cinema-90s.js?v=20261205v2';
// Five seconds at rest, followed by a one-second dissolve. No image regeneration.
const hero = document.querySelector('[data-hero-carousel]');
if (hero) {
  const slides = [
    ['three-moods', 'Fashion Triptych', '66% top'],
    ['90s-cinema', '90s Cinema', '70% center'],
    ['dreamcore-train', 'Last Train', '65% center'],
  ];
  // Each filtered gallery gets one stable, already-shipped visual. The original
  // 3-photo slideshow remains unchanged when All is selected.
  const collectionHeroes=Object.freeze({
    Transformations:['dreamcore-train','Dreamcore','65% center'],
    Photography:['pool-memory','Pool Memory','65% center'],
    Cinema:['90s-cinema','90s Cinema','70% center'],
    Fashion:['white-suit','Fashion Editorial','66% top']
  });
  const art = hero.querySelector('.mc-explore-hero-art');
  const controls = hero.querySelector('.mc-hero-controls');
  const toggle = controls.querySelector('.mc-hero-toggle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let active = art.querySelector('img');
  let paused = reduced.matches;
  let visible = true;
  let busy = false;
  let timer;
  let category='All';
  let changeToken=0;
  const cache = new Map();
  const allowed = () => category==='All' && !paused && visible && !document.hidden;

  function load(index) {
    if (!cache.has(index)) {
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.style.setProperty('--hero-position', slides[index][2]);
      img.src = slides[index][0]==='90s-cinema'?CINEMA_90S.preview:`/lab/mood-previews/hero/${slides[index][0]}.webp?v=20261012-editorial-order1`;
      cache.set(index, img.decode().then(() => img).catch(() => {
        cache.delete(index);
        return null;
      }));
    }
    return cache.get(index);
  }

  function schedule() {
    clearTimeout(timer);
    if (allowed() && !busy) timer = setTimeout(() => advance(), 5000);
  }

  function updateControls() {
    const label = `${paused ? 'Play' : 'Pause'} hero slideshow`;
    toggle.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
    hero.dataset.heroSlide = slides[current][0];
  }

  async function fadeTo(incoming,token,duration=700) {
    if (!incoming || token!==changeToken) return false;
    if (incoming===active) return true;
    art.append(incoming);
    if (!reduced.matches && typeof incoming.animate==='function') {
      try {
        await incoming.animate([{opacity:0},{opacity:1}],{
          duration,easing:'ease-in-out'
        }).finished;
      } catch { /* reduced motion or a superseding filter can cancel it */ }
    }
    if(token!==changeToken){
      if(incoming!==active)incoming.remove();
      return false;
    }
    const outgoing=active;
    active=incoming;
    if(outgoing!==incoming)outgoing.remove();
    return true;
  }

  async function advance() {
    if (busy || !allowed()) return;
    clearTimeout(timer);
    busy = true;
    const token=++changeToken;
    const index = (current + 1) % slides.length;
    try {
      const incoming = await load(index);
      if (allowed() && await fadeTo(incoming,token,1000)) {
        current = index;
        updateControls();
        void load((current + 1) % slides.length);
      }
    } finally {
      busy = false;
      schedule();
    }
  }

  window.addEventListener('pv-mood-group-change',({detail})=>{
    const next=collectionHeroes[detail?.category] ? detail.category : 'All';
    if(next===category)return;
    category=next;
    const token=++changeToken;
    clearTimeout(timer);
    controls.hidden=next!=='All';
    hero.dataset.heroCategory=next;
    if(next==='All'){
      void load(current).then(async img=>{
        if(await fadeTo(img,token)){
          updateControls();
          schedule();
        }
      });
      return;
    }
    const [file,name,position]=collectionHeroes[next];
    const img=new Image();
    img.alt='';
    img.decoding='async';
    img.style.setProperty('--hero-position',position);
    img.src=file==='90s-cinema'?CINEMA_90S.preview:'/lab/mood-previews/hero/'+file+'.webp?v=20261121-category-hero1';
    void img.decode().then(async()=>{
      if(await fadeTo(img,token))hero.dataset.heroSlide=file;
    }).catch(()=>{/* preserve current hero if the image cannot load */});
  });

  toggle.addEventListener('click', () => {
    paused = !paused;
    updateControls();
    schedule();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    updateControls();
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  controls.hidden = false;
  updateControls();
  // Wait for the first photograph before starting its display time.
  active.decode().catch(() => {}).then(() => {
    load(1);
    schedule();
  });
}
