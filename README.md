# IPTV Channel Manager

Aplikasi web modern untuk mengelola dan memutar channel IPTV dengan antarmuka yang responsif dan intuitif.

## 🚀 Fitur Utama

### 📁 Upload File M3U/M3U8
- **Drag & Drop**: Seret file langsung ke area upload
- **Browse File**: Klik untuk memilih file dari komputer
- **Format Support**: M3U dan M3U8 playlist files
- **Visual Feedback**: Progress bar dan animasi loading

### 🌐 Input URL Langsung
- **URL Input**: Masukkan URL M3U/M3U8 secara langsung
- **Validasi URL**: Otomatis memvalidasi format URL
- **CORS Support**: Mendukung fetching dari berbagai sumber
- **Error Handling**: Pesan error yang informatif

### 📺 Manajemen Channel
- **Card Display**: Tampilan channel dalam bentuk card yang menarik
- **Channel Info**: Nama channel, grup, dan logo (jika tersedia)
- **Statistics**: Total channel dan channel favorit
- **Responsive Design**: Optimal di desktop dan mobile

### 🔍 Pencarian & Filter
- **Real-time Search**: Pencarian channel secara real-time
- **Group Filter**: Filter berdasarkan grup channel
- **Smart Filtering**: Kombinasi pencarian dan filter grup

### ⚡ Aksi Channel
- **Play**: Putar channel langsung di browser
- **Favorite**: Tandai channel sebagai favorit
- **Delete**: Hapus channel dari daftar
- **Modal Player**: Video player dalam modal popup

## 🛠️ Teknologi

- **HTML5**: Struktur semantik dan modern
- **CSS3**: Styling responsif dengan Flexbox/Grid
- **Vanilla JavaScript**: Tanpa dependency framework
- **ES6+**: Modern JavaScript features
- **Responsive Design**: Mobile-first approach

## 📱 Kompatibilitas

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers

## 🚀 Cara Penggunaan

### 1. Upload File M3U
1. Buka aplikasi di browser
2. Seret file M3U/M3U8 ke area upload atau klik "Browse Files"
3. Tunggu proses parsing selesai
4. Channel akan ditampilkan dalam bentuk card

### 2. Input URL M3U
1. Masukkan URL M3U/M3U8 di field input
2. Klik tombol "Load URL" atau tekan Enter
3. Tunggu proses loading selesai
4. Channel akan ditampilkan otomatis

### 3. Mengelola Channel
- **Cari Channel**: Gunakan search box untuk mencari channel
- **Filter Grup**: Pilih grup dari dropdown filter
- **Play Channel**: Klik tombol play untuk memutar
- **Tambah Favorit**: Klik ikon heart untuk menandai favorit
- **Hapus Channel**: Klik tombol delete untuk menghapus

## 📋 Format File yang Didukung

### M3U Format
```
#EXTM3U
#EXTINF:-1 tvg-id="channel1" tvg-name="Channel Name" tvg-logo="logo.png" group-title="Entertainment",Channel Name
http://example.com/stream.m3u8
```

### M3U8 Format
```
#EXTM3U
#EXT-X-VERSION:3
#EXTINF:-1 tvg-id="channel1" group-title="News",News Channel
http://example.com/news.m3u8
```

## 🔧 Instalasi & Deployment

### Local Development
```bash
# Clone repository
git clone https://github.com/username/iptv-channel-manager.git

# Masuk ke direktori
cd iptv-channel-manager

# Jalankan local server
python -m http.server 8000
# atau
npx serve .

# Buka browser
http://localhost:8000
```

### GitHub Pages
1. Fork repository ini
2. Aktifkan GitHub Pages di Settings
3. Pilih source: Deploy from a branch
4. Pilih branch: main/master
5. Aplikasi akan tersedia di: `https://username.github.io/iptv-channel-manager`

### Netlify/Vercel
1. Connect repository ke Netlify/Vercel
2. Set build command: (kosong)
3. Set publish directory: `/`
4. Deploy otomatis setiap push

## 🎨 Kustomisasi

### Mengubah Tema
Edit file `styles.css` untuk mengubah warna dan styling:
```css
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    --accent-color: #f093fb;
    /* ... */
}
```

### Menambah Fitur
Edit file `script.js` untuk menambah fungsionalitas baru:
```javascript
class IPTVManager {
    // Tambahkan method baru di sini
}
```

## 🐛 Troubleshooting

### CORS Error
- Gunakan CORS proxy atau server yang mendukung CORS
- Untuk development, gunakan browser dengan disabled security

### File Tidak Terbaca
- Pastikan file dalam format M3U/M3U8 yang valid
- Periksa encoding file (UTF-8 recommended)

### Video Tidak Bisa Diputar
- Pastikan URL stream masih aktif
- Periksa format video yang didukung browser
- Coba gunakan browser yang berbeda

## 📄 Lisensi

MIT License - Lihat file [LICENSE](LICENSE) untuk detail lengkap.

## 🤝 Kontribusi

1. Fork repository
2. Buat feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📞 Support

Jika ada pertanyaan atau masalah:
- Buat issue di GitHub
- Email: your-email@example.com

---

**Dibuat dengan ❤️ untuk komunitas IPTV Indonesia**