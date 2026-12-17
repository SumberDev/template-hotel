/** Peta status -> warna Badge. Label diambil dari i18n `status.<kode>`. */
/** @type {Record<string, 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info'>} */
export const STATUS_TONE = {
	pending: 'warning',
	processing: 'info',
	paid: 'success',
	shipped: 'primary',
	cancelled: 'danger',
	active: 'success',
	inactive: 'neutral'
};
