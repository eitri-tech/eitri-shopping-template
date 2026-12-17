export const formatAmountInCents = amount => {
	if (typeof amount !== 'number') {
		return ''
	}
	if (amount === 0) {
		return 'Grátis'
	}
	return (amount / 100).toLocaleString('pt-br', { style: 'currency', currency: 'BRL' })
}

export const formatDate = date => {
	return new Date(date).toLocaleDateString('pt-br')
}

export const addDaysToDate = (daysToAdd, onlyBusinessDays = true) => {
	let currentDate = new Date()

	currentDate.setHours(12)
	currentDate.setMinutes(0)
	currentDate.setSeconds(0)
	currentDate.setMilliseconds(0)

	let count = 0
	while (count < daysToAdd) {
		currentDate.setDate(currentDate.getDate() + 1)
		// Check if it's not a weekend (Saturday: 6, Sunday: 0)
		if (!onlyBusinessDays || (currentDate.getDay() !== 0 && currentDate.getDay() !== 6)) {
			count++
		}
	}
	return currentDate
}

export const addHoursToDate = hoursToAdd => {
	const currentDate = new Date()
	currentDate.setHours(currentDate.getHours() + hoursToAdd)
	return currentDate
}

export const addMinutesToDate = minutesToAdd => {
	const currentDate = new Date()
	currentDate.setMinutes(currentDate.getMinutes() + minutesToAdd)
	return currentDate
}

export const formatShippingEstimate = sla => {
	const shippingEstimate = sla.shippingEstimate

	let shippingEstimateDate = sla.shippingEstimateDate ? new Date(sla.shippingEstimateDate) : getShippingEstimate(sla)
	let today = new Date()

	const isHours = shippingEstimate.indexOf('h') > -1
	const isMinutes = shippingEstimate.indexOf('m') > -1
	const useBd = shippingEstimate.indexOf('bd') > -1

	const value = parseInt(shippingEstimate)

	if (sla.deliveryChannel === 'pickup-in-point') {
		if (isHours) {
			const isSameDay =
				shippingEstimateDate.getFullYear() === today.getFullYear() &&
				shippingEstimateDate.getMonth() === today.getMonth() &&
				shippingEstimateDate.getDate() === today.getDate()

			if (isSameDay) {
				return `Retire em ${value} horas`
			}

			const isTomorrow =
				shippingEstimateDate.getFullYear() === today.getFullYear() &&
				shippingEstimateDate.getMonth() === today.getMonth() &&
				shippingEstimateDate.getDate() === today.getDate() + 1

			if (isTomorrow) {
				return `Retire amanhã`
			}

			return `Retire em ${shippingEstimateDate.toLocaleDateString('pt-BR')}`
		}

		if (isMinutes) {
			return `Retire em ${value} minutos`
		}

		if (useBd) {
			const weekday = shippingEstimateDate.toLocaleDateString('pt-BR', { weekday: 'long' })
			const day = shippingEstimateDate.getDate()
			const month = shippingEstimateDate.toLocaleDateString('pt-BR', { month: 'long' })

			// Se for até 7 dias úteis (aproximadamente 1 semana)
			if (value <= 7) {
				return `Retire até ${weekday}, ${day} de ${month}`
			} else {
				return `Retire após ${day} de ${month}`
			}
		}
	}

	// Para entregas normais (não pickup)
	const weekday = shippingEstimateDate.toLocaleDateString('pt-BR', { weekday: 'long' })
	const day = shippingEstimateDate.getDate()
	const month = shippingEstimateDate.toLocaleDateString('pt-BR', { month: 'long' })

	// Se for até 7 dias úteis (aproximadamente 1 semana)
	if (value <= 7) {
		if (value === 1) {
			return `Receba amanhã`
		}
		return `Receba até ${weekday}, ${day} de ${month}`
	} else {
		return `Receba até ${day} de ${month}`
	}
}

export const getShippingEstimate = sla => {
	const shippingEstimate = sla.shippingEstimate

	const isHours = shippingEstimate.indexOf('h') > -1
	const isMinutes = shippingEstimate.indexOf('m') > -1
	const useBd = shippingEstimate.indexOf('bd') > -1

	const value = parseInt(shippingEstimate)

	let date = null

	if (isMinutes) {
		date = addMinutesToDate(value)
	} else if (isHours) {
		date = addHoursToDate(value)
	} else if (useBd) {
		date = addDaysToDate(value, true)
	} else {
		date = addDaysToDate(value, false)
	}

	return date
}

/**
 * Devolve a URL da imagem no tamanho original, sem os parâmetros de tamanho da VTEX.
 * - Path: `/ids/155472-500-auto/foto.jpg` vira `/ids/155472/foto.jpg`
 * - Query: remove `width`, `height` e `aspect`; mantém o restante (ex.: `v`, o cache buster)
 * Qualquer valor que não seja uma string não vazia vira ''.
 */
export const getOriginalImageUrl = url => {
	if (typeof url !== 'string' || !url) return ''

	const queryStart = url.indexOf('?')
	const path = queryStart === -1 ? url : url.slice(0, queryStart)
	const base = path.replace(/(\/ids\/\d+)-(?:\d+|auto)?-(?:\d+|auto)?(?=\/)/, '$1')
	if (queryStart === -1) return base

	const keptParams = url
		.slice(queryStart + 1)
		.split('&')
		.filter(param => param && !/^(?:width|height|aspect)(?:=|$)/i.test(param))

	return keptParams.length ? `${base}?${keptParams.join('&')}` : base
}
