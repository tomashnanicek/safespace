# SafeSpace – ADHD Companion

Osobní systém pro režim, sebe-péči, reporty a terapii.

## Spuštění

```bash
npm install
npm run dev
```

## Menu

- **Dnes** – aktuální stav + rychlé odkazy
- **Ráno / Večer** – denní reporty
- **Úkoly** – to-do + poznámky
- **Aktivity · Filmy · Krabičky · Wellbeing**
- **Deadlines**
- **Reporty · Pro terapeutku**
- **Pára z hlavy · Kotva**

## Data

Vše běží v `localStorage`. Firebase a AI jsou připravené přes `.env`.

```bash
cp .env.example .env
# doplň klíče
```

### Firebase
1. Vytvoř projekt ve Firebase Console
2. Zapni Auth (Google) + Firestore
3. Vlož config do `.env`
4. `src/lib/firebase.ts` se aktivuje automaticky, když jsou klíče přítomné

### AI (recepty z URL, chytřejší Kotva)
- Potřebuješ API klíč (OpenAI / xAI / jiné kompatibilní)
- Pro produkci doporučený malý backend (proxy) – API klíč nemá být ve frontendu
- Funkce: `src/lib/ai.ts` → `parseRecipeFromUrl`, `aiChat`

## Propojení (Git + Firebase)

Podrobný návod: **[SETUP.md](./SETUP.md)**

## Git

```bash
git init
git add .
git commit -m "SafeSpace – initial"
# vytvoř repo na GitHubu a:
git remote add origin https://github.com/TVOJE/safespace.git
git push -u origin main
```

## Struktura

```
src/
  features/   today, reports, todos, activities, meals, movies,
              deadlines, overthinking, chat, therapy, wellbeing
  lib/        firebase, ai, status, utils
  hooks/      useLocalStorage
  types/
```
