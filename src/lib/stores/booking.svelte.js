let isOpen = $state(false);
let room = $state('kenanga');
/** Modal pemesanan di landing (demo, tanpa backend). */
export const booking = {
	get open() {
		return isOpen;
	},
	set open(v) {
		isOpen = v;
	},
	get room() {
		return room;
	},
	/** @param {string} [type] */
	show(type) {
		if (type) room = type;
		isOpen = true;
	}
};
