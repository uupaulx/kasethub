# 🌾 Kaset Hub - แพลตฟอร์มข้อมูลการเกษตรไทย

แพลตฟอร์มรวมข้อมูลการเกษตรครบวงจรสำหรับเกษตรกรไทย

🚀 **Production:** https://kasethub.vercel.app

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🌤️ **สภาพอากาศ** | พยากรณ์อากาศ 7 วัน ครบ 77 จังหวัด (Open-Meteo API) |
| 💰 **ราคาผลผลิต** | ราคาพืชผล 8+ ชนิด อัปเดตรายเดือน |
| 🗺️ **พื้นที่เพาะปลูก** | ข้อมูลพื้นที่ปลูก 13 พืช 77 จังหวัด 6 ภูมิภาค |
| 🧴 **ผลิตภัณฑ์อารักขาพืช** | สินค้า ICP Ladda 233+ รายการ |
| 🤖 **AI ลุงเกษม** | ผู้ช่วยตอบคำถามการเกษตร |

## 🛠️ Tech Stack

- **Framework:** Vite + React 18
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS + shadcn/ui
- **State:** React Query + Zustand
- **Testing:** Playwright (148 tests)
- **Deployment:** Vercel

## 🚀 Getting Started

```bash
# Clone repository
git clone https://github.com/uupaulx/kasethub.git

# Navigate to project
cd kasethub

# Install dependencies
npm install

# Start development server
npm run dev
```

เปิด http://localhost:8080 ในเบราว์เซอร์

## 📁 Project Structure

```
src/
├── components/     # UI Components
├── pages/          # Page components
│   ├── Index.tsx       # หน้าแรก Dashboard
│   ├── Weather.tsx     # สภาพอากาศ
│   ├── Prices.tsx      # ราคาผลผลิต
│   ├── PlantingAreas.tsx  # พื้นที่เพาะปลูก
│   ├── Products.tsx    # ผลิตภัณฑ์อารักขาพืช
│   └── AiChat.tsx      # AI ลุงเกษม
├── hooks/          # Custom hooks
├── services/       # API services
└── types/          # TypeScript types
```

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run with UI
npx playwright test --ui
```

## 📦 Build & Deploy

```bash
# Build for production
npm run build

# Deploy to Vercel
npx vercel --prod
```

## 📝 License

MIT License

---

Built with ❤️ for Thai farmers
