const world = document.querySelector('#world')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
if (!motion.matches && window.mountScrollWorld) {
  window.mountScrollWorld(world, {
    nav: false, atmosphere: false, sections: [{
      id: 'studio', label: 'Studio', still: './scene/cover.webp',
      clip: './scene/studio-flight.mp4', accent: '#dcad7d', scroll: 1.5
    }]
  })
  document.body.classList.add('in-flight')
  function sync() {
    const progress = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))
    document.body.style.setProperty('--reveal', Math.min(1, Math.max(0, (progress - .68) / .22)))
  }
  addEventListener('scroll', sync, {passive: true})
  sync()
}
