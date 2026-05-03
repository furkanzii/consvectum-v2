# Consvectum

Türkiye'nin endüstriyel hammadde tedarik platformu.

## Teknoloji Stack

- **React 18** + **TypeScript**
- **Vite 5** (build tool)
- **Tailwind CSS v4**
- **Firebase** (Auth + Firestore)
- **React Router v6**
- **i18next** (TR/EN çoklu dil)
- **Motion** (animasyonlar)

---

## Netlify Deploy Adımları

### 1. GitHub'a Yükle

```bash
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/KULLANICI/consvectum.git
git push -u origin main
```

### 2. Netlify'da Yeni Site

1. [netlify.com](https://netlify.com) → **Add new site** → **Import from GitHub**
2. Repo'yu seç
3. Build ayarları otomatik gelir (`netlify.toml` dosyasından):
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`

### 3. Environment Variables (Zorunlu!)

Netlify Dashboard → **Site Settings** → **Environment Variables** bölümüne şu değişkenleri ekle:

| Değişken | Değer |
|----------|-------|
| `VITE_FIREBASE_API_KEY` | Firebase API Key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | `your-project.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID |
| `VITE_FIREBASE_APP_ID` | App ID |
| `VITE_FIREBASE_DATABASE_ID` | Firestore Database ID (varsayılan: `(default)`) |

> **Not:** Değerleri `firebase-applet-config.json` dosyasından kopyalabilirsin.
> Güvenlik için bu dosyayı `.gitignore`'a ekle ve GitHub'a yükleme.

### 4. Firebase Console Ayarları

Firebase Console → **Authentication** → **Settings** → **Authorized domains** bölümüne Netlify domain adını ekle:
```
your-site-name.netlify.app
```

### 5. Deploy

Environment variables eklendikten sonra **Trigger deploy** → **Deploy site** butonuna tıkla.

---

## Yerel Geliştirme

```bash
# Bağımlılıkları yükle
npm install

# .env dosyasını oluştur
cp .env.example .env.local
# .env.local dosyasına Firebase değerlerini gir

# Geliştirme sunucusunu başlat
npm run dev
```

## Proje Yapısı

```
consvectum/
├── src/
│   ├── components/     # Layout, Navbar, Footer, PriceWidget, LanguageSwitcher
│   ├── pages/          # Home, About, Catalog, Investors, Contact, RFQ, Shipment, Buyer, Supplier, Auth
│   ├── services/       # firebaseService.ts
│   ├── i18n/           # TR/EN çeviri dosyaları
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   └── _redirects      # SPA routing için
├── netlify.toml        # Netlify build konfigürasyonu
├── vite.config.ts
├── tsconfig.json
└── package.json
```
