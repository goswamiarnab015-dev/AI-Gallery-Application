# AI-Photo-Gallery — Client

React + Vite frontend for AI-Photo-Gallery (MCA project).
Built with **React, plain CSS and JavaScript only** — no Tailwind, no TypeScript, no CSS-in-JS.

- React 18 + React Router 6
- Axios for API calls to the Node.js / Express / MongoDB backend
- Plain `.css` files (one per component) + shared design tokens in `src/assets/styles/variables.css`

---

## 1. Run the project

```bash
# 1. install dependencies
npm install

# 2. create your environment file
cp .env.example .env          # Windows: copy .env.example .env
#    then set VITE_API_URL to your backend, e.g. http://localhost:5000/api

# 3. start the dev server
npm run dev                   # opens on http://localhost:5173

# production build / preview
npm run build
npm run preview
```

> The frontend no longer contains any demo/mock data. Your backend must be running for
> sign-in, photos and search to work. If it is not reachable, the UI shows a clear error message.

---

## 2. Folder structure

```
ai-gallery-client/
├── index.html
├── package.json
├── vite.config.js
├── jsconfig.json
├── .env.example
├── .eslintrc.cjs
├── .prettierrc
├── CHANGES.md                     ← full list of changes
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                   ← imports global CSS
    ├── App.jsx
    ├── routes/
    │   └── AppRoutes.jsx
    ├── assets/
    │   ├── icons/  images/
    │   └── styles/
    │       ├── variables.css      ← colours, fonts, radius, divider (design tokens)
    │       └── global.css         ← reset, body, container, panels, helpers
    ├── components/
    │   ├── common/
    │   │   ├── Alert.jsx/.css     ← success / error / info messages (new)
    │   │   ├── Avatar.jsx/.css    ← profile picture or initials (new)
    │   │   ├── Button.jsx/.css
    │   │   ├── EmptyState.jsx/.css← clean "no data" placeholder (new)
    │   │   ├── Icon.jsx
    │   │   ├── Input.jsx/.css
    │   │   ├── Spinner.jsx/.css
    │   │   ├── Tooltip.jsx/.css
    │   │   └── index.js
    │   └── layout/
    │       ├── Navbar.jsx/.css    ← responsive navigation bar
    │       ├── Footer.jsx/.css
    │       ├── PageHeader.jsx     (new)
    │       └── PageWrapper.jsx/.css
    ├── features/
    │   ├── auth/        AuthForm.jsx/.css, ProtectedRoute.jsx
    │   ├── gallery/     PhotoCard, PhotoGrid, PhotoModal, UploadDropzone (.jsx/.css), usePhotos.js
    │   └── ai-search/   AISearchBar.jsx/.css, useAISearch.js
    ├── hooks/           useAuth.js, useDebounce.js, useClickOutside.js
    ├── pages/
    │   ├── Home/        Home.jsx/.css
    │   ├── Auth/        Auth.jsx/.css
    │   ├── Dashboard/   Dashboard.jsx/.css
    │   ├── Gallery/     Gallery.jsx/.css
    │   └── Profile/     Profile.jsx, EditProfile.jsx, Profile.css   (new)
    ├── services/
    │   ├── api.js
    │   └── endpoints/   auth.service.js, photo.service.js, ai.service.js
    ├── store/           AuthContext.jsx
    └── utils/           constants.js, formatters.js, validators.js, normalize.js (new)
```

---

## 3. Routes

| Path            | Page          | Access        |
|-----------------|---------------|---------------|
| `/`             | Home          | everyone      |
| `/auth`         | Sign in / Register (`/auth?mode=register`) | guests (signed-in users are sent to the dashboard) |
| `/dashboard`    | Dashboard     | signed-in     |
| `/gallery`      | Gallery       | signed-in     |
| `/profile`      | My Profile    | signed-in     |
| `/profile/edit` | Edit Profile  | signed-in     |
| `/albums`       | All albums    | signed-in     |
| `/albums/college` | College photos (college albums) | signed-in |
| `/albums/tours` | Tour photos (tour albums) | signed-in |
| `/albums/:albumId` | One album and its photos | signed-in |

---

## 4. API endpoints used by the frontend

Base URL = `VITE_API_URL`. A JWT is sent as `Authorization: Bearer <token>` on every request.

| Method | Path                    | Purpose                    | Status |
|--------|-------------------------|----------------------------|--------|
| POST   | `/auth/login`           | returns `{ token, user }`  | existing |
| POST   | `/auth/register`        | returns `{ token, user }`  | existing |
| GET    | `/photos`               | list the user's photos     | existing |
| POST   | `/photos/upload`        | multipart field `photos`   | existing |
| DELETE | `/photos/:id`           | delete a photo             | existing |
| PATCH  | `/photos/:id/favorite`  | toggle favourite           | existing |
| POST   | `/ai/search`            | body `{ query }`           | existing |
| GET    | `/auth/me`              | current user's profile     | **used by My Profile — add if missing** |
| PUT    | `/auth/profile`         | update profile             | **required for Edit Profile — new** |

Photo shape: `{ id | _id, url, title, tags[], size, favorite, createdAt }` (MongoDB `_id` is supported).
User shape: `{ id | _id, name, email, avatar?, createdAt? }`.

---

## 5. Backend requirements for the Profile feature

### View Profile
Works with the user saved at sign-in. It also calls **`GET /auth/me`** to load the latest
details. If that endpoint does not exist, the page still shows the sign-in details.

```
GET /api/auth/me            (requires JWT)
200 → { "user": { "_id", "name", "email", "avatar", "createdAt" } }
```

### Edit Profile
Needs a **new** endpoint. Until it exists, clicking *Save changes* shows:
"Profile updates are not available yet — the server does not support this action."

```
PUT /api/auth/profile       (requires JWT)
Content-Type: multipart/form-data
  name    string  (required, 2–60 chars)
  email   string  (required, valid & unique)
  avatar  file    (optional, image ≤ 5 MB)

200 → { "user": { "_id", "name", "email", "avatar", "createdAt" } }
400 → { "message": "Email is already in use" }     ← message is shown to the user
```

Example (Express + Multer + Mongoose):

```js
// routes/auth.routes.js
const multer = require('multer');
const upload = multer({ dest: 'uploads/avatars', limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  res.json({ user });
});

router.put('/profile', auth, upload.single('avatar'), async (req, res) => {
  const { name, email } = req.body;
  if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Name is too short' });
  const taken = await User.findOne({ email, _id: { $ne: req.user.id } });
  if (taken) return res.status(400).json({ message: 'Email is already in use' });

  const update = { name: name.trim(), email: email.trim() };
  if (req.file) update.avatar = `${req.protocol}://${req.get('host')}/uploads/avatars/${req.file.filename}`;

  const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).select('-password');
  res.json({ user });
});
```

Also add to the User model: `avatar: { type: String, default: '' }` and serve the folder with
`app.use('/uploads', express.static('uploads'))`.

If your backend uses a different path, set `VITE_PROFILE_ENDPOINT` in `.env`
(e.g. `VITE_PROFILE_ENDPOINT=/users/profile`).

---

## 6. Theming

All colours, fonts, radius and the yellow divider live in `src/assets/styles/variables.css`.

---

## 7. Bulk upload, albums, college photos and tours

- **Bulk upload** — Dashboard and Gallery: *Upload photos* now has two tabs, **Quick upload** (the original
  dropzone, unchanged) and **Bulk upload** (thumbnail preview, remove, Upload all, progress, validation).
  It uses the same `POST /photos/upload` call, one photo at a time, so one failed file does not stop the rest.
- **Albums** — *Albums* in the navbar. Default albums: General, Personal, Friends, Family, College Photos,
  Travel, Events. Create, rename, delete, open, add existing photos and move photos (also from the photo viewer).
  Deleting an album never deletes photos — they return to **General**.
- **College photos** and **Tour photos** are tabs inside *Albums*. Tours have a name, location and date.

**Where albums are stored:** the backend has no album endpoints, so albums are saved per user in the
browser (`localStorage`, key `aig_albums_<userId>`) by `src/services/endpoints/album.service.js`.
They survive reloads but are not shared between browsers/devices. To store them on the server later, replace
`read` / `write` in that one file — no other file needs to change.
