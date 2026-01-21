import { test, expect } from '@playwright/test';

// Inicializa localStorage antes de cargar la página del carrito
test('carrito: renderizar items, totales y vaciar', async ({ page }) => {
  await page.addInitScript(() => {
    const carrito = [
      { id: 1, nombre: 'Laptop Pro', precio: 1200, imagen: 'assets/images/laptop.jpg', stock: 10, cantidad: 1, categoria: 'laptops', descripcion: 'Potente laptop' },
      { id: 2, nombre: 'Mouse Gamer', precio: 35.5, imagen: 'assets/images/mouse.jpg', stock: 50, cantidad: 2, categoria: 'accesorios', descripcion: 'Mouse preciso' }
    ];
    localStorage.setItem('carrito', JSON.stringify(carrito));
  });

  await page.goto('/carrito');

  // Hay tarjetas de productos
  await expect(page.locator('#cart-items .card')).toHaveCount(2);

  // Totales: subtotal = 1200*1 + 35.5*2 = 1271.0
  // taxes = 16% = 203.36, shipping = 0 (>= 500), total = 1474.36
  await expect(page.locator('#subtotal')).toHaveText('$1271.00');
  await expect(page.locator('#taxes')).toHaveText('$203.36');
  await expect(page.locator('#shipping')).toHaveText('Gratis');
  await expect(page.locator('#total')).toHaveText('$1474.36');

  // Aplicar cupón 10%
  await page.fill('#couponCode', 'DESCUENTO10');
  await page.click('#applyCoupon');

  // Total baja: nuevo total = 1474.36 - 127.10 = 1347.26
  await expect(page.locator('#total')).toHaveText('$1347.26');

  // Vaciar carrito (aceptar confirmación en SweetAlert2)
  await page.click('#clear-cart');
  await page.click('.swal2-confirm');

  await expect(page.locator('#empty-cart')).toBeVisible();
  const carrito = await page.evaluate(() => JSON.parse(localStorage.getItem('carrito')) || []);
  expect(carrito.length).toBe(0);
});
