(function () {
  var cartCount = 0;
  var badge = document.getElementById('cart-count');

  document.querySelectorAll('.btn-add').forEach(function (btn) {
    btn.addEventListener('click', function () {
      cartCount += 1;
      if (badge) badge.textContent = String(cartCount);
      var original = btn.textContent;
      btn.textContent = 'Added ✓';
      setTimeout(function () {
        btn.textContent = original;
      }, 900);
    });
  });
})();
