/**
 * Latar hero yang bergerak: lantai ruang pamer mobil. Keramik besar yang
 * mengkilap terlihat dalam perspektif sampai memudar di kejauhan, disorot
 * empat lampu plafon yang bergeser pelan.
 *
 * - Tiap lampu sorot membuat genangan cahaya hangat di lantai, pantulannya
 *   yang memanjang di keramik, dan berkas cahaya tipis dari plafon.
 * - Keramiknya juga memantulkan deretan downlight plafon yang diam. Tiap
 *   keramik sedikit miring, jadi pantulannya patah di garis nat seperti
 *   lantai sungguhan.
 * - Satu lampu mengikuti kursor selama kursor ada di hero; selebihnya lampu
 *   itu berjalan sendiri.
 * - Semuanya digambar satu shader layar penuh: tiap piksel menembakkan sinar
 *   dari kamera ke lantai. CPU tiap frame hanya menghitung posisi lampu.
 *   Lantai yang jauh memudar ke transparan, jadi gradasi CSS hero tetap
 *   terlihat di atas garis cakrawalanya.
 *
 * Tanpa WebGL2 kanvasnya tidak dipasang dan hero tetap memakai gradasi
 * CSS-nya. Dengan "kurangi gerakan" lantainya digambar sekali, diam. Selama
 * hero di luar layar gambarnya berhenti.
 */

const JUMLAH_LAMPU = 4;
/** Tinggi mata kamera dan plafon dari lantai, dalam meter. */
const TINGGI_MATA = 1.6;
const TINGGI_PLAFON = 4.6;
/** Lampu yang mengikuti kursor tidak lebih dekat atau lebih jauh dari ini. */
const KEDALAMAN_KURSOR = [3, 14];

const SHADER_VERTEX = `#version 300 es
// Satu segitiga yang menutup seluruh layar; tanpa buffer.
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const SHADER_FRAGMEN = `#version 300 es
precision highp float;
uniform vec2 uLayar;
uniform float uFokus;
uniform float uMiring;
uniform vec4 uLampu[${JUMLAH_LAMPU}];
out vec4 warna;

const float MATA = ${TINGGI_MATA.toFixed(2)};
const float PLAFON = ${TINGGI_PLAFON.toFixed(2)};
/** Sisi keramik (meter), lebar nat (bagian dari sisi), jarak downlight plafon. */
const float UBIN = 1.1;
const float NAT = 0.007;
const vec2 JARAK_DOWNLIGHT = vec2(3.6, 5.2);

const vec3 KERAMIK_A = vec3(0.775, 0.862, 0.888);
const vec3 KERAMIK_B = vec3(0.718, 0.822, 0.853);
const vec3 WARNA_NAT = vec3(0.58, 0.70, 0.74);
const vec3 RUANG = vec3(0.93, 0.965, 0.975);
const vec3 LAMPU = vec3(1.0, 0.97, 0.9);
const vec3 EMAS = vec3(0.93, 0.80, 0.55);

float acak(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 ndc = gl_FragCoord.xy / uLayar * 2.0 - 1.0;
  float aspek = uLayar.x / uLayar.y;
  vec3 d = normalize(vec3(ndc.x * uFokus, ndc.y * uFokus / aspek, -1.0));
  // Kamera menunduk sebesar uMiring.
  float cm = cos(uMiring), sm = sin(uMiring);
  d = vec3(d.x, d.y * cm + d.z * sm, -d.y * sm + d.z * cm);
  vec3 o = vec3(0.0, MATA, 0.0);

  // Lantai dihitung untuk semua piksel (turunan fwidth butuh alur yang
  // sama untuk piksel bertetangga), lalu disembunyikan di atas cakrawala.
  bool kena = d.y < -1e-4;
  float tLantai = kena ? -MATA / d.y : 1e4;
  vec3 p = o + d * min(tLantai, 200.0);
  vec2 uv = p.xz / UBIN;
  vec2 sel = floor(uv);
  vec2 f = fract(uv);
  vec2 lebarPiksel = fwidth(uv);

  // Nat: garis tipis yang dihaluskan selebar satu piksel, dan memudar di
  // kejauhan supaya tidak berkedip.
  vec2 tepi = min(f, 1.0 - f);
  vec2 garis = 1.0 - smoothstep(vec2(NAT), vec2(NAT) + lebarPiksel * 1.5, tepi);
  float nat = max(garis.x, garis.y) * (1.0 - smoothstep(0.02, 0.09, max(lebarPiksel.x, lebarPiksel.y)));

  vec3 dasar = mix(KERAMIK_A, KERAMIK_B, acak(sel) * 0.8);
  // Tiap keramik sedikit miring: pantulannya patah di garis nat. Di
  // kejauhan kemiringannya dihilangkan, kalau tidak pantulannya jadi garis
  // putus-putus.
  float dekat = 1.0 - smoothstep(6.0, 14.0, tLantai);
  vec3 n = normalize(vec3((acak(sel + 3.1) - 0.5) * 0.03 * dekat, 1.0, (acak(sel + 7.7) - 0.5) * 0.03 * dekat));
  vec3 r = reflect(d, n);
  float fresnel = 0.06 + 0.94 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);

  // Pantulan plafon: sinar pantul diteruskan sampai plafon. Di sana ada
  // downlight berjajar dan lampu sorot. Bentuknya ditarik memanjang ke arah
  // pandang, seperti pantulan lampu di lantai yang tidak sepenuhnya cermin.
  vec2 q = p.xz + r.xz * ((PLAFON - p.y) / max(r.y, 1e-3));
  // Lebar satu piksel di plafon, dihitung dari pantulan lantai yang datar:
  // kemiringan keramik melompat di garis nat dan membuat turunannya meledak.
  vec2 qDatar = p.xz + d.xz * ((PLAFON - p.y) / max(-d.y, 1e-3));
  float jejak = min(max(fwidth(qDatar.x), fwidth(qDatar.y)), 0.3);
  vec2 m = (fract(q / JARAK_DOWNLIGHT) - 0.5) * JARAK_DOWNLIGHT;
  float jarakDl = length(vec2(m.x, m.y * 0.11));
  vec3 pantul = RUANG + LAMPU * ((1.0 - smoothstep(0.05, 0.11 + jejak, jarakDl)) * 0.7 + exp(-jarakDl * jarakDl / 0.07) * 0.3)
    * (1.0 - smoothstep(8.0, 16.0, tLantai));

  vec3 kolam = vec3(0.0);
  for (int i = 0; i < ${JUMLAH_LAMPU}; i++) {
    vec3 l = uLampu[i].xyz;
    float kuat = uLampu[i].w;
    vec2 ke = p.xz - l.xz;
    // Genangan cahaya lampu sorot: inti terang, tepi lembut.
    float jarak2 = dot(ke, ke);
    kolam += kuat * (exp(-jarak2 / 1.1) * 0.3 + exp(-jarak2 / 5.0) * 0.1);
    vec2 kp = vec2(q.x - l.x, (q.y - l.z) * 0.11);
    pantul += LAMPU * kuat * exp(-dot(kp, kp) / 0.04) * 1.5;
  }

  vec3 lantai = mix(dasar, WARNA_NAT, nat * 0.55);
  lantai = mix(lantai, pantul, clamp(fresnel * 0.8, 0.0, 1.0)) * (1.0 - nat * 0.15);
  // Genangan cahaya hangat; makin terang lantainya makin sedikit tambahannya,
  // supaya tidak langsung putih.
  lantai += mix(LAMPU, EMAS, 0.7) * kolam * (1.15 - lantai * 0.6);
  float a = kena ? 1.0 - smoothstep(11.0, 32.0, tLantai) : 0.0;
  vec3 c = min(lantai, vec3(1.0)) * a;

  // Berkas cahaya: tiap lampu menyorot tegak lurus ke bawah, berkasnya
  // melebar ke lantai. Dihitung dari titik sinar yang paling dekat ke
  // sumbu berkas.
  float berkas = 0.0;
  for (int i = 0; i < ${JUMLAH_LAMPU}; i++) {
    vec3 l = uLampu[i].xyz;
    vec2 dxz = d.xz;
    float s = clamp(dot(l.xz - o.xz, dxz) / max(dot(dxz, dxz), 1e-5), 0.0, tLantai);
    float y = o.y + d.y * s;
    if (y > 0.0 && y < PLAFON) {
      float jari = 0.14 + (PLAFON - y) * 0.17;
      float jarak = length(o.xz + dxz * s - l.xz);
      berkas += uLampu[i].w * exp(-jarak * jarak / (jari * jari) * 1.8)
        * (0.3 + 0.7 * y / PLAFON) * smoothstep(0.0, 0.8, y) * exp(-s * 0.03);
    }
  }
  berkas = min(berkas * 0.3, 0.6);
  c += LAMPU * berkas;
  a = a + berkas * (1.0 - a);

  warna = vec4(min(c, vec3(1.0)), a);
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
    gl = kanvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: "low-power" });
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

  const kamera = { aspek: 1, fokus: 1, miring: 0, lebar: true };
  const lampu = new Float32Array(JUMLAH_LAMPU * 4);
  const ikutKursor = { x: 0, z: -6 };
  let waktu = 0;
  let kursor = null;
  let terakhir = 0;
  let bingkai = 0;
  let berjalan = false;
  let terlihat = true;
  let selesai = false;
  let lambat = false;
  let sampel = [];
  let pertama = 0;

  /**
   * Titik di layar (koordinat -1..1) ke titik di lantai. Di atas garis
   * cakrawala sinarnya tidak mengenai lantai: lampunya ditaruh di
   * kedalaman terjauh pada arah itu.
   */
  const keLantai = (x, y) => {
    const dy = y * (kamera.fokus / kamera.aspek);
    const c = Math.cos(kamera.miring);
    const s = Math.sin(kamera.miring);
    const arahY = dy * c - s;
    const arahZ = -dy * s - c;
    const arahX = x * kamera.fokus;
    const t = arahY < -1e-4 ? -TINGGI_MATA / arahY : Infinity;
    const z = Math.min(-KEDALAMAN_KURSOR[0], Math.max(-KEDALAMAN_KURSOR[1], Number.isFinite(t) ? arahZ * t : -KEDALAMAN_KURSOR[1]));
    return { x: (arahX / -arahZ) * -z, z };
  };

  /**
   * Lampu yang berjalan sendiri, ditulis sebagai posisi di layar (sx -1..1)
   * dan kedalaman. Di layar lebar teks ada di kiri, jadi lampunya lebih
   * banyak di kanan, di bawah ponsel. Di layar sempit lampunya di tengah.
   */
  const lampuSendiri = (t) => (kamera.lebar
    ? [
      [0.45 + 0.28 * Math.sin(t * 0.19), 5.2 + 1.2 * Math.cos(t * 0.15)],
      [-0.2 + 0.35 * Math.sin(t * 0.13 + 2), 6.5 + 1.2 * Math.sin(t * 0.11 + 1)],
      [0.9 + 0.12 * Math.sin(t * 0.17 + 4), 8 + 1.5 * Math.cos(t * 0.12 + 3)],
      [-0.75 + 0.2 * Math.sin(t * 0.1 + 5), 9.5 + 1.2 * Math.sin(t * 0.14)],
    ]
    : [
      [0.3 * Math.sin(t * 0.19), 3.4 + 0.6 * Math.cos(t * 0.15)],
      [-0.6 + 0.2 * Math.sin(t * 0.13 + 2), 5 + 0.8 * Math.sin(t * 0.11 + 1)],
      [0.6 + 0.2 * Math.sin(t * 0.17 + 4), 6 + Math.cos(t * 0.12 + 3)],
      [0.4 * Math.sin(t * 0.1 + 5), 8 + Math.sin(t * 0.14)],
    ]);

  const aturLampu = (selisih) => {
    const posisi = lampuSendiri(waktu);
    posisi.forEach(([sx, kedalaman], i) => {
      let x = sx * kamera.fokus * kedalaman;
      let z = -kedalaman;
      if (i === 0) {
        const sasaran = kursor ?? { x, z };
        const ikut = selisih === null ? 1 : 1 - Math.exp(-selisih * 3);
        ikutKursor.x += (sasaran.x - ikutKursor.x) * ikut;
        ikutKursor.z += (sasaran.z - ikutKursor.z) * ikut;
        x = ikutKursor.x;
        z = ikutKursor.z;
      }
      lampu.set([x, TINGGI_PLAFON, z, i === 0 ? 1.15 : 1], i * 4);
    });
  };

  const gambar = () => adegan.gambar({ kamera, lampu });

  const ubahUkuran = () => {
    // Latar yang lembut tidak butuh ketajaman penuh layar retina.
    const rasio = Math.min(window.devicePixelRatio || 1, 1.5);
    const lebarHero = Math.max(1, hero.clientWidth);
    const tinggiHero = Math.max(1, hero.clientHeight);
    kamera.aspek = lebarHero / tinggiHero;
    kamera.lebar = lebarHero > 1024;
    // Sudut pandang mendatar tetap; layar tinggi (HP) melihat lebih banyak
    // lantai ke bawah. Garis cakrawalanya di sekitar 40% dari atas hero.
    kamera.fokus = Math.tan(((kamera.lebar ? 38 : 34) * Math.PI) / 180);
    const cakrawala = kamera.lebar ? 0.4 : 0.44;
    kamera.miring = Math.atan((1 - 2 * cakrawala) * (kamera.fokus / kamera.aspek));
    kanvas.width = Math.round(lebarHero * rasio);
    kanvas.height = Math.round(tinggiHero * rasio);
    adegan.ukuran(kanvas.width, kanvas.height);
    if (!berjalan) {
      aturLampu(null);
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
    waktu += selisih;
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
    aturLampu(selisih);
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
    // Sentuhan yang menggulir halaman tidak menyeret lampunya.
    dengar(hero, "pointermove", (e) => {
      if (e.pointerType !== "touch") {
        const kotak = kanvas.getBoundingClientRect();
        kursor = keLantai(((e.clientX - kotak.left) / kotak.width) * 2 - 1, 1 - ((e.clientY - kotak.top) / kotak.height) * 2);
      }
    });
    dengar(hero, "pointerleave", () => {
      kursor = null;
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
 * Program shader dan VAO kosong. Mengembalikan null kalau shader gagal
 * dikompilasi; pemanggilnya lalu tidak memasang kanvas.
 */
function siapkanAdegan(gl) {
  const program = buatProgram(gl, SHADER_VERTEX, SHADER_FRAGMEN);

  if (!program) {
    return null;
  }

  const u = Object.fromEntries(
    ["uLayar", "uFokus", "uMiring", "uLampu"].map((nama) => [nama, gl.getUniformLocation(program, nama)]),
  );
  const vao = gl.createVertexArray();
  gl.clearColor(0, 0, 0, 0);
  let layar = [1, 1];

  return {
    ukuran(lebarPiksel, tinggiPiksel) {
      layar = [lebarPiksel, tinggiPiksel];
      gl.viewport(0, 0, lebarPiksel, tinggiPiksel);
    },
    gambar({ kamera, lampu }) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(u.uLayar, layar[0], layar[1]);
      gl.uniform1f(u.uFokus, kamera.fokus);
      gl.uniform1f(u.uMiring, kamera.miring);
      gl.uniform4fv(u.uLampu, lampu);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
    buang() {
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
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

function buangKonteks(gl) {
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
}
