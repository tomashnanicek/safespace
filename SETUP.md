# SafeSpace – propojení s Gitem a Firebase

## 1. Git + GitHub

V PowerShellu ve složce projektu:

```powershell
cd C:\Users\tomas\Desktop\life-os\life-os   # uprav cestu

git init
git add .
git commit -m "SafeSpace – initial"

# Na github.com vytvoř nové repo (např. safespace), bez README
# Pak:
git remote add origin https://github.com/TVUJ-USERNAME/safespace.git
git branch -M main
git push -u origin main
```

Pokud Git není nainstalovaný: https://git-scm.com/download/win

---

## 2. Firebase

### A) Vytvoř projekt
1. Jdi na https://console.firebase.google.com
2. **Add project** → název `safespace` (nebo jak chceš)
3. Google Analytics můžeš vypnout

### B) Authentication
1. V levém menu **Build → Authentication → Get started**
2. Záložka **Sign-in method** → **Google** → Enable → Save
3. Podpora e-mailu (Support email) vyber svůj

### C) Firestore
1. **Build → Firestore Database → Create database**
2. Začni v **test mode** (na 30 dní) – později upravíš rules
3. Region: `europe-west3` (Frankfurt) nebo nejbližší

### D) Web app config
1. Ikona ozubeného kola → **Project settings**
2. Dole **Your apps** → ikona **Web** (`</>`)
3. Nickname: `safespace-web` → Register
4. Zkopíruj hodnoty z `firebaseConfig`

### E) .env v projektu
```powershell
copy .env.example .env
```

Otevři `.env` a doplň:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=safespace-xxxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=safespace-xxxx
VITE_FIREBASE_STORAGE_BUCKET=safespace-xxxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc...
```

### F) Restart dev serveru
```powershell
# Ctrl+C a znovu:
npm run dev
```

V sidebaru dole by se mělo objevit **Přihlásit Google**.

---

## 3. Firestore rules (po test mode)

V Firestore → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 4. Co funguje po propojení

| Věc | Stav |
|-----|------|
| Google přihlášení | ✅ po doplnění .env |
| localStorage data | ✅ funguje vždy |
| Sync dat do Firestore | připravené funkce v `src/lib/firestoreSync.ts` – napojení na jednotlivé stránky je další krok |
| AI recepty | potřebuje `VITE_AI_API_KEY` |

---

## 5. AI (volitelné)

Do `.env`:
```
VITE_AI_API_KEY=sk-...
VITE_AI_BASE_URL=https://api.openai.com/v1
```

Pro produkci raději backend proxy (klíč nepatří do frontendu).
