# SpringMart Frontend

React 19 storefront for SpringMart built with React Router and Sass Modules.

## Scripts

- `npm start`: run locally at `http://localhost:3000`
- `npm test -- --watchAll=false`: run unit tests once
- `npm run lint`: run ESLint on `src/`
- `npm run build`: create a production bundle

## Structure

- `src/features/products/`: product pages (`ProductList`, `AddProduct`, `EditProduct`), API client, shared hooks (`useProductForm`, `useCategoryFilter`), and product components (`ProductCard`, `ProductDetailModal`, `ProductForm`, `CategoryFilters`, `CatalogEmptyState`).
- `src/shared/`: shared UI (`ConfirmationModal`, `LoadingMessage`, `SearchBar`, `SearchStatusBar`, `UIStates`) and toast helpers.
- `src/components/`: layout and landing sections (`Navbar`, `Footer`, `home/Hero`, `home/Products`).
- `src/pages/`: top-level pages (`Home`, `NotFound`).
- `src/styles/`: Sass tokens (`variables.scss`, `mixins.scss`), global styles, and CSS modules.
