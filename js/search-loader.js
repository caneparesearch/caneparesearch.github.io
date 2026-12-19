// The navbar's magnifying glass, on every page. The search overlay's scripts (js/search-core.js
// and js/search-dialog.js, about 6 KB compressed) are not loaded with the page, since most
// visits never search: this fetches them the first time the icon is pointed at, touched or
// focused, and opens the overlay when it is clicked. Its addresses (fingerprinted) are on the
// link, in data-search-scripts.
//
// A click before the scripts arrive opens the overlay at once, with the cursor in the field (a
// phone shows its keyboard only for a field focused during the tap itself); the scripts then
// take over, keeping what has been typed. If they cannot load, Enter still submits the field to
// the search page. On the search page the icon focuses that page's own field instead, and
// browsers without <dialog> follow the link to /search/.
//
// Loaded with `defer`, so the document is fully parsed when this runs.
(function () {
  const links = document.querySelectorAll('a[data-search-dialog]')
  const dialog = document.getElementById('search-dialog')
  if (!links.length || !dialog || typeof dialog.showModal !== 'function') return

  let loading = null
  function load (urls) {
    if (!loading) {
      // one after the other, in order: search-dialog.js needs search-core.js
      loading = urls.reduce(function (previous, url) {
        return previous.then(function () {
          return new Promise(function (resolve, reject) {
            const script = document.createElement('script')
            script.src = url
            script.onload = resolve
            script.onerror = reject
            document.head.appendChild(script)
          })
        })
      }, Promise.resolve())
    }
    return loading
  }

  links.forEach(function (link) {
    const urls = (link.getAttribute('data-search-scripts') || '').split(' ').filter(Boolean)
    function prefetch () { load(urls).catch(function () {}) }
    link.addEventListener('pointerenter', prefetch, { once: true })
    link.addEventListener('touchstart', prefetch, { once: true, passive: true })
    link.addEventListener('focus', prefetch, { once: true })

    link.addEventListener('click', function (event) {
      // a new tab or window was asked for: let the link do that
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
      event.preventDefault()
      const pageField = document.getElementById('site-search-input')
      if (pageField) {
        pageField.focus()
        pageField.select()
        return
      }
      if (window.siteSearchDialog) {
        window.siteSearchDialog.open()
        return
      }
      // the scripts are still on their way: open the overlay now, in the tap itself
      dialog.showModal()
      dialog.querySelector('input[name="q"]').focus()
      load(urls).then(function () {
        if (window.siteSearchDialog && dialog.open) window.siteSearchDialog.open()
      }).catch(function () {})
    })
  })
})()
