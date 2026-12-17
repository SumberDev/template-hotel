/**
 * Data dummy Hotel Kemuning (deterministik, seeded). Tanggal acuan: TODAY.
 */
import { createRng, FIRST_NAMES, LAST_NAMES } from './dummy.js';

export const TODAY = '2026-12-16';
const DAY = 86400000;

/** @param {string} iso @param {number} n */
export function addDays(iso, n) {
	return new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * DAY).toISOString().slice(0, 10);
}
/** @param {string} iso 0=Minggu */
export const dow = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
export const isWeekend = (/** @type {string} */ iso) => [5, 6].includes(dow(iso));

export const ROOM_TYPES = [
	{ code: 'teduh', count: 12, first: 101, size: 22, weekday: 485000, weekend: 565000 },
	{ code: 'kenanga', count: 10, first: 201, size: 28, weekday: 625000, weekend: 715000 },
	{ code: 'keluarga', count: 6, first: 301, size: 36, weekday: 790000, weekend: 890000 },
	{ code: 'suite', count: 4, first: 401, size: 48, weekday: 1150000, weekend: 1290000 }
];
export const TOTAL_ROOMS = ROOM_TYPES.reduce((s, r) => s + r.count, 0);
export const CHANNELS = ['direct', 'wa', 'ota', 'corporate'];
export const RES_STATUSES = ['pending', 'confirmed', 'checkedin', 'checkedout', 'cancelled'];
export const ROOM_STATUSES = ['clean', 'dirty', 'inspecting', 'broken'];
export const TASK_TYPES = ['fullClean', 'turndown', 'linen', 'inspect', 'repair', 'minibar'];
export const TASK_STATUSES = ['todo', 'doing', 'done'];
export const STAFF = ['Sari Wulandari', 'Wahyu Hidayat', 'Dwi Purnomo', 'Yuni Astuti', 'Bagas Pramono'];
const REQUESTS = [
	'Lantai bawah, dekat lift',
	'Bantal tambahan dua',
	'Alergi kacang, sarapan tanpa kacang',
	'Tiba malam, sekitar pukul 21.30',
	'Kasur tambahan untuk anak',
	'Kamar jauh dari jalan',
	'Kejutan ulang tahun, kue kecil',
	'Early check-in pukul 11.00',
	'Late check-out pukul 15.00',
	'Parkir mobil dua unit',
	'Tidak ada permintaan khusus'
];
const CITIES = ['Jakarta', 'Bandung', 'Surabaya', 'Semarang', 'Solo', 'Malang', 'Denpasar', 'Medan', 'Palembang', 'Balikpapan', 'Bogor', 'Magelang'];

/** @param {string} code */
export const typeOf = (code) => /** @type {any} */ (ROOM_TYPES.find((r) => r.code === code));

function buildRooms() {
	const rng = createRng(11);
	/** @type {{ no: number, type: string, floor: number, status: string, occupied: boolean, dnd: boolean }[]} */
	const out = [];
	for (const rt of ROOM_TYPES) {
		for (let i = 0; i < rt.count; i++) {
			const no = rt.first + i;
			const occupied = rng.bool(0.62);
			out.push({
				no,
				type: rt.code,
				floor: Math.floor(no / 100),
				occupied,
				dnd: occupied && rng.bool(0.18),
				status: occupied
					? rng.weighted(['clean', 'dirty', 'inspecting'], [8, 2, 1])
					: rng.weighted(['clean', 'dirty', 'inspecting', 'broken'], [5, 3, 2, 1])
			});
		}
	}
	return out;
}
export const makeRooms = () => buildRooms();

/** Reservasi seputar TODAY. */
export function makeReservations(count = 140, seed = 31) {
	const rng = createRng(seed);
	const rooms = buildRooms();
	return Array.from({ length: count }, (_, i) => {
		const first = rng.pick(FIRST_NAMES);
		const last = rng.pick(LAST_NAMES);
		const rt = rng.weighted(ROOM_TYPES, [6, 5, 3, 1.5]);
		const offset = rng.int(-6, 15);
		const nights = rng.weighted([1, 2, 3, 4, 5], [4, 5, 3, 1, 1]);
		const checkIn = addDays(TODAY, offset);
		const checkOut = addDays(checkIn, nights);
		const channel = rng.weighted(CHANNELS, [4, 2, 5, 1]);
		let status;
		if (checkOut < TODAY) status = rng.bool(0.1) ? 'cancelled' : 'checkedout';
		else if (checkIn <= TODAY && checkOut > TODAY) status = 'checkedin';
		else if (checkOut === TODAY) status = 'checkedin';
		else status = rng.bool(0.08) ? 'cancelled' : rng.bool(0.25) ? 'pending' : 'confirmed';
		let total = 0;
		for (let n = 0; n < nights; n++) total += isWeekend(addDays(checkIn, n)) ? rt.weekend : rt.weekday;
		const pool = rooms.filter((r) => r.type === rt.code);
		return {
			id: `RSV-2612-${String(i + 1).padStart(3, '0')}`,
			guest: `${first} ${last}`,
			phone: `08${rng.pick(['12', '13', '21', '52', '57', '77', '81', '95'])}-${rng.digits(4)}-${rng.digits(4)}`,
			city: rng.pick(CITIES),
			type: rt.code,
			room: rng.pick(pool).no,
			checkIn,
			checkOut,
			nights,
			pax: rng.int(1, rt.code === 'keluarga' ? 4 : 2),
			channel,
			status,
			total,
			deposit: status === 'cancelled' ? 0 : rng.pick([0, 200000, 300000, 500000]),
			request: rng.pick(REQUESTS)
		};
	});
}

/** Tamu = reservasi aktif (bukan batal), diurutkan terdekat. */
export function makeGuests() {
	return makeReservations()
		.filter((r) => r.status !== 'cancelled' && r.checkIn >= addDays(TODAY, -4) && r.checkIn <= addDays(TODAY, 6))
		.map((r) => ({ ...r, id: r.id.replace('RSV', 'TMU') }));
}

/** @param {string} a @param {string} b */
export const nightsBetween = (a, b) => Math.max(1, Math.round((new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / DAY));

/** Total tarif untuk menginap. @param {string} type @param {string} checkIn @param {number} nights */
export function calcTotal(type, checkIn, nights) {
	const rt = typeOf(type);
	let sum = 0;
	for (let n = 0; n < nights; n++) sum += isWeekend(addDays(checkIn, n)) ? rt.weekend : rt.weekday;
	return sum;
}

export function makeTasks(count = 32, seed = 53) {
	const rng = createRng(seed);
	const rooms = buildRooms();
	return Array.from({ length: count }, (_, i) => {
		const room = rng.pick(rooms);
		const status = rng.weighted(TASK_STATUSES, [4, 2, 5]);
		const h = rng.int(7, 17);
		return {
			id: `HK-${String(i + 1).padStart(3, '0')}`,
			room: room.no,
			kind: rng.weighted(TASK_TYPES, [6, 2, 2, 3, 1, 2]),
			staff: rng.pick(STAFF),
			priority: rng.weighted(['normal', 'high'], [5, 2]),
			status,
			due: `${String(h).padStart(2, '0')}.${rng.pick(['00', '15', '30', '45'])}`
		};
	});
}

export const SEASONS = [
	{ key: 'regular', from: '2026-01-06', to: '2026-06-18', mult: 1 },
	{ key: 'lebaran', from: '2026-03-14', to: '2026-03-28', mult: 1.5 },
	{ key: 'schoolBreak', from: '2026-06-19', to: '2026-07-19', mult: 1.25 },
	{ key: 'festival', from: '2026-10-22', to: '2026-10-26', mult: 1.2 },
	{ key: 'low', from: '2026-11-02', to: '2026-12-17', mult: 0.9 },
	{ key: 'longWeekend', from: '2026-12-18', to: '2026-12-20', mult: 1.15 },
	{ key: 'newYear', from: '2026-12-21', to: '2027-01-04', mult: 1.45 }
];

export function makeRateRows() {
	const rows = [];
	for (const s of SEASONS) {
		for (const rt of ROOM_TYPES) {
			rows.push({
				id: `TRF-${s.key}-${rt.code}`,
				type: rt.code,
				season: s.key,
				from: s.from,
				to: s.to,
				weekday: Math.round((rt.weekday * s.mult) / 5000) * 5000,
				weekend: Math.round((rt.weekend * s.mult) / 5000) * 5000,
				minStay: s.key === 'newYear' || s.key === 'lebaran' ? 2 : 1,
				active: s.to >= TODAY
			});
		}
	}
	return rows.sort((a, b) => Number(b.active) - Number(a.active));
}

export const BREAKFAST = [
	{ key: 'solo', price: 65000 },
	{ key: 'duo', price: 110000 },
	{ key: 'family', price: 200000 },
	{ key: 'station', price: 175000 }
];

export const MONTHS_OCC_2026 = [58, 61, 66, 83, 70, 74, 86, 72, 63, 68, 57, 71];
export const MONTHS_OCC_2025 = [55, 59, 62, 80, 66, 70, 82, 70, 60, 64, 55, 66];

/** 30 hari terakhir untuk laporan. */
export function makeDailyReport(days = 30, seed = 77) {
	const rng = createRng(seed);
	return Array.from({ length: days }, (_, i) => {
		const date = addDays(TODAY, -(days - i));
		const wk = isWeekend(date);
		const sold = Math.min(TOTAL_ROOMS, Math.round(TOTAL_ROOMS * (wk ? rng.float(0.78, 0.97) : rng.float(0.48, 0.8))));
		const adr = rng.money(wk ? 640000 : 560000, wk ? 760000 : 650000, 5000);
		const revenue = sold * adr;
		return {
			id: date,
			date,
			sold,
			occ: sold / TOTAL_ROOMS,
			adr,
			revpar: Math.round(revenue / TOTAL_ROOMS),
			revenue
		};
	});
}

/** Kartu papan antrean beranda. col: arriving | inhouse | departing | cleaning */
export function makeBoard() {
	const rng = createRng(91);
	const cols = /** @type {const} */ (['arriving', 'arriving', 'arriving', 'arriving', 'arriving', 'inhouse', 'inhouse', 'inhouse', 'inhouse', 'inhouse', 'departing', 'departing', 'departing', 'departing', 'cleaning', 'cleaning', 'cleaning', 'cleaning']);
	return cols.map((col, i) => {
		const rt = rng.weighted(ROOM_TYPES, [6, 5, 3, 1.5]);
		const nights = rng.int(1, 4);
		const hour = col === 'arriving' ? rng.int(13, 21) : col === 'departing' ? rng.int(9, 12) : rng.int(8, 16);
		return {
			id: `BRD-${i + 1}`,
			col,
			guest: `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`,
			room: rt.first + rng.int(0, rt.count - 1),
			type: rt.code,
			time: `${String(hour).padStart(2, '0')}.${rng.pick(['00', '10', '20', '30', '40', '50'])}`,
			nights,
			channel: rng.weighted(CHANNELS, [4, 2, 5, 1]),
			balance: rng.pick([0, 0, 250000, 480000, 975000]),
			note: rng.pick(REQUESTS)
		};
	});
}

/** Rangkaian untuk grafik beranda. */
export const ARRIVALS_PER_HOUR = [0, 0, 1, 1, 2, 4, 7, 5, 3, 2, 1, 0]; // jam 12 sampai 23
export const WAIT_MINUTES = [4, 3, 6, 5, 8, 11, 9, 7, 5, 4, 3, 3];
export const OCC_WEEK = [71, 82, 91, 86, 66, 64, 73];
export const OCC_WEEK_PREV = [65, 78, 88, 80, 62, 60, 70];
/** Pendapatan 7 hari terakhir (Kam sampai Rab) per tipe kamar: teduh, kenanga, keluarga, suite. */
export const STACK_7D = [
	[7.9, 6.8, 5.3, 2.9],
	[9.4, 8.3, 6.7, 4.2],
	[10.6, 9.5, 7.9, 5.2],
	[9.8, 8.9, 7.1, 4.7],
	[7.2, 6.4, 5.1, 2.7],
	[6.6, 6.0, 4.9, 2.3],
	[8.1, 7.1, 5.6, 3.3]
].map((r) => r.map((v) => v * 1e6));
export const REVENUE_7D = STACK_7D.map((r) => r.reduce((x, y) => x + y, 0));
export const CHANNEL_SHARE = [
	{ key: 'direct', value: 34 },
	{ key: 'wa', value: 16 },
	{ key: 'ota', value: 41 },
	{ key: 'corporate', value: 9 }
];

/** Okupansi per tipe per hari (0..1) untuk heatmap kalender. */
export function makeHeat(days = 14, seed = 5) {
	const rng = createRng(seed);
	return ROOM_TYPES.map((rt) => ({
		code: rt.code,
		values: Array.from({ length: days }, (_, i) => {
			const d = addDays(TODAY, i);
			const base = isWeekend(d) ? 0.78 : 0.5;
			const bias = rt.code === 'suite' ? -0.08 : rt.code === 'teduh' ? 0.06 : 0;
			return Math.max(0.15, Math.min(1, base + bias + rng.float(-0.15, 0.17)));
		})
	}));
}
