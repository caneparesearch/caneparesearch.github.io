// Contact us: the tag over the Google Map's pin (.contact-map-tag) stays put while the map moves,
// so it hides as soon as the map is used. A click, drag or scroll inside the map gives focus to
// its frame, which takes it from this page: the window's blur, with the frame now the active
// element, says so (the page cannot see events inside Google's frame).
//
// Loaded with `defer`, so the document is fully parsed when this runs.
(function () {
  const map = document.querySelector('.contact-map')
  const frame = map && map.querySelector('iframe')
  if (!frame) return

  window.addEventListener('blur', function () {
    // the frame takes focus a moment after the blur
    setTimeout(function () {
      if (document.activeElement === frame) map.classList.add('contact-map-used')
    }, 0)
  })
})()
