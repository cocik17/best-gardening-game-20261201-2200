# Kebun Embun

[![Bounty: Best Gardening Game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/cocik17/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/cocik17/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Kebun Embun** adalah game berkebun 2D orisinal yang berjalan penuh di browser
dari file statis — tanpa build step, tanpa aset eksternal, tanpa request jaringan.

## Cara main

- **Beli benih** di panel kiri (klik kartu benih, atau tekan `1`–`4` untuk memilih).
- **Klik bed kosong** untuk menanam, **klik bed yang tumbuh** untuk menyiram,
  **klik bed yang matang** (berbingkai emas) untuk memanen.
- **Akhiri Hari** (tombol besar atau `Spasi`): tanaman yang tanahnya lembap tumbuh
  satu tahap; tanah kering membuat tanaman mandek. Pagi membawa air segar.
- **Jual panen** (`J`) untuk koin, **isi air** (`R`, 5 koin) bila tangki kosong.
- **Kalender musim** di kanan: tiap musim 10 hari dan memberi bonus harga jual 2x
  untuk satu tanaman — tanam yang musimnya sedang berjalan, atau yang cepat panen.

## Tanaman

| Tanaman | Tumbuh | Benih | Jual |
| --- | --- | --- | --- |
| Wortel | 1 hari | 5 | 12 |
| Tomat | 2 hari | 8 | 22 |
| Labu | 3 hari | 12 | 35 |
| Bunga Matahari | 4 hari | 15 | 55 |

Musim: Semi (bonus Wortel), Panas (bonus Tomat), Gugur (bonus Labu),
Dingin (bonus Bunga Matahari).

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Screenshot dibuat dari kode game sendiri lewat `?shot=cover|watering|harvest|season`.

## Referral

Masuk make.fun lewat: https://make.fun/r/ydyxtegc

## Lisensi

MIT — lihat [LICENSE](LICENSE).
