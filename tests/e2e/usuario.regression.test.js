import { test, expect } from '@playwright/test';

// Mock login y pedidos, validar cambio a vista de perfil y tabla de pedidos
test('usuario: login y ver mis pedidos', async ({ page }) => {
  // Mock de login
  await page.route('**/api/usuarios/login', async route => {
    const body = await route.request().postDataJSON();
    const mockResp = {
      success: true,
      usuario: { id: 99, nombre: 'Alexis', apellido: 'G', correo: body.correo },
      token: 'header.payload.signature' // formato JWT simple
    };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockResp) });
  });

  // Mock de mis pedidos
  await page.route('**/api/pedidos/mis-pedidos', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        pedidos: [
          { id: 1, cantidad: 2, estado: 'pendiente', nombre_producto: 'Mouse Gamer', categoria_producto: 'accesorios', creacion: Date.now() },
          { id: 2, cantidad: 1, estado: 'entregado', nombre_producto: 'Laptop Pro', categoria_producto: 'laptops', creacion: Date.now() }
        ]
      })
    });
  });

  await page.goto('/usuario');

  // Ver formulario de login
  await expect(page.locator('#loginForm')).toBeVisible();

  // Completar login y enviar
  await page.fill('#email', 'test@example.com');
  await page.fill('#password', 'secret');
  await page.click('#loginForm button[type="submit"]');

  // Perfil visible y nombre renderizado
  await expect(page.locator('text=Perfil de Alexis')).toBeVisible();

  // Cerrar modal de éxito de SweetAlert para evitar interceptar clics
  await page.locator('.swal2-confirm').click({ trial: false });

  // Cambiar a pestaña Mis Pedidos y verificar tabla
  await page.click('#orders-tab');
  await expect(page.locator('table')).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(2);
});
