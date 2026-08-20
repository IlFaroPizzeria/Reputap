// Sticky add-to-cart bar behaviour.
// Muestra la barra cuando el usuario hace scroll más allá del bloque de compra
// principal, y añade el producto al carrito vía AJAX Cart API de Shopify.
(function () {
  var bar = document.getElementById('sticky-atc');
  if (!bar) return;

  var button = document.getElementById('sticky-atc-button');
  var mainForm = document.querySelector('product-form form, form[action*="/cart/add"]');

  // Muestra la barra sticky cuando el formulario principal de compra
  // deja de estar visible en pantalla.
  var trigger = mainForm || document.querySelector('.product__info-wrapper');
  if (trigger && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          bar.classList.toggle('is-visible', !entry.isIntersecting);
        });
      },
      { threshold: 0 }
    );
    observer.observe(trigger);
  } else {
    // Fallback: mostrar siempre en móvil si no hay IntersectionObserver.
    bar.classList.add('is-visible');
  }

  button.addEventListener('click', function () {
    var variantId = button.getAttribute('data-variant-id');
    if (!variantId) return;

    button.disabled = true;
    var originalText = button.textContent;
    button.textContent = 'Añadiendo…';

    fetch(window.Shopify.routes.root + 'cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: [{ id: variantId, quantity: 1 }] }),
    })
      .then(function (res) {
        if (!res.ok) throw new Error('No se pudo añadir al carrito');
        return res.json();
      })
      .then(function () {
        document.dispatchEvent(new CustomEvent('cart:refresh'));
        if (!document.querySelector('cart-drawer, cart-notification')) {
          window.location.href = window.Shopify.routes.root + 'cart';
          return;
        }
        button.textContent = 'Añadido ✓';
        setTimeout(function () {
          button.textContent = originalText;
          button.disabled = false;
        }, 1500);
      })
      .catch(function () {
        button.textContent = 'Error, prueba de nuevo';
        setTimeout(function () {
          button.textContent = originalText;
          button.disabled = false;
        }, 1500);
      });
  });
})();