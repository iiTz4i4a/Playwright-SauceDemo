import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";

test.describe("Authentication", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test("Page has a correct Title", async ({ page }) => {
    // Expect a title "to contain" a substring.
    await expect(page).toHaveTitle(/Swag Labs/);
  });

  test("Login with valid credentials", async ({ page }) => {
    await loginPage.login("standard_user", "secret_sauce");
    await expect(loginPage.page).toHaveURL(/inventory/);
  });

  test("Login with unvalid password", async ({ page }) => {
    await loginPage.login("standard_user", "wrongpassword");
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(
      /Epic sadface: Username and password do not match any user in this service/,
    );
  });

  test("Login with an unregistered user", async ({ page }) => {
    await loginPage.login("random_user", "random_user");
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(
      /Epic sadface: Username and password do not match any user in this service/,
    );
  });

  test("Login with empty username", async ({ page }) => {
    await loginPage.login("", "random_user");
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(/Epic sadface: Username is required/);
  });

  test("Login with empty password", async ({ page }) => {
    await loginPage.login("test", "");
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(/Epic sadface: Password is required/);
  });

  test("Login with empty form", async ({ page }) => {
    await loginPage.login("", "");
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(/Epic sadface: Username is required/);
  });

  test("Login with locked user", async ({ page }) => {
    await loginPage.login("locked_out_user", "secret_sauce");
    const error = await loginPage.getErrorMessage();
    expect(error).toMatch(
      /Epic sadface: Sorry, this user has been locked out./,
    );
  });

  test("Closing error Message", async ({ page }) => {
    await loginPage.login("", "");
    await expect(loginPage.errorMessage).toBeVisible();
    await loginPage.closeErrorMessage();
    await expect(loginPage.errorMessage).not.toBeVisible();
  });
});
