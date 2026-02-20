# Shop (HTML, CSS, JS)

A simple shop front with login, sign up, products, search, and pagination.

## Features

- Login with email/password validation
- Sign up with form validation
- Products from EscuelaJS API
- Search products by title or description
- Category filtering from hero buttons
- Pagination (10 products per page)
- Route protection: unauthenticated users are redirected to signup

## Project structure

```text
+-- index.html                 # Products page
+-- login.html                 # Login page
+-- signup.html                # Sign up page
+-- product-details.html       # Product details page
+-- css/
|   +-- styles.css             # App styles (imports base/layout/shop/auth)
+-- js/
|   +-- core/
|   |   +-- config.js          # API base URL
|   |   +-- api.js             # HTTP helpers
|   |   +-- auth.js            # Auth/token helpers and guards
|   |   +-- products.js        # Product API + shared image helper
|   +-- pages/
|       +-- main.js            # Products page UI logic
|       +-- login.js           # Login page logic
|       +-- signup.js          # Signup page logic
|       +-- product-details.js # Product details UI logic
```
