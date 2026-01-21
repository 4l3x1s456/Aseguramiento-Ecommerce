import { test, expect } from '@playwright/test';

const mockProductos = {
  success: true,
  productos: [
    { id: 1, nombre: 'Laptop Pro', descripcion: 'Potente laptop', precio: 1200, stock: 10, categoria: 'laptops', imagen: 'laptop.jpg' },
    { id: 2, nombre: 'Mouse Gamer', descripcion: 'Mouse preciso', precio: 35.5, stock: 50, categoria: 'accesorios', imagen: 'mouse.jpg' },
    { id: 3, nombre: 'Teclado Mecánico', descripcion: 'Switches azules', precio: 80, stock: 0, categoria: 'accesorios', imagen: 'teclado.jpg' },
  ]
};

// Mockear API de productos y validar render + filtros + agregar al carrito
test('productos: render, filtrar, cambiar vista y agregar al carrito', async ({ page }) => {
  await page.route('**/api/productos', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockProductos)
    });
  });

  await page.goto('/productos');

  // Renderiza 3 productos
  const list = page.locator('#product-list .product-card');
  await expect(list).toHaveCount(3);

  // Contador
  await expect(page.locator('#productCount')).toHaveText(/3 productos encontrados/);

  // Filtro por texto ("Mouse") debe reducir a 1
  await page.fill('#searchInput', 'Mouse');
  await expect(list).toHaveCount(1);

  // Cambiar a vista lista
  await page.click('#listView');
  await expect(page.locator('#listView')).toHaveClass(/active/);

  // Volver a vista grid
  await page.click('#gridView');
  await expect(page.locator('#gridView')).toHaveClass(/active/);

  // Limpiar búsqueda
  await page.fill('#searchInput', '');
  await expect(list).toHaveCount(3);

  // Agregar primer producto al carrito (id=1) si hay stock
  await page.click('button:has-text("Agregar")');

  // Verificar que localStorage tenga carrito con 1 item
  const carrito = await page.evaluate(() => JSON.parse(localStorage.getItem('carrito')) || []);
  expect(carrito.length).toBeGreaterThan(0);
  expect(carrito[0].id).toBe(1);
});
