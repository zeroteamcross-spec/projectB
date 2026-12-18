/**
 * Latar hero yang bergerak, mengikuti contoh mymasjeed.id: ubin bintang
 * delapan sudut -- motif yang sama dengan pola latar "Kenapa" dan
 * "Menu & Fitur" -- tersusun di bidang miring yang bergelombang pelan.
 *
 * - Cahaya emas melayang sendiri, atau mengikuti kursor selama kursor ada
 *   di hero. Ubin di dekatnya terangkat dan berubah keemasan.
 * - Klik atau ketuk di latar memunculkan riak; tiap beberapa detik muncul
 *   riak sendiri.
 * - Semua ubin digambar dalam satu panggilan (instancing). Tiap frame CPU
 *   hanya menghitung satu angka tinggi per ubin; putaran, cahaya, dan
 *   warnanya dikerjakan GPU. Ubin yang jauh memudar ke transparan, jadi
 *   gradasi CSS hero tetap terlihat di belakangnya.
 *
 * Tanpa WebGL2 kanvasnya tidak dipasang dan hero tetap memakai gradasi
 * CSS-nya. Dengan "kurangi gerakan" ubinnya digambar sekali, diam. Selama
 * hero di luar layar gambarnya berhenti.
 */

const BARIS = 24;
const JARAK = 2.05;
const RIAK_MAKS = 5;
const SUDUT_PANDANG = (34 * Math.PI) / 180;
const JARAK_KAMERA = 28;
/** Kemiringan bidang ubin pada sumbu X, dalam radian. */
const MIRING = -1;
const TINGGI_LAMPU = 3;
/** Ubin sejauh ini dari kamera sudah hampir transparan; grid cukup selebar ini. */
const JARAK_PUDAR = 46;

const WARNA = {
  dasar: hex("#c5dfe6"),
  emas: hex("#d2ae6c"),
  langit: hex("#ffffff"),
  tanah: hex("#7b9ea8"),
  cahaya: hex("#fff6e6"),
};

// Tinggi tiap ubin (gelombang + riak + cahaya) dihitung sekali per ubin di
// CPU (hitungTinggi) dan dikirim sebagai atribut aTinggi. Kalau dihitung di
// sini, hitungan yang sama diulang untuk 240 titik sudut tiap ubin.
const SHADER_VERTEX = `#version 300 es
in vec3 aPosisi;
in vec3 aNormal;
in vec2 aGrid;
in float aTinggi;
uniform mat4 uProyeksi;
uniform vec3 uPosisiGrup;
uniform float uSkala;
out vec3 vNormal;
out vec3 vDunia;
out float vTinggi;
out float vJarak;

mat3 putarX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 putarY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 putarZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }

void main() {
  float h = aTinggi;
  mat3 putar = putarX(h * 0.25) * putarY(h * 0.18) * putarZ(h * 0.39);
  mat3 grup = putarX(${MIRING.toFixed(1)});
  vec3 dunia = grup * (uSkala * (vec3(aGrid, h) + putar * aPosisi)) + uPosisiGrup;
  vec3 pandang = dunia - vec3(0.0, 0.0, ${JARAK_KAMERA.toFixed(1)});
  vNormal = grup * (putar * aNormal);
  vDunia = dunia;
  vTinggi = h;
  vJarak = length(pandang);
  gl_Position = uProyeksi * vec4(pandang, 1.0);
}`;

const SHADER_FRAGMEN = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vDunia;
in float vTinggi;
in float vJarak;
uniform vec3 uWarnaDasar;
uniform vec3 uWarnaEmas;
uniform vec3 uLangit;
uniform vec3 uTanah;
uniform vec3 uCahaya;
uniform vec3 uLampuDunia;
uniform float uSkala;
out vec4 warna;

// Cahaya utama dari kiri atas depan: normalize(-6, 10, 12).
const vec3 ARAH = vec3(-0.3586, 0.5976, 0.7171);

void main() {
  vec3 n = normalize(vNormal);
  // Peralihan biru ke emas dibuat pendek: campuran setengah-setengahnya
  // abu-abu kusam.
  float emas = smoothstep(0.22, 0.62, vTinggi);
  vec3 dasar = mix(uWarnaDasar, uWarnaEmas, emas);
  // Ubin emas diterangi lampu emasnya sendiri, jadi sisi bawahnya hangat,
  // bukan teal kehijauan.
  vec3 hemi = mix(mix(uTanah, uWarnaEmas * 0.8, emas), uLangit, n.y * 0.5 + 0.5);
  float dif = max(dot(n, ARAH), 0.0);
  vec3 v = normalize(vec3(0.0, 0.0, ${JARAK_KAMERA.toFixed(1)}) - vDunia);
  float kilap = pow(max(dot(n, normalize(ARAH + v)), 0.0), 48.0) * 0.28;
  vec3 keLampu = uLampuDunia - vDunia;
  float jarakLampu = length(keLampu);
  float redup = pow(clamp(1.0 - jarakLampu / (16.0 * uSkala), 0.0, 1.0), 2.0);
  float difLampu = max(dot(n, keLampu / jarakLampu), 0.0) * redup;
  vec3 c = dasar * (hemi * 0.6 + uCahaya * dif * 0.45) + uWarnaEmas * difLampu * 0.9 + kilap;
  float a = 1.0 - clamp((vJarak - 22.0) / 30.0, 0.0, 1.0);
  warna = vec4(min(c, vec3(1.0)) * a, a);
}`;

export function pasangLatarHero(akar) {
  const hero = akar.querySelector(".ck-hero");

  if (!hero) {
    return () => {};
  }

  const kanvas = document.createElement("canvas");
  kanvas.className = "ck-hero__kanvas";
  kanvas.setAttribute("aria-hidden", "true");

  let gl = null;
  try {
    gl = kanvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  } catch {
    gl = null;
  }
  const adegan = gl ? siapkanAdegan(gl) : null;

  if (!adegan) {
    buangKonteks(gl);
    return () => {};
  }

  hero.prepend(kanvas);

  const tanpaGerak = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const pembersih = [];
  const dengar = (sasaran, jenis, fungsi, opsi) => {
    sasaran.addEventListener(jenis, fungsi, opsi);
    pembersih.push(() => sasaran.removeEventListener(jenis, fungsi, opsi));
  };

  const keadaan = { waktu: 0, lampu: { x: 6, y: 0 }, riak: [], posisiGrup: [0, 0, 0], aspek: 1, skala: 1 };
  let ukuran = { lebar: 1, tinggi: 1 };
  let kursor = null;
  let riakBerikut = 1.2;
  let terakhir = 0;
  let bingkai = 0;
  let berjalan = false;
  let terlihat = true;
  let selesai = false;
  let lambat = false;
  let sampel = [];
  let pertama = 0;

  const lebar = () => ukuran.lebar > 1024;

  /** Titik di layar (koordinat -1..1) ke posisi di bidang ubin. */
  const keBidang = (x, y) => {
    const t = Math.tan(SUDUT_PANDANG / 2);
    const arah = [x * t * keadaan.aspek, y * t, -1];
    const c = Math.cos(MIRING);
    const s = Math.sin(MIRING);
    const p = keadaan.posisiGrup;
    const pembagi = arah[1] * -s + arah[2] * c;
    if (Math.abs(pembagi) < 1e-6) {
      return null;
    }
    const k = ((p[1]) * -s + (p[2] - JARAK_KAMERA) * c) / pembagi;
    if (k <= 0) {
      return null;
    }
    const kena = [arah[0] * k - p[0], arah[1] * k - p[1], JARAK_KAMERA + arah[2] * k - p[2]];
    return { x: kena[0] / keadaan.skala, y: (c * kena[1] + s * kena[2]) / keadaan.skala };
  };

  const dariKursor = (e) => {
    const kotak = kanvas.getBoundingClientRect();
    return keBidang(((e.clientX - kotak.left) / kotak.width) * 2 - 1, 1 - ((e.clientY - kotak.top) / kotak.height) * 2);
  };

  // Di layar lebar teks ada di kiri, jadi cahaya dan riak acak lebih sering
  // di kanan. Di layar sempit teks di atas, jadi keduanya di tengah-bawah.
  const jalanSendiri = (t) => (lebar()
    ? keBidang(0.42 + Math.sin(t * 0.27) * 0.42, -0.05 + Math.cos(t * 0.21) * 0.45)
    : keBidang(Math.sin(t * 0.27) * 0.7, -0.2 + Math.cos(t * 0.21) * 0.45));

  const tambahRiak = (titik) => {
    if (!titik) {
      return;
    }
    keadaan.riak.push({ x: titik.x, y: titik.y, t0: keadaan.waktu });
    if (keadaan.riak.length > RIAK_MAKS) {
      keadaan.riak.shift();
    }
  };

  const riakAcak = () => tambahRiak(lebar()
    ? keBidang(0.1 + Math.random() * 0.8, -0.6 + Math.random())
    : keBidang(-0.8 + Math.random() * 1.6, -0.6 + Math.random() * 0.9));

  const gambar = () => adegan.gambar(keadaan);

  const ubahUkuran = () => {
    // Latar yang lembut tidak butuh ketajaman penuh layar retina.
    const rasio = Math.min(window.devicePixelRatio || 1, 1.5);
    ukuran = { lebar: Math.max(1, hero.clientWidth), tinggi: Math.max(1, hero.clientHeight) };
    keadaan.aspek = ukuran.lebar / ukuran.tinggi;
    keadaan.posisiGrup = lebar() ? [8, 1, 0] : [0, 3, 0];
    // Layar sempit hanya memuat beberapa ubin selebar layar; ubinnya
    // dikecilkan supaya polanya tetap terbaca sebagai pola, bukan bongkahan.
    keadaan.skala = Math.min(1, Math.max(0.55, keadaan.aspek / 1.6));
    kanvas.width = Math.round(ukuran.lebar * rasio);
    kanvas.height = Math.round(ukuran.tinggi * rasio);
    // Kolom secukupnya untuk menutup lebar layar sampai ubin memudar.
    const setengah = JARAK_PUDAR * Math.tan(SUDUT_PANDANG / 2) * keadaan.aspek + Math.abs(keadaan.posisiGrup[0]) + 2;
    adegan.aturGrid(Math.min(64, 2 * Math.ceil(setengah / (JARAK * keadaan.skala))));
    adegan.ukuran(kanvas.width, kanvas.height);
    if (!berjalan) {
      gambar();
    }
  };

  const langkah = (sekarang) => {
    bingkai = 0;
    if (!berjalan) {
      return;
    }
    const mentah = terakhir ? sekarang - terakhir : 0;
    const selisih = Math.min(mentah / 1000, 0.05);
    terakhir = sekarang;
    keadaan.waktu += selisih;
    // Perangkat yang tidak sanggup (misalnya tanpa GPU) berhenti di gambar
    // diam setelah 24 frame terukur: latar yang patah-patah lebih buruk
    // daripada latar diam. 0,8 detik pertama tidak dihitung karena halaman
    // masih sibuk dimuat; jeda panjang (tab disembunyikan) diabaikan.
    // Hanya diukur selama halaman terlihat dan fokus: peramban memperlambat
    // frame tab atau jendela yang tidak aktif walau masih "visible", dan itu
    // bukan tanda perangkatnya lambat.
    pertama ||= sekarang;
    const diukur = document.visibilityState === "visible" && document.hasFocus();
    if (sampel && diukur && sekarang - pertama > 800 && mentah > 0 && mentah < 250) {
      sampel.push(mentah);
      if (sampel.length === 24) {
        const tengah = sampel.sort((a, b) => a - b)[12];
        sampel = null;
        if (tengah > 50) {
          lambat = true;
          kanvas.dataset.diam = "lambat";
          berhenti();
          return;
        }
      }
    }
    keadaan.riak = keadaan.riak.filter((r) => keadaan.waktu - r.t0 < 12);
    if (keadaan.waktu > riakBerikut) {
      riakAcak();
      riakBerikut = keadaan.waktu + 5.5;
    }
    const sasaran = kursor ?? jalanSendiri(keadaan.waktu);
    if (sasaran) {
      const ikut = 1 - Math.exp(-selisih * 5);
      keadaan.lampu.x += (sasaran.x - keadaan.lampu.x) * ikut;
      keadaan.lampu.y += (sasaran.y - keadaan.lampu.y) * ikut;
    }
    gambar();
    bingkai = requestAnimationFrame(langkah);
  };

  const mulai = () => {
    if (berjalan || tanpaGerak || lambat || !terlihat || selesai) {
      return;
    }
    berjalan = true;
    terakhir = 0;
    bingkai = requestAnimationFrame(langkah);
  };

  const berhenti = () => {
    berjalan = false;
    cancelAnimationFrame(bingkai);
    bingkai = 0;
  };

  const mulaiPertama = () => {
    jadwal = null;
    if (selesai) {
      return;
    }
    ubahUkuran();
    const awal = jalanSendiri(0);
    if (awal) {
      keadaan.lampu = { ...awal };
    }
    gambar();
    kanvas.classList.add("ck-hero__kanvas--siap");

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => ubahUkuran());
      ro.observe(hero);
      pembersih.push(() => ro.disconnect());
    }
    if (tanpaGerak) {
      return;
    }
    if (typeof IntersectionObserver === "function") {
      const io = new IntersectionObserver(([e]) => {
        terlihat = e.isIntersecting;
        if (terlihat) {
          mulai();
        } else {
          berhenti();
        }
      });
      io.observe(hero);
      pembersih.push(() => io.disconnect());
    }
    // Sentuhan yang menggulir halaman tidak menyeret cahayanya; ketukan
    // tetap memunculkan riak.
    dengar(hero, "pointermove", (e) => {
      if (e.pointerType !== "touch") {
        kursor = dariKursor(e);
      }
    });
    dengar(hero, "pointerleave", () => {
      kursor = null;
    });
    dengar(hero, "pointerdown", (e) => {
      if (!e.target.closest?.("a, button")) {
        tambahRiak(dariKursor(e));
      }
    });
    mulai();
  };

  // Konteks yang hilang (GPU direset, terlalu banyak tab) tidak dipulihkan:
  // hero kembali ke gradasi CSS-nya.
  dengar(kanvas, "webglcontextlost", () => {
    selesai = true;
    berhenti();
    kanvas.remove();
  });

  // Ditunda sampai peramban senggang supaya tidak berebut dengan gambar
  // hero dan font di detik-detik pertama.
  let jadwal = typeof window.requestIdleCallback === "function"
    ? { idle: window.requestIdleCallback(mulaiPertama, { timeout: 1200 }) }
    : { waktu: setTimeout(mulaiPertama, 300) };

  return () => {
    selesai = true;
    berhenti();
    if (jadwal?.idle) {
      window.cancelIdleCallback(jadwal.idle);
    } else if (jadwal) {
      clearTimeout(jadwal.waktu);
    }
    pembersih.splice(0).forEach((bersihkan) => bersihkan());
    adegan.buang();
    buangKonteks(gl);
    kanvas.remove();
  };
}

/**
 * Program, bentuk ubin, dan grid. Mengembalikan null kalau shader gagal
 * dikompilasi; pemanggilnya lalu tidak memasang kanvas.
 */
function siapkanAdegan(gl) {
  const program = buatProgram(gl, SHADER_VERTEX, SHADER_FRAGMEN);

  if (!program) {
    return null;
  }

  const u = Object.fromEntries(
    ["uProyeksi", "uPosisiGrup", "uSkala", "uWarnaDasar", "uWarnaEmas", "uLangit", "uTanah", "uCahaya", "uLampuDunia"]
      .map((nama) => [nama, gl.getUniformLocation(program, nama)]),
  );
  const atribut = (nama) => gl.getAttribLocation(program, nama);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const bentuk = bangunBintang();
  const bufBentuk = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufBentuk);
  gl.bufferData(gl.ARRAY_BUFFER, bentuk, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(atribut("aPosisi"));
  gl.vertexAttribPointer(atribut("aPosisi"), 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(atribut("aNormal"));
  gl.vertexAttribPointer(atribut("aNormal"), 3, gl.FLOAT, false, 24, 12);

  const bufGrid = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufGrid);
  gl.enableVertexAttribArray(atribut("aGrid"));
  gl.vertexAttribPointer(atribut("aGrid"), 2, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(atribut("aGrid"), 1);

  const bufTinggi = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufTinggi);
  gl.enableVertexAttribArray(atribut("aTinggi"));
  gl.vertexAttribPointer(atribut("aTinggi"), 1, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(atribut("aTinggi"), 1);
  gl.bindVertexArray(null);

  gl.useProgram(program);
  gl.uniform3fv(u.uWarnaDasar, WARNA.dasar);
  gl.uniform3fv(u.uWarnaEmas, WARNA.emas);
  gl.uniform3fv(u.uLangit, WARNA.langit);
  gl.uniform3fv(u.uTanah, WARNA.tanah);
  gl.uniform3fv(u.uCahaya, WARNA.cahaya);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const jumlahTitik = bentuk.length / 6;
  const c = Math.cos(MIRING);
  const s = Math.sin(MIRING);
  let kolom = 0;
  let jumlahUbin = 0;
  let grid = new Float32Array(0);
  let tinggi = new Float32Array(0);

  return {
    aturGrid(jumlahKolom) {
      if (jumlahKolom === kolom) {
        return;
      }
      kolom = jumlahKolom;
      jumlahUbin = kolom * BARIS;
      grid = new Float32Array(jumlahUbin * 2);
      tinggi = new Float32Array(jumlahUbin);
      for (let b = 0, i = 0; b < BARIS; b++) {
        for (let k = 0; k < kolom; k++, i++) {
          grid[i * 2] = (k - kolom / 2) * JARAK;
          grid[i * 2 + 1] = (b - BARIS / 2) * JARAK;
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, bufGrid);
      gl.bufferData(gl.ARRAY_BUFFER, grid, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufTinggi);
      gl.bufferData(gl.ARRAY_BUFFER, tinggi.byteLength, gl.DYNAMIC_DRAW);
    },
    ukuran(lebarPiksel, tinggiPiksel) {
      gl.viewport(0, 0, lebarPiksel, tinggiPiksel);
    },
    gambar({ waktu, lampu, riak, posisiGrup, aspek, skala }) {
      const [px, py, pz] = posisiGrup;
      hitungTinggi(grid, tinggi, waktu, lampu, riak);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufTinggi);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, tinggi);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(u.uProyeksi, false, perspektif(SUDUT_PANDANG, aspek, 0.1, 120));
      gl.uniform3f(u.uPosisiGrup, px, py, pz);
      gl.uniform1f(u.uSkala, skala);
      const lx = lampu.x * skala;
      const ly = lampu.y * skala;
      const lz = TINGGI_LAMPU * skala;
      gl.uniform3f(u.uLampuDunia, lx + px, c * ly - s * lz + py, s * ly + c * lz + pz);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, jumlahTitik, jumlahUbin);
      gl.bindVertexArray(null);
    },
    buang() {
      gl.deleteBuffer(bufBentuk);
      gl.deleteBuffer(bufGrid);
      gl.deleteBuffer(bufTinggi);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}

/**
 * Tinggi tiap ubin: gelombang pelan seluruh bidang, cincin riak yang
 * melebar dan meredup, dan tonjolan di bawah cahaya emas.
 */
function hitungTinggi(grid, tinggi, waktu, lampu, riak) {
  const gelX = waktu * 0.62;
  const gelY = waktu * 0.45;
  const umur = riak.map((r) => waktu - r.t0);
  for (let i = 0; i < tinggi.length; i++) {
    const x = grid[i * 2];
    const y = grid[i * 2 + 1];
    let h = 0.16 * Math.sin(x * 0.3 + gelX) * Math.cos(y * 0.26 + gelY);
    for (let k = 0; k < riak.length; k++) {
      const f = Math.hypot(x - riak[k].x, y - riak[k].y) - umur[k] * 8.5;
      if (f > -7 && f < 7) {
        h += 1.1 * Math.exp((-f * f) / 4) * Math.exp(-umur[k] * 0.5);
      }
    }
    const dx = x - lampu.x;
    const dy = y - lampu.y;
    tinggi[i] = h + 0.5 * Math.exp(-(dx * dx + dy * dy) / 9);
  }
}

/**
 * Ubin bintang delapan sudut (dua persegi bertumpuk, ujungnya tiap 45°)
 * dengan sisi tegak, tepi atas yang dilandaikan, dan muka atas rata.
 * Hasilnya posisi + normal, tiga titik per segitiga, normal per muka.
 */
function bangunBintang() {
  const LUAR = 0.92;
  const DALAM = (LUAR * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  const BAWAH = -0.16;
  const SISI = 0.1;
  const ATAS = 0.17;
  const LANDAI = 0.07;

  const tepi = Array.from({ length: 16 }, (_, i) => {
    const sudut = (i / 16) * Math.PI * 2;
    const jari = i % 2 ? DALAM : LUAR;
    return [Math.cos(sudut) * jari, Math.sin(sudut) * jari];
  });
  // Garis tepi muka atas: tiap titik digeser ke dalam sejauh LANDAI dari
  // kedua sisinya (titik potong dua garis sejajar sisi).
  const dalam = tepi.map((p, i) => {
    const n1 = normalLuar(tepi[(i + 15) % 16], p);
    const n2 = normalLuar(p, tepi[(i + 1) % 16]);
    const k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return [p[0] - (LANDAI * (n1[0] + n2[0])) / k, p[1] - (LANDAI * (n1[1] + n2[1])) / k];
  });

  const titik = [];
  const segitiga = (a, b, c) => {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const panjang = Math.hypot(...n) || 1;
    n = n.map((v) => v / panjang);
    // Pusat ubin ada di dalam bentuknya dan "terlihat" dari semua sisinya,
    // jadi normal luar selalu searah dengan arah dari pusat ke muka itu.
    const tengah = [0, 1, 2].map((j) => (a[j] + b[j] + c[j]) / 3);
    if (n[0] * tengah[0] + n[1] * tengah[1] + n[2] * tengah[2] < 0) {
      n = n.map((v) => -v);
    }
    titik.push(...a, ...n, ...b, ...n, ...c, ...n);
  };

  for (let i = 0; i < 16; i++) {
    const j = (i + 1) % 16;
    const [ax, ay] = tepi[i];
    const [bx, by] = tepi[j];
    const [cx, cy] = dalam[i];
    const [dx, dy] = dalam[j];
    segitiga([ax, ay, BAWAH], [bx, by, BAWAH], [bx, by, SISI]);
    segitiga([ax, ay, BAWAH], [bx, by, SISI], [ax, ay, SISI]);
    segitiga([ax, ay, SISI], [bx, by, SISI], [dx, dy, ATAS]);
    segitiga([ax, ay, SISI], [dx, dy, ATAS], [cx, cy, ATAS]);
    segitiga([0, 0, ATAS], [cx, cy, ATAS], [dx, dy, ATAS]);
  }

  return new Float32Array(titik);
}

/** Normal luar sisi a→b pada poligon yang berputar berlawanan jarum jam. */
function normalLuar(a, b) {
  const ex = b[0] - a[0];
  const ey = b[1] - a[1];
  const panjang = Math.hypot(ex, ey);
  return [ey / panjang, -ex / panjang];
}

function buatProgram(gl, sumberVertex, sumberFragmen) {
  const shader = (jenis, sumber) => {
    const s = gl.createShader(jenis);
    gl.shaderSource(s, sumber);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  };
  const vertex = shader(gl.VERTEX_SHADER, sumberVertex);
  const fragmen = shader(gl.FRAGMENT_SHADER, sumberFragmen);

  if (!vertex || !fragmen) {
    return null;
  }

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragmen);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragmen);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

function perspektif(sudut, aspek, dekat, jauh) {
  const f = 1 / Math.tan(sudut / 2);
  const nf = 1 / (dekat - jauh);
  return new Float32Array([f / aspek, 0, 0, 0, 0, f, 0, 0, 0, 0, (jauh + dekat) * nf, -1, 0, 0, 2 * jauh * dekat * nf, 0]);
}

function buangKonteks(gl) {
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
}

function hex(kode) {
  const n = Number.parseInt(kode.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
