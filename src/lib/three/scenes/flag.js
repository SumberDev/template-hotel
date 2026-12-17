/**
 * Kain berkibar: satu foto unggulan sebagai spanduk. Gelombang di vertex shader,
 * amplitudo sedikit bereaksi pada kursor. Hanya file di folder ini yang boleh mengimpor 'three'.
 */
import {
	WebGLRenderer,
	Scene,
	PerspectiveCamera,
	Mesh,
	PlaneGeometry,
	ShaderMaterial,
	CylinderGeometry,
	SphereGeometry,
	MeshStandardMaterial,
	CanvasTexture,
	SRGBColorSpace,
	ACESFilmicToneMapping,
	DoubleSide,
	AmbientLight,
	DirectionalLight
} from 'three';
import { base } from '$app/paths';

const W = 4.2;
const H = 2.6;

const vert = /* glsl */ `
	uniform float uTime;
	uniform float uAmp;
	varying vec2 vUv;
	varying float vShade;
	void main() {
		vUv = uv;
		float k = uv.x;
		float amp = k * k * 0.34 * uAmp + k * 0.05;
		float ph = position.x * 2.3 - uTime * 2.2 + position.y * 0.7;
		float ph2 = position.x * 4.6 - uTime * 3.1 + position.y * 1.3;
		float w = sin(ph) * amp + sin(ph2) * amp * 0.28;
		float dw = cos(ph) * 2.3 * amp + cos(ph2) * 4.6 * amp * 0.28;
		vec3 p = position;
		p.z += w;
		p.y -= k * k * 0.12 + sin(position.x * 1.4 - uTime * 1.6) * amp * 0.12;
		vShade = clamp(1.0 - dw * 0.38, 0.5, 1.4);
		gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
	}
`;
const frag = /* glsl */ `
	uniform sampler2D uMap;
	uniform float uDim;
	varying vec2 vUv;
	varying float vShade;
	void main() {
		vec3 col = texture2D(uMap, vUv).rgb * vShade * uDim;
		gl_FragColor = vec4(col, 1.0);
		#include <tonemapping_fragment>
		#include <colorspace_fragment>
	}
`;

/** GPU software (SwiftShader/llvmpipe): cukup satu dua frame statis supaya CPU tidak terbebani. */
function isSoftware(/** @type {WebGL2RenderingContext} */ gl) {
	const ext = gl.getExtension('WEBGL_debug_renderer_info');
	const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
	return /swiftshader|llvmpipe|software|softpipe/i.test(name);
}

/** @param {number} hex */
const lum = (hex) => (((hex >> 16) & 255) * 0.299 + ((hex >> 8) & 255) * 0.587 + (hex & 255) * 0.114) / 255;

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
	renderer.outputColorSpace = SRGBColorSpace;

	const scene = new Scene();
	const camera = new PerspectiveCamera(28, width / Math.max(1, height), 0.1, 50);
	camera.position.set(0.35, 0.4, 7.8);
	camera.lookAt(0.2, 0.25, 0);

	const tmp = document.createElement('canvas');
	tmp.width = 8;
	tmp.height = 8;
	const tex = new CanvasTexture(tmp);
	tex.colorSpace = SRGBColorSpace;
	const uniforms = {
		uTime: { value: 0 },
		uAmp: { value: 1 },
		uDim: { value: 1 },
		uMap: { value: tex }
	};
	const geo = new PlaneGeometry(W, H, 72, 40);
	geo.translate(W / 2, 0, 0);
	const flag = new Mesh(geo, new ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, side: DoubleSide }));
	flag.position.set(-1.85, 0.35, 0);
	scene.add(flag);

	const metal = new MeshStandardMaterial({ color: 0xb9b2a0, metalness: 0.85, roughness: 0.3 });
	const pole = new Mesh(new CylinderGeometry(0.055, 0.065, 4.2, 20), metal);
	pole.position.set(-1.9, -0.45, 0);
	scene.add(pole);
	const finial = new Mesh(new SphereGeometry(0.11, 20, 14), metal);
	finial.position.set(-1.9, 1.7, 0);
	scene.add(finial);
	scene.add(new AmbientLight(0xffffff, 1.4));
	const sun = new DirectionalLight(0xffffff, 2);
	sun.position.set(3, 4, 6);
	scene.add(sun);

	// Isi kain: foto + jahitan tepi
	const img = new Image();
	let loaded = false;
	img.onload = () => {
		const c = document.createElement('canvas');
		c.width = 1024;
		c.height = Math.round((1024 * H) / W);
		const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
		const r = Math.max(c.width / img.width, c.height / img.height);
		const dw = img.width * r;
		const dh = img.height * r;
		g.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
		g.strokeStyle = 'rgba(255,248,222,0.9)';
		g.lineWidth = 5;
		g.setLineDash([22, 14]);
		g.strokeRect(22, 22, c.width - 44, c.height - 44);
		const t2 = new CanvasTexture(c);
		t2.colorSpace = SRGBColorSpace;
		t2.anisotropy = 4;
		uniforms.uMap.value = t2;
		loaded = true;
		renderer.render(scene, camera);
	};
	img.src = `${base}/photos/foto-04-800.webp`;

	const soft = isSoftware(context);
	let frames = 0;
	let lastT = -1;
	let tx = 0;
	let px = 0;

	/** @param {number} w @param {number} h */
	function fit(w, h) {
		const aspect = w / Math.max(1, h);
		camera.aspect = aspect;
		camera.position.z = aspect < 1.4 ? 7.8 * (1.4 / Math.max(0.7, aspect)) ** 0.9 : 7.8;
		camera.updateProjectionMatrix();
	}
	fit(width, height);
	uniforms.uDim.value = lum(colors.page) < 0.42 ? 0.78 : 1;

	return {
		/** @param {number} t */
		render(t) {
			if (soft && frames > 2) return;
			frames++;
			if (t - lastT < 0.033 && t > 0.1) return;
			lastT = t;
			px += (tx - px) * 0.06;
			uniforms.uTime.value = t;
			uniforms.uAmp.value = 1 + Math.abs(px) * 0.7;
			flag.rotation.y = px * 0.12;
			if (loaded || t < 1) renderer.render(scene, camera);
		},
		/** @param {number} w @param {number} h */
		resize(w, h) {
			renderer.setSize(w, h, false);
			fit(w, h);
		},
		/** @param {Record<string, number>} c */
		setColors(c) {
			uniforms.uDim.value = lum(c.page) < 0.42 ? 0.78 : 1;
		},
		/** @param {number} x @param {number} y */
		pointer(x, y) {
			tx = x;
			void y;
		},
		dispose() {
			geo.dispose();
			metal.dispose();
			renderer.dispose();
		}
	};
}
