/**
 * Generator data dummy DETERMINISTIK (seeded). Hasil sama di prerender dan browser,
 * jadi tidak ada hydration mismatch. Ganti/ tambah generator sesuai niche template.
 *
 *   const rng = createRng(42);
 *   rng.pick(['a', 'b']); rng.int(1, 10); rng.float(0, 1); rng.bool(0.3);
 *   const customers = makeCustomers(48, 7);
 */

/** Tanggal acuan data dummy (bukan new Date(), supaya deterministik). */
export const REF_DATE = new Date('2026-12-01T09:00:00+07:00');

/** @param {number} seed */
export function createRng(seed = 1) {
	let a = seed >>> 0 || 1;
	/** mulberry32 */
	const next = () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const rng = {
		next,
		/** @param {number} min @param {number} max inklusif */
		int: (min, max) => Math.floor(next() * (max - min + 1)) + min,
		/** @param {number} min @param {number} max */
		float: (min, max) => next() * (max - min) + min,
		/** @param {number} [p] */
		bool: (p = 0.5) => next() < p,
		/** @template T @param {readonly T[]} arr @returns {T} */
		pick: (arr) => arr[Math.floor(next() * arr.length)],
		/** @template T @param {readonly T[]} arr @param {number[]} weights @returns {T} */
		weighted: (arr, weights) => {
			const total = weights.reduce((s, w) => s + w, 0);
			let r = next() * total;
			for (let i = 0; i < arr.length; i++) {
				r -= weights[i];
				if (r <= 0) return arr[i];
			}
			return arr[arr.length - 1];
		},
		/** Bilangan bulat dibulatkan ke kelipatan `step`. @param {number} min @param {number} max @param {number} step */
		money: (min, max, step = 500) => Math.round(rng.float(min, max) / step) * step,
		/** Tanggal acak `daysBack` hari ke belakang dari REF_DATE. @param {number} daysBack */
		pastDate: (daysBack = 90) =>
			new Date(REF_DATE.getTime() - rng.float(0, daysBack) * 86400000),
		/** @param {number} len */
		digits: (len) => Array.from({ length: len }, () => Math.floor(next() * 10)).join('')
	};
	return rng;
}

export const FIRST_NAMES = [
	'Budi', 'Siti', 'Agus', 'Dewi', 'Rizky', 'Putri', 'Andi', 'Wulan', 'Fajar', 'Ayu',
	'Hendra', 'Ratna', 'Dimas', 'Intan', 'Yusuf', 'Nurul', 'Bayu', 'Lestari', 'Eko', 'Rina',
	'Teguh', 'Maya', 'Arif', 'Sri', 'Gilang', 'Anisa', 'Rudi', 'Fitri', 'Hadi', 'Kartika'
];
export const LAST_NAMES = [
	'Santoso', 'Rahayu', 'Wijaya', 'Kusuma', 'Pratama', 'Saputra', 'Hidayat', 'Lestari', 'Nugroho',
	'Setiawan', 'Wibowo', 'Siregar', 'Nasution', 'Simanjuntak', 'Harahap', 'Sitompul', 'Gunawan',
	'Permana', 'Hakim', 'Utami', 'Purnomo', 'Firmansyah', 'Syahputra', 'Halim', 'Tanjung'
];
export const CITIES = [
	'Jakarta Selatan', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang', 'Medan', 'Makassar',
	'Denpasar', 'Malang', 'Palembang', 'Bogor', 'Tangerang', 'Bekasi', 'Solo', 'Balikpapan'
];
export const STREETS = [
	'Jl. Merdeka', 'Jl. Sudirman', 'Jl. Diponegoro', 'Jl. Gatot Subroto', 'Jl. Ahmad Yani',
	'Jl. Pahlawan', 'Jl. Gajah Mada', 'Jl. Imam Bonjol', 'Jl. Veteran', 'Jl. Kartini', 'Jl. Pemuda'
];
const EMAIL_DOMAINS = ['contoh.id', 'mail.test', 'contoh.co.id'];

/** @param {ReturnType<typeof createRng>} rng */
export function person(rng) {
	const first = rng.pick(FIRST_NAMES);
	const last = rng.pick(LAST_NAMES);
	const name = `${first} ${last}`;
	const email = `${first}.${last}${rng.int(1, 99)}@${rng.pick(EMAIL_DOMAINS)}`.toLowerCase();
	return {
		name,
		email,
		phone: `08${rng.pick(['12', '13', '21', '52', '57', '77', '81', '95'])}-${rng.digits(4)}-${rng.digits(4)}`,
		city: rng.pick(CITIES),
		address: `${rng.pick(STREETS)} No. ${rng.int(1, 240)}, ${rng.pick(CITIES)}`
	};
}

/** @param {number} n @param {string} prefix @param {number} width */
export function code(n, prefix, width = 5) {
	return `${prefix}-${String(n).padStart(width, '0')}`;
}

/** @param {number} count @param {number} [seed] */
export function makeCustomers(count = 48, seed = 7) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const p = person(rng);
		return {
			id: code(i + 1, 'PLG', 4),
			...p,
			segment: rng.weighted(['regular', 'member', 'vip'], [6, 3, 1]),
			orders: rng.int(1, 40),
			spent: rng.money(150000, 25000000, 1000),
			joinedAt: rng.pastDate(720).toISOString(),
			active: rng.bool(0.85)
		};
	});
}

/** Nama produk generik : template turunan WAJIB mengganti dengan katalog niche-nya. */
const PRODUCT_WORDS = {
	a: ['Paket', 'Set', 'Bundel', 'Kotak', 'Seri'],
	b: ['Hemat', 'Premium', 'Harian', 'Keluarga', 'Profesional', 'Mini', 'Plus'],
	c: ['A', 'B', 'C', 'X', 'Pro', 'Lite']
};
export const CATEGORIES = ['utama', 'tambahan', 'layanan', 'musiman'];

/** @param {number} count @param {number} [seed] */
export function makeProducts(count = 36, seed = 11) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const stock = rng.weighted([rng.int(0, 0), rng.int(1, 9), rng.int(10, 250)], [1, 2, 7]);
		return {
			id: code(i + 1, 'PRD', 4),
			sku: `SKU-${rng.digits(6)}`,
			name: `${rng.pick(PRODUCT_WORDS.a)} ${rng.pick(PRODUCT_WORDS.b)} ${rng.pick(PRODUCT_WORDS.c)}`,
			category: rng.pick(CATEGORIES),
			price: rng.money(15000, 1500000, 1000),
			stock,
			sold: rng.int(0, 900),
			updatedAt: rng.pastDate(60).toISOString()
		};
	});
}

export const ORDER_STATUSES = ['pending', 'processing', 'paid', 'shipped', 'cancelled'];
export const PAYMENT_METHODS = ['transfer', 'qris', 'cash', 'ewallet'];

/** @param {number} count @param {number} [seed] */
export function makeOrders(count = 120, seed = 23) {
	const rng = createRng(seed);
	const customers = makeCustomers(48, 7);
	return Array.from({ length: count }, (_, i) => {
		const c = rng.pick(customers);
		const items = rng.int(1, 6);
		return {
			id: code(count - i, 'INV', 5),
			customer: c.name,
			customerId: c.id,
			city: c.city,
			items,
			total: rng.money(35000, 4500000, 500),
			status: rng.weighted(ORDER_STATUSES, [2, 2, 5, 4, 1]),
			payment: rng.pick(PAYMENT_METHODS),
			createdAt: new Date(REF_DATE.getTime() - i * rng.float(0.2, 0.9) * 86400000).toISOString()
		};
	});
}

/**
 * Deret waktu bulanan untuk grafik: [{ month: 0..11, value }].
 * @param {number} [seed] @param {number} [baseValue] @param {number} [months]
 */
export function makeMonthlySeries(seed = 5, baseValue = 80000000, months = 12) {
	const rng = createRng(seed);
	let v = baseValue;
	return Array.from({ length: months }, (_, i) => {
		v = Math.max(baseValue * 0.4, v * rng.float(0.9, 1.16));
		return { month: i, value: Math.round(v / 100000) * 100000 };
	});
}
