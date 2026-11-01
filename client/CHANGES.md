# Changes — v1.2 (Bulk upload, Albums, College & Tour photos)

Only these three features were added; the existing design, pages and behaviour were kept. See README §7.

**New:** `features/gallery/BulkUpload`, `UploadPanel`; `features/albums/*` (`useAlbums`, `AlbumCard`, `AlbumMeta`,
`AlbumTabs`, `AlbumFormModal`, `AddPhotosModal`, `DeleteAlbumDialog`, `PhotoAlbumControl`);
`pages/Albums/Albums`, `AlbumDetail`; `services/endpoints/album.service.js`; `components/common/Modal`, `ConfirmDialog`.

**Modified (small, additive):** `Navbar` (+ Albums link/CSS), `AppRoutes` (+4 routes), `Dashboard` + CSS (upload tabs, Albums panel),
`Gallery` (upload tabs, album selector in viewer), `PhotoModal` (optional `extra` slot), `Input` + CSS (`as="textarea|select"`),
`Icon` (+4 icons), `constants`, `validators`, `formatters`, `README`.

---

# Changes — AI-Photo-Gallery frontend

## Requested changes

| # | Request | What was done |
|---|---------|---------------|
| 1 | Footer text | Footer now reads **"© 2026 AI-Photo-Gallery. All Rights Reserved."** — simple, centred. Removed the "Build v1.0.0 · Unit AG-01" label. Footer now appears on every page. |
| 2 | Remove "SYS" | Status badge in the navbar now says **ONLINE** (Home, Dashboard and all other pages share the same navbar). Blinking animation replaced with a calm static dot. |
| 3 | Remove demo data | Deleted the 24 mock photos, fake "accept any login", random AI scores, the `VITE_USE_MOCK` switch, fake "Storage · 3.8 / 10 GB" meter, hard-coded search suggestions, and every picsum.photos sample image (Home and Sign-in page). All data now comes from the backend. Clean empty states are shown when there is nothing to display; backend errors are shown with a Retry button. |
| 4 | View / Edit Profile | New **My Profile** page (`/profile`): picture or initials, name, email, member-since date (if the backend sends it), photo and favourite counts from real data. New **Edit Profile** page (`/profile/edit`): name, email and profile-picture fields, **Save changes** + **Cancel**, validation, success and error messages. Calls `PUT /auth/profile` — see README §5 for the backend endpoint that must be added. |
| 5 | Navigation bar | New responsive navbar: Home, Dashboard, Gallery, My Profile, Logout. Guests see Home + Sign in / Get started. Current page is highlighted. On tablets the user name collapses; on phones a menu button opens a full-width menu (closes on link click, outside click or Esc). |
| 6 | Background grid | Removed the grid pattern from the page background — plain dark background now. |
| 7 | Yellow/black dividers | The striped yellow/black "hazard" pattern (under the navbar, the Home page band, upload progress bar, storage meter) is now **solid yellow** everywhere, controlled by one `--divider` token. |
| 8 | "//Modules" text | Removed "// Modules", the "Module 01 · Control / 02 · Archive / 03 · AI Search" labels, the "01 // 02 //" feature prefixes, "FEED · LIVE INDEX", "Auth · 0x01", "Asset #0001", "Operator access" and similar developer-style labels. |

## Technical changes

- **styled-components removed → plain CSS.** Each component now has its own `.css` file; shared tokens in `src/assets/styles/variables.css`, base styles in `global.css`. Same colours, fonts and look as before. `styled-components` dependency removed from `package.json`.
- **Layout:** one shared shell (`PageWrapper`: Navbar + page + Footer) for every route. The left sidebar was removed because the new top navbar replaces it (its links — Dashboard, Gallery, AI Search — are covered by the navbar and the Gallery search bar; `/gallery?view=search` still focuses the search box).
- **API layer:** errors now carry the HTTP status and a readable message ("Unable to reach the server…"). MongoDB `_id` values are supported (`utils/normalize.js`).
- **Auth:** login/register/logout unchanged in behaviour; signed-in users visiting `/auth` go to the dashboard; `AuthContext` gained `refreshUser()` and `updateProfile()`.
- **Gallery:** delete asks for confirmation; favourite/delete errors are shown in the photo viewer; AI-search errors are shown instead of failing silently; tag chips under the search bar come from the user's own photo tags.
- **Upload:** shows success and error messages; keyboard accessible.
- `vite.config.js` uses `import.meta.url` instead of `__dirname` (fixes an ESLint error); `.eslintrc.cjs` ignores `dist`.

## Files

**New**
- `src/assets/styles/variables.css`, `src/assets/styles/global.css`
- `src/components/common/Alert.jsx/.css`, `Avatar.jsx/.css`, `EmptyState.jsx/.css`
- `src/components/common/Button.css`, `Input.css`, `Spinner.css`, `Tooltip.css`
- `src/components/layout/Navbar.css`, `Footer.css`, `PageWrapper.css`, `PageHeader.jsx`
- `src/features/auth/AuthForm.css`
- `src/features/gallery/PhotoCard.css`, `PhotoGrid.css`, `PhotoModal.css`, `UploadDropzone.css`
- `src/features/ai-search/AISearchBar.css`
- `src/pages/Home/Home.css`, `Auth/Auth.css`, `Dashboard/Dashboard.css`, `Gallery/Gallery.css`
- `src/pages/Profile/Profile.jsx`, `EditProfile.jsx`, `Profile.css`
- `src/utils/normalize.js`
- `CHANGES.md`

**Modified**
- `index.html`, `package.json`, `vite.config.js`, `.env.example`, `.eslintrc.cjs`, `README.md`
- `src/main.jsx`, `src/App.jsx`, `src/routes/AppRoutes.jsx`
- `src/components/common/Button.jsx`, `Icon.jsx`, `Input.jsx`, `Spinner.jsx`, `Tooltip.jsx`, `index.js`
- `src/components/layout/Navbar.jsx`, `Footer.jsx`, `PageWrapper.jsx`
- `src/features/auth/AuthForm.jsx`
- `src/features/gallery/PhotoCard.jsx`, `PhotoGrid.jsx`, `PhotoModal.jsx`, `UploadDropzone.jsx`, `usePhotos.js`
- `src/features/ai-search/AISearchBar.jsx`, `useAISearch.js`
- `src/pages/Home/Home.jsx`, `Auth/Auth.jsx`, `Dashboard/Dashboard.jsx`, `Gallery/Gallery.jsx`
- `src/services/api.js`, `endpoints/auth.service.js`, `photo.service.js`, `ai.service.js`
- `src/store/AuthContext.jsx`
- `src/utils/constants.js`, `formatters.js`, `validators.js`

**Removed**
- `src/assets/styles/theme.js`, `GlobalStyles.js`, `mixins.js` (replaced by the CSS files)
- `src/components/layout/Sidebar.jsx` (replaced by the navbar)

**Unchanged**
- `src/features/auth/ProtectedRoute.jsx`, `src/hooks/*`, `public/favicon.svg`, `jsconfig.json`, `.prettierrc`
