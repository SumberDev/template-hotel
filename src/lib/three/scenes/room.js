/**
 * Adegan hero: kartu akses kamar + gantungan "Jangan Ganggu" di atas bantal putih empuk,
 * lampu meja hangat di belakangnya, semuanya di atas alas kayu bundar.
 * Hanya file di folder ini yang boleh mengimpor 'three'.
 */
import {
	WebGLRenderer,
	Scene,
	PerspectiveCamera,
	Group,
	Mesh,
	MeshStandardMaterial,
	MeshPhysicalMaterial,
	MeshBasicMaterial,
	CanvasTexture,
	SRGBColorSpace,
	ACESFilmicToneMapping,
	PMREMGenerator,
	PlaneGeometry,
	ExtrudeGeometry,
	Shape,
	Path,
	LatheGeometry,
	CylinderGeometry,
	TorusGeometry,
	SphereGeometry,
	Vector2,
	PointLight,
	DirectionalLight,
	Color,
	RepeatWrapping,
	DoubleSide
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** GPU software (SwiftShader/llvmpipe): cukup satu dua frame statis supaya CPU tidak terbebani. */
function isSoftware(/** @type {WebGL2RenderingContext} */ gl) {
	const ext = gl.getExtension('WEBGL_debug_renderer_info');
	const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
	return /swiftshader|llvmpipe|software|softpipe/i.test(name);
}

/** @param {number} hex */
const lum = (hex) => (((hex >> 16) & 255) * 0.299 + ((hex >> 8) & 255) * 0.587 + (hex & 255) * 0.114) / 255;

/** @param {number} w @param {number} h @param {(c: CanvasRenderingContext2D) => void} draw */
function canvasTex(w, h, draw) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const ctx = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
	draw(ctx);
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

/** @param {number} hw @param {number} hh @param {number} r */
function roundedRect(hw, hh, r) {
	const s = new Shape();
	s.moveTo(-hw + r, -hh);
	s.lineTo(hw - r, -hh);
	s.quadraticCurveTo(hw, -hh, hw, -hh + r);
	s.lineTo(hw, hh - r);
	s.quadraticCurveTo(hw, hh, hw - r, hh);
	s.lineTo(-hw + r, hh);
	s.quadraticCurveTo(-hw, hh, -hw, hh - r);
	s.lineTo(-hw, -hh + r);
	s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
	return s;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ context: WebGL2RenderingContext, width: number, height: number, dpr: number, colors: Record<string, number>, reducedMotion: boolean }} opts
 */
export default function createScene(canvas, { context, width, height, dpr, colors }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
	renderer.setPixelRatio(isSoftware(context) ? 1 : dpr);
	renderer.setSize(width, height, false);
	renderer.setClearColor(0x000000, 0);
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.outputColorSpace = SRGBColorSpace;

	const scene = new Scene();
	const pmrem = new PMREMGenerator(renderer);
	const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
	scene.environment = envRT.texture;

	const camera = new PerspectiveCamera(30, width / Math.max(1, height), 0.1, 60);
	const root = new Group();
	scene.add(root);

	/** @type {{ dispose: () => void }[]} */
	const disposables = [];
	/** @template {{ dispose: () => void }} T @param {T} d @returns {T} */
	const track = (d) => {
		disposables.push(d);
		return d;
	};

	// Alas kayu bundar
	const woodMat = track(new MeshStandardMaterial({ color: 0x5a3d28, roughness: 0.42, metalness: 0.05 }));
	const profile = [
		[0, 0.26],
		[3.05, 0.26],
		[3.2, 0.24],
		[3.27, 0.17],
		[3.27, 0.09],
		[3.2, 0.02],
		[3.05, 0],
		[0, 0]
	].map(([x, y]) => new Vector2(x, y));
	const plinth = new Mesh(track(new LatheGeometry(profile, 96)), woodMat);
	root.add(plinth);
	const brass = track(new MeshStandardMaterial({ color: 0xc9a25a, roughness: 0.32, metalness: 0.9 }));
	const inlay = new Mesh(track(new TorusGeometry(2.78, 0.014, 8, 128)), brass);
	inlay.rotation.x = Math.PI / 2;
	inlay.position.y = 0.262;
	root.add(inlay);
	const top = 0.26;

	// Bantal: kotak bulat dengan tonjolan di tengah
	const pillowGeo = track(new RoundedBoxGeometry(3.1, 0.62, 2.1, 10, 0.3));
	{
		const pos = pillowGeo.attributes.position;
		for (let i = 0; i < pos.count; i++) {
			const x = pos.getX(i);
			const y = pos.getY(i);
			const z = pos.getZ(i);
			const nx = x / 1.55;
			const nz = z / 1.05;
			const r2 = Math.min(1, nx * nx + nz * nz);
			const puff = 0.34 + 1.55 * (1 - r2) ** 1.05;
			pos.setXYZ(i, x * (1 - 0.05 * Math.abs(nz) ** 2), y * puff, z);
		}
		pillowGeo.computeBoundingBox();
	}
	const weave = canvasTex(128, 128, (c) => {
		c.fillStyle = '#808080';
		c.fillRect(0, 0, 128, 128);
		for (let i = 0; i < 128; i += 4) {
			c.fillStyle = i % 8 ? '#999' : '#6a6a6a';
			c.fillRect(i, 0, 2, 128);
			c.fillRect(0, i, 128, 2);
		}
	});
	weave.colorSpace = '';
	weave.wrapS = weave.wrapT = RepeatWrapping;
	weave.repeat.set(5, 4);
	const pillowMat = track(
		new MeshPhysicalMaterial({ color: 0xf6f1e8, roughness: 0.9, sheen: 1, sheenRoughness: 0.55, sheenColor: new Color(0xffffff), bumpMap: weave, bumpScale: 0.6 })
	);
	const pillow = new Mesh(pillowGeo, pillowMat);
	pillow.position.set(-0.1, top + 0.33, 0.25);
	pillow.rotation.y = 0.08;
	root.add(pillow);
	const pillowTop = top + 0.33 + 0.5;

	// Kartu akses
	const cardMat = track(new MeshPhysicalMaterial({ color: colors.primary, roughness: 0.35, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.25 }));
	const cardGeo = track(new RoundedBoxGeometry(1.95, 0.045, 1.22, 5, 0.09));
	const card = new Group();
	card.add(new Mesh(cardGeo, cardMat));
	const cardTex = canvasTex(780, 488, (c) => {
		c.clearRect(0, 0, 780, 488);
		c.fillStyle = '#17201b';
		c.fillRect(0, 56, 780, 92);
		c.fillStyle = '#d9b45e';
		c.beginPath();
		c.roundRect(58, 196, 118, 90, 14);
		c.fill();
		c.strokeStyle = '#8f7125';
		c.lineWidth = 3;
		c.beginPath();
		c.moveTo(58, 241);
		c.lineTo(176, 241);
		c.moveTo(117, 196);
		c.lineTo(117, 286);
		c.stroke();
		c.fillStyle = '#f6efd8';
		c.font = '600 58px "Lexend Variable", system-ui, sans-serif';
		c.fillText('KEMUNING', 58, 392);
		c.font = '500 28px "Lexend Variable", system-ui, sans-serif';
		c.fillStyle = '#efe3b4';
		c.fillText('KAMAR 214', 58, 438);
		c.strokeStyle = '#efe3b4';
		c.globalAlpha = 0.55;
		c.lineWidth = 3;
		c.setLineDash([10, 9]);
		c.beginPath();
		c.moveTo(430, 440);
		c.lineTo(730, 440);
		c.stroke();
	});
	const decal = new Mesh(track(new PlaneGeometry(1.95, 1.22)), track(new MeshBasicMaterial({ map: cardTex, transparent: true, toneMapped: false })));
	decal.rotation.x = -Math.PI / 2;
	decal.position.y = 0.0235;
	card.add(decal);
	card.position.set(0.32, pillowTop + 0.03, 0.55);
	card.rotation.set(0.05, -0.42, -0.04);
	root.add(card);

	// Gantungan "Jangan Ganggu"
	const hs = roundedRect(0.6, 1.15, 0.3);
	const hole = new Path();
	hole.absarc(0, 0.72, 0.28, 0, Math.PI * 2, true);
	hs.holes.push(hole);
	const hangerGeo = track(new ExtrudeGeometry(hs, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.035, bevelSegments: 5, curveSegments: 40 }));
	hangerGeo.translate(0, 0, -0.03);
	const hangerMat = track(new MeshPhysicalMaterial({ color: colors.accent, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35 }));
	const hanger = new Group();
	hanger.add(new Mesh(hangerGeo, hangerMat));
	const hangTex = canvasTex(360, 720, (c) => {
		c.clearRect(0, 0, 360, 720);
		c.fillStyle = '#26301f';
		c.textAlign = 'center';
		c.font = '700 66px "Lexend Variable", system-ui, sans-serif';
		c.fillText('JANGAN', 180, 360);
		c.fillText('GANGGU', 180, 432);
		c.font = '500 30px "Lexend Variable", system-ui, sans-serif';
		c.fillText('Mohon tenang', 180, 500);
		c.strokeStyle = '#26301f';
		c.lineWidth = 5;
		c.setLineDash([14, 11]);
		c.beginPath();
		c.moveTo(60, 540);
		c.lineTo(300, 540);
		c.stroke();
		c.setLineDash([]);
		c.beginPath();
		c.arc(180, 612, 34, 0.6, 5.5);
		c.stroke();
	});
	const hangDecal = new Mesh(track(new PlaneGeometry(1.2, 2.4)), track(new MeshBasicMaterial({ map: hangTex, transparent: true, toneMapped: false })));
	hangDecal.position.z = 0.072;
	hanger.add(hangDecal);
	hanger.position.set(-0.95, pillowTop + 1.08, -0.3);
	hanger.rotation.set(-0.2, 0.4, 0.07);
	root.add(hanger);

	// Lampu meja hangat
	const lamp = new Group();
	const lampPts = [
		[0, 0],
		[0.42, 0],
		[0.44, 0.04],
		[0.3, 0.11],
		[0.12, 0.16],
		[0.09, 0.3],
		[0.07, 1.05],
		[0.1, 1.12],
		[0.0, 1.15]
	].map(([x, y]) => new Vector2(x, y));
	lamp.add(new Mesh(track(new LatheGeometry(lampPts, 48)), brass));
	const shadeMat = track(new MeshStandardMaterial({ color: 0xf3e4c4, emissive: new Color(0xffb766), emissiveIntensity: 0.55, roughness: 0.85, side: DoubleSide }));
	const shade = new Mesh(track(new CylinderGeometry(0.46, 0.74, 0.7, 56, 1, true)), shadeMat);
	shade.position.y = 1.42;
	lamp.add(shade);
	const bulb = new Mesh(track(new SphereGeometry(0.12, 16, 12)), track(new MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false })));
	bulb.position.y = 1.38;
	lamp.add(bulb);
	lamp.position.set(1.95, top, -1.05);
	root.add(lamp);
	const lampLight = new PointLight(0xffb15e, 7, 9, 1.6);
	lampLight.position.set(1.95, top + 1.4, -0.7);
	root.add(lampLight);

	// Bayangan kontak (tekstur gradien radial, tanpa shadow map)
	const blob = canvasTex(256, 256, (c) => {
		const g = c.createRadialGradient(128, 128, 8, 128, 128, 126);
		g.addColorStop(0, 'rgba(0,0,0,0.55)');
		g.addColorStop(0.6, 'rgba(0,0,0,0.18)');
		g.addColorStop(1, 'rgba(0,0,0,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, 256, 256);
	});
	/** @param {number} w @param {number} d @param {number} x @param {number} z @param {number} y @param {number} o */
	const shadow = (w, d, x, z, y, o) => {
		const m = new Mesh(track(new PlaneGeometry(w, d)), track(new MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, opacity: o, toneMapped: false })));
		m.rotation.x = -Math.PI / 2;
		m.position.set(x, y, z);
		root.add(m);
	};
	shadow(4.1, 3.0, -0.1, 0.3, top + 0.004, 0.55);
	shadow(1.3, 1.3, 1.95, -1.05, top + 0.004, 0.6);
	shadow(9.5, 9.5, 0, 0.3, -0.012, 0.42);

	const key = new DirectionalLight(0xfff1dc, 2.4);
	key.position.set(-4, 7, 6);
	scene.add(key);
	const rim = new DirectionalLight(0xdff5e8, 1.1);
	rim.position.set(5, 4, -6);
	scene.add(rim);

	const soft = isSoftware(context);
	let frames = 0;
	let lastT = -1;
	let px = 0;
	let py = 0;
	let tx = 0;
	let ty = 0;

	function fit(w, h) {
		const aspect = w / Math.max(1, h);
		camera.aspect = aspect;
		const dist = aspect < 1.15 ? 13.4 / Math.max(0.62, aspect * 0.9) : 12.3;
		camera.position.set(0, dist * 0.36, dist);
		camera.lookAt(0, 0.7, 0);
		camera.updateProjectionMatrix();
	}
	fit(width, height);

	/** @param {Record<string, number>} c */
	function setColors(c) {
		cardMat.color = new Color(c.primary);
		hangerMat.color = new Color(c.accent);
		const dark = lum(c.page) < 0.42;
		scene.environmentIntensity = dark ? 0.28 : 0.38;
		key.intensity = dark ? 1.4 : 3.2;
		rim.intensity = dark ? 0.7 : 1.1;
		lampLight.intensity = dark ? 16 : 7;
		shadeMat.emissiveIntensity = dark ? 1.1 : 0.55;
		renderer.toneMappingExposure = dark ? 1.15 : 0.95;
	}
	setColors(colors);

	return {
		/** @param {number} t detik */
		render(t) {
			if (soft && frames > 2) return;
			frames++;
			if (t - lastT < 0.04 && t > 0.1) return;
			lastT = t;
			px += (tx - px) * 0.05;
			py += (ty - py) * 0.05;
			root.rotation.y = Math.sin(t * 0.22) * 0.38 + px * 0.28 - 0.18;
			root.rotation.x = py * 0.05;
			hanger.rotation.z = 0.07 + Math.sin(t * 0.9) * 0.012;
			renderer.render(scene, camera);
		},
		/** @param {number} w @param {number} h */
		resize(w, h) {
			renderer.setSize(w, h, false);
			fit(w, h);
		},
		setColors,
		/** @param {number} x @param {number} y */
		pointer(x, y) {
			tx = x;
			ty = y;
		},
		dispose() {
			for (const d of disposables) d.dispose();
			envRT.dispose();
			pmrem.dispose();
			renderer.dispose();
		}
	};
}
