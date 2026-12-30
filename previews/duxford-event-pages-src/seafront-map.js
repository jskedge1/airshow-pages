/* The Seafront page without a 3D model: the live page's own map and tide line move into #sbMap, with its own script still running it. */
(function () {
  var D = document;
  function go() {
    if (!(window.EV && EV.ready)) { setTimeout(go, 40); return; }
    var sf = D.querySelector('sf-command'), to = D.getElementById('sbMap');
    if (!sf || !to) return;
    to.appendChild(sf);
    if (sf.shadowRoot && !sf.shadowRoot.querySelector('#sbOnly')) {  /* the boxes under the map have their own place higher up the page */
      var c = D.createElement('style'); c.id = 'sbOnly';
      c.textContent = '.l1-below,.foot{display:none!important}:host{margin:0!important}';
      sf.shadowRoot.appendChild(c);
      window.dispatchEvent(new Event('resize'));
    }
  }
  go();
})();
