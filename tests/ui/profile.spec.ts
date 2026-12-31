import { test, expect } from '../../fixtures/test';
import { buildCustomerData, createAuthHeaders } from '../../utils/customer';
import { env } from '../../utils/env';
import { signIn } from '../../utils/session';

// Entra pela tela: o signIn regrava o token a cada carga de página e desfaria o Sign out.
test(
  'PRF-01: senha atual errada não troca a senha',
  { tag: '@extended' },
  async ({ page, loginPage, customer }) => {
    const { password: newPassword } = buildCustomerData();

    await loginPage.login(customer);
    await expect(page).toHaveURL(/\/account$/);
    await page.goto('/account/profile');
    // Espera os dados carregarem: preenchido antes disso, o formulário pode ser sobrescrito.
    await expect(page.getByLabel('Email address')).toHaveValue(customer.email);

    await page.getByRole('textbox', { name: 'Current Password' }).fill('Senha-errada-1!');
    await page.getByRole('textbox', { name: 'New Password', exact: true }).fill(newPassword);
    await page.getByRole('textbox', { name: 'Confirm New Password' }).fill(newPassword);
    await page.getByRole('button', { name: 'Change Password' }).click();

    await expect(
      page.getByText('Your current password does not matches with the password.'),
    ).toBeVisible();
    await expect(page.getByText('Your password is successfully updated!')).toBeHidden();

    await page.getByRole('button', { name: 'Cliente Teste' }).click();
    await page.getByText('Sign out').click();
    await expect(page).toHaveURL(/\/auth\/login$/);
    await loginPage.login({ ...customer, password: newPassword });

    await expect(page.getByText('Invalid email or password')).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login$/);

    await loginPage.login(customer);

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  },
);

test(
  'PRF-02: salvar o perfil grava as mudanças sem perder dados do cliente (BUG-30)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, request, customer, customerToken }) => {
    const getProfile = async () => {
      const response = await request.get(`${env.apiUrl}/users/me`, {
        headers: createAuthHeaders(customerToken),
      });
      expect(response.status(), 'leitura do perfil').toBe(200);
      return response.json();
    };
    const phoneInput = page.getByRole('textbox', { name: 'Phone' });
    const cityInput = page.getByRole('textbox', { name: 'City' });

    const before = await getProfile();
    expect(before.address.house_number).toBe('1');

    await signIn(page, customerToken);
    await page.goto('/account/profile');
    // Espera os dados carregarem: preenchido antes disso, o formulário pode ser sobrescrito.
    await expect(page.getByLabel('Email address')).toHaveValue(customer.email);

    // O cliente nasce sem telefone, e a tela exige um para salvar.
    await phoneInput.fill('0612345678');
    await cityInput.fill('Utrecht');
    await page.getByRole('button', { name: 'Update Profile' }).click();
    await expect(page.getByText('Your profile is successfully updated!')).toBeVisible();

    await page.reload();
    await expect(phoneInput).toHaveValue('0612345678');
    await expect(cityInput).toHaveValue('Utrecht');

    // Compara o perfil inteiro: a tela não mostra todos os campos, como o número da casa.
    expect(await getProfile()).toEqual({
      ...before,
      phone: '0612345678',
      address: { ...before.address, city: 'Utrecht' },
    });
  },
);
