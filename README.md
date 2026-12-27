# FitTrack — Spor Programı Takip Uygulaması

Sade, hızlı ve tek elle kullanıma uygun Türkçe antrenman takip uygulaması.
**React + Recharts + Tailwind + React Router** ile yapıldı. Tüm veriler tarayıcının `localStorage`'ında saklanır (sunucu yok).

## Çalıştırma ve Canlıya Alma

### Yerel Geliştirme
```bash
npm install      # bağımlılıkları yükle (ilk seferde)
npm run dev      # geliştirme sunucusu -> http://localhost:5173
```

### GitHub Pages'te Canlıya Alma (Otomatik)
Proje GitHub Actions ile otomatik deploy edilecek şekilde ayarlanmıştır. Sadece kodu GitHub'a yükleyin:
1. `git init`, `git add .`, `git commit -m "ilk commit"`
2. Kendi GitHub reponuzu oluşturup bağlayın: `git remote add origin <repo-url>`
3. `git push -u origin main`
4. GitHub'da deponuzun **Settings > Pages** sekmesine gidin.
5. "Source" kısmını **GitHub Actions** olarak seçin. Kodlar `main` branchine her pushlandığında uygulama canlıya alınacaktır.

## Özellikler

### Bugün
- Önceki ağırlık ve tekrarlarla otomatik ön doldurma
- Büyük +/- düğmeleri ile tek elle hızlı ayarlama
- Tek dokunuşla set tamamlama ve otomatik dinlenme sayacı
- Gün seçici ve hızlı hareket ekleme/düzenleme/silme (geri al destekli)

### Program
- Gün ve hareket ekleme, düzenleme, silme (geri al destekli) ve sıralama
- Hazır program şablonları ve özel program oluşturma
- Aylık takvim görünümü

### Gelişim
- Hareket bazlı ağırlık grafiği (trend çizgisi ve gelecek hafta tahmini)
- Kişisel rekorlar (PR)
- Hareket karşılaştırma, ortalama ağırlık grafiği, aylık ilerleme ve son 4 hafta tutarlılık
- Grafiği PNG olarak indir

### Ayarlar ve Veri Yönetimi
- JSON yedek al / geri yükle (değiştir veya birleştir)
- CSV dışa aktarma (Excel uyumlu)
- Depolama durumu, demo verisine sıfırla, tüm verileri sil
- Koyu / açık tema

## Veri Yapısı (localStorage)

Anahtar: `fittrack_data_v2` (değiştirilmedi)

```json
{
  "2026-06-23": {
    "program": "Göğüs ve Triceps",
    "completed": true,
    "exercises": [
      {
        "id": 1,
        "name": "Smith Machine Incline Bench Press",
        "sets": "4x6-10",
        "weight": 40,
        "rest": "90-120s",
        "tactic": "Sehpa 30-45°",
        "history": [{ "date": "2026-06-16", "weight": 37.5 }]
      }
    ]
  }
}
```

## Yapı

```
src/
  components/   Navbar, BottomNav, RestTimerBar, UndoToast, Calendar,
                WeekSummary, ProgramModal, ExerciseForm, Modal,
                CircularProgress, Icons
  context/      AppContext (veri, tema, geri alma, dinlenme sayacı, CRUD)
  data/         demoData (program şablonları + demo üretici)
  pages/        Dashboard (Bugün), Program, Charts (Gelişim), Settings (Ayarlar)
  utils/        helpers, storage, charts, export
```
