# DawaRelay — Multi-Pharmacy Inventory & Relay Delivery Platform

**DawaRelay** solves the exhausting "10-pharmacy hunt" for sick patients and caregivers. Instead of visiting store after store to find scarce medicines, patients search real-time local pharmacy inventory, compare prices and distances, and dispatch a single **Multi-Stop Relay Rider** when a prescription spans multiple stores.

## Key Hackathon Features
1. **Real-Time Multi-Pharmacy Inventory Search**: Filter by medicine name, generic salt, area, distance, price, and cold-chain requirements.
2. **Smart Single-Stop vs. Multi-Stop Relay Engine**: Automatically groups basket items by pharmacy. Single-store orders pay standard delivery; split-pharmacy orders activate a Multi-Stop Relay Rider with transparent per-stop routing fees.
3. **Prescription Split-Router**: Paste a multi-medicine prescription to automatically assign each drug to the nearest in-stock pharmacy.
4. **Live Pharmacy Partner Sync Portal**: Toggle stock availability as a pharmacy owner and watch updates reflect immediately in the patient finder.
5. **Bio-Equivalent Generic Fallback**: Recommends DRAP-approved generic alternatives when brand-name stock is critically low.

## Zero-Config Deployment on Vercel
1. Upload all files in this folder (`index.html`, `styles.css`, `data.js`, `app.js`, `README.md`) to a new GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new), import the GitHub repository, keep all default settings ("Other" / static site, no build command), and click **Deploy**.
