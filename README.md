# Dam Haji (Malay Checkers) - Premium Cyberpunk Edition (Antigravity AI)

Satu pelaksanaan moden dan interaktif untuk permainan papan tradisional Malaysia, **Dam Haji**, yang dibina menggunakan HTML5, CSS3, dan JavaScript murni dengan bantuan Google Antigravity. Permainan ini membawakan reka bentuk cyberpunk berunsurkan *glassmorphism* gelap dengan pencahayaan neon, kesan bunyi dinamik, dan sokongan lawan komputer (AI).

---

## 🚀 Ciri-Ciri Utama (Key Features)

- **Saiz Papan Dinamik**: Pilihan saiz **12 x 12** (Dam Haji Klasik dengan 30 buah setiap pemain) atau **8 x 8** (Standard Checkers dengan 12 buah setiap pemain).
- **Kecerdasan Buatan (AI)**: Menentang komputer menggunakan algoritma **Minimax dengan Alpha-Beta Pruning**. Menyokong 3 tahap kesukaran: *Mudah (Easy)*, *Sederhana (Medium)*, dan *Sukar (Hard)*.
- **Sistem Peraturan Khas**:
  - **Denda Saman! (Tradisional)**: Jika pihak lawan lalai dan tidak memakan buah anda ketika ada peluang, anda boleh menekan butang **"SAMAN!"** untuk merampas buah tersebut daripada papan permainan sebagai hukuman di awal giliran anda.
  - **Lompat Paksa (Forced Jump)**: Sistem mengunci semua pergerakan lain dan mewajibkan anda membuat lompatan memakan buah musuh jika peluang wujud.
- **Audio Sintesis Dinamik**: Menggunakan **Web Audio API** untuk menghasilkan kesan bunyi klik, pergerakan, memakan buah, naik pangkat (Haji), dan bunyi siren saman secara langsung tanpa bergantung pada fail audio luaran.
- **Reka Bentuk Premium & Responsif**: Visual cyberpunk yang cantik dan responsif sepenuhnya untuk desktop serta peranti mudah alih.

---

## 🛠️ Teknologi Yang Digunakan (Technologies Used)

- **HTML5**: Struktur permainan semantik.
- **CSS3**: Sistem gaya *custom properties*, susunan grid, reka bentuk responsif, kesan bersinar (glowing shadow), dan animasi pergerakan.
- **JavaScript (ES6+)**: Enjin permainan, logik pergerakan Buah Biasa & Buah Haji (flying bishop style), carian pepohon AI (Minimax), dan sintesis bunyi.

---

## 🎮 Cara Menjalankan Permainan (How to Run)

Anda tidak memerlukan sebarang proses kompilasi (compile) atau pemasangan server yang rumit. Ikuti langkah mudah ini:

### Kaedah A: Jalankan Menggunakan Node.js (http-server)
1. Pastikan anda mempunyai [Node.js](https://nodejs.org/) dipasang.
2. Buka terminal dalam folder projek ini dan jalankan:
   ```bash
   npx http-server -p 8080
   ```
3. Buka pelayar web dan akses: **`http://localhost:8080`**

### Kaedah B: Jalankan Menggunakan Python
1. Buka terminal dalam folder projek ini dan jalankan:
   ```bash
   python -m http.server 8080
   ```
2. Buka pelayar web dan akses: **`http://localhost:8080`**

---

## 📏 Peraturan Dam Haji (Game Rules)

1. **Buah Biasa**: Hanya boleh bergerak satu petak ke hadapan secara penjuru (diagonal) dan memakan buah musuh ke arah hadapan sahaja.
2. **Buah Haji (King)**: Apabila buah biasa sampai ke hujung papan lawan, ia akan dinaikkan pangkat menjadi Buah Haji (ditandai dengan Mahkota 👑). Buah Haji boleh meluncur bebas secara penjuru ke hadapan dan ke belakang serta membuat lompatan memakan buah musuh dari sebarang jarak (asalkan tiada halangan).
3. **Multi-Jump (Lompat Berturut-turut)**: Sekiranya buah anda mendarat dan masih mempunyai peluang untuk memakan buah musuh lain, giliran tidak akan tamat dan anda wajib meneruskan pergerakan makan tersebut.
4. **Saman**: Dalam mod saman, jika giliran sebelum ini lawan membuat langkah biasa dan mengabaikan peluang memakan buah anda, anda boleh menuntut **Saman** pada awal giliran anda untuk memadamkan buah musuh yang bersalah dari papan.

---

## 📄 Lesen (License)

Projek ini dilesenkan di bawah Lesen MIT - lihat fail [LICENSE](LICENSE) untuk butiran lanjut.
