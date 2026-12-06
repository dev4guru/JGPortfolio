const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const reveals = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue
    target.classList.add("in-view")
    if (!reduced.matches && !target.matches(".tech-family")) target.animate([
      { opacity: .45, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 450, easing: 'ease-out' })
    reveals.unobserve(target)
  }
})
document.querySelectorAll('.mast,.job,.item').forEach(node => reveals.observe(node))
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('onscreen',entry.isIntersecting)
})
document.querySelectorAll('.tech-family').forEach(group => observer.observe(group))
const links = [...document.querySelectorAll('nav a')]
const pages = [...document.querySelectorAll('.sheet')]
function syncPage() {
  const current = pages.filter(el => el.getBoundingClientRect().top < innerHeight * .55).at(-1) || pages[0]
  for (const link of links) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
}
addEventListener('scroll', syncPage, {passive:true})
syncPage()

const ribbon = document.querySelector('.living-line')
const ctx = ribbon.getContext('2d')
if (ctx) {
  let frame = 0, previous = 0, time = 0, visible = false
  let width = 18, height = 1
  let milestones = []
  const phone = matchMedia("(max-width:700px)")
  const xAt = (y, strand) => width / 2 + Math.sin(y / 64 + time * .65 + strand * 2) * 3.1
    + Math.sin(y / 39 - time * .48 + strand) * 1.7
  function draw(now) {
    if (previous) time += Math.min((now - previous) / 1000, .06)
    previous = now
    ctx.clearRect(0, 0, width, height)
    for (let strand = 0; strand < (phone.matches ? 1 : 2); strand++) {
      ctx.strokeStyle = strand ? '#729bc78c' : '#285e9eab'
      ctx.lineWidth = .9
      ctx.beginPath()
      for (let y = 0; y <= height + 7; y += 7) {
        if (y === 0) ctx.moveTo(xAt(y, strand), y)
        else ctx.lineTo(xAt(y, strand), y)
      }
      ctx.stroke()
      ctx.fillStyle = strand ? '#507fb0' : '#174c99'
      for (let i = 0; i < (phone.matches ? 3 : 6); i++) {
        const y = (height * (i + strand * .5) / (phone.matches ? 3 : 6) + (time * (strand ? -13 : 18)) % height + height) % height
        ctx.beginPath()
        ctx.arc(xAt(y, strand), y, strand ? 1.7 : 2.3, 0, Math.PI * 2)
        ctx.fill()
        const near = milestones.find(mark => Math.abs(mark - y) < 9)
        if (near !== undefined) {
          const strength = 1 - Math.abs(near-y)/9
          ctx.beginPath()
          ctx.arc(width/2,near,4+strength*3,0,Math.PI*2)
          ctx.strokeStyle = 'rgba(43,107,162,' + strength*.45 + ')'
          ctx.stroke()
        }
      }
    }
    frame = requestAnimationFrame(draw)
  }
  function sync() {
    cancelAnimationFrame(frame)
    previous = 0
    document.documentElement.classList.toggle("motion-stopped",document.hidden)
    if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(draw)
  }
  new ResizeObserver(() => {
    milestones = [...document.querySelectorAll(".job")].map(job => job.getBoundingClientRect().top - ribbon.getBoundingClientRect().top + 10)
    width = ribbon.clientWidth
    height = ribbon.clientHeight
    if (!width || !height) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    ribbon.width = Math.round(width * ratio)
    ribbon.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    sync()
  }).observe(ribbon)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }).observe(ribbon)
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
}
