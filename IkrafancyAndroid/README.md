# IkraFancy Android App

A native Android e-commerce app inspired by **Alibaba.com**, built with **Kotlin** and **Android Studio**. It connects to your existing `arshad_ecommerce` MongoDB backend running on port `5001`.

## 📱 Features

- **Home Screen** — Alibaba-style orange header with search bar, horizontal category chips, 2-column product grid
- **Product Detail** — Full-screen image, price, rating, stock status, description, specs + sticky "Add to Cart" / "Buy Now" bottom bar
- **Cart** — Persistent cart (SharedPreferences), item list with remove, total calculation
- **Checkout** — Full shipping address form, order summary, dummy payment simulation
- **Auth** — Login & Register screens connected to your JWT backend
- **Categories** — Filter products by Electronics, Clothing, Jewelry, Sports, Toys, etc.

## 🏗️ Architecture

```
IkrafancyAndroid/
├── app/src/main/
│   ├── AndroidManifest.xml
│   ├── java/com/ikrafancy/app/
│   │   ├── activities/      ← All screens (MainActivity, ProductDetail, Cart, Checkout, Login, Register)
│   │   ├── adapters/        ← RecyclerView adapters (ProductAdapter, CartAdapter)
│   │   ├── models/          ← Data classes (Product, User, CartItem)
│   │   ├── network/         ← Retrofit API service & client
│   │   └── utils/           ← SessionManager (auth token + cart persistence)
│   └── res/
│       ├── layout/          ← All XML layouts
│       ├── drawable/        ← Buttons, backgrounds
│       ├── menu/            ← Bottom navigation
│       └── values/          ← Colors, themes, strings
├── build.gradle.kts         ← App dependencies
└── settings.gradle.kts
```

## 🔌 API Connection

The app connects to your **existing Arshad E-Commerce backend** at:
- **Android Emulator:** `http://10.0.2.2:5001/api/` (maps to host's localhost)  
- **Physical Device:** `http://10.113.25.243:5001/api/` (your PC's Wi-Fi IP)

To switch between emulator and physical device, edit `RetrofitClient.kt`:
```kotlin
private const val BASE_URL = "http://10.0.2.2:5001/api/"      // Emulator
// private const val BASE_URL = "http://10.113.25.243:5001/api/"  // Physical device
```

## 🚀 How to Open & Run

### Prerequisites
- **Android Studio** (Arctic Fox or newer) installed
- Your backend running: `cd backend && npm run dev` (port 5001)
- MongoDB running locally

### Steps
1. Open **Android Studio**
2. Click **File → Open** and select the `IkrafancyAndroid` folder
3. Wait for Gradle sync to complete (it will download all dependencies)
4. Click the green **Run ▶** button (or `Shift + F10`)
5. Select your emulator or connected device
6. The app will build, install, and launch automatically!

### Test Credentials
- **Admin:** `admin@arshad.com` / (your admin password)
- **User:** Register a new account from the app

## 📦 Dependencies
- **Retrofit 2** — REST API networking
- **Glide** — Image loading & caching
- **Material Design 3** — Modern Android UI components
- **Navigation** — Fragment navigation
- **Coroutines** — Async network calls
