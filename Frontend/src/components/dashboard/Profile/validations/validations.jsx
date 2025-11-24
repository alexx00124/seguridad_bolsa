import { useState, useCallback } from "react";

// Hook mejorado para manejar mensajes de validación
export const useValidation = () => {
	const [message, setMessage] = useState(null);
	const [type, setType] = useState(null); // 'success', 'error', 'warning', 'info'
	const [isVisible, setIsVisible] = useState(false);
	const [timeoutId, setTimeoutId] = useState(null);

	// Limpiar timeout anterior si existe
	const clearPreviousTimeout = useCallback(() => {
		if (timeoutId) {
			clearTimeout(timeoutId);
			setTimeoutId(null);
		}
	}, [timeoutId]);

	const showMessage = useCallback(
		(msg, messageType, duration = 4000) => {
			// Limpiar mensaje anterior inmediatamente
			clearPreviousTimeout();
			setIsVisible(false);

			// Pequeño delay para la animación
			setTimeout(() => {
				setMessage(msg);
				setType(messageType);
				setIsVisible(true);

				// Auto-clear después del tiempo especificado
				const newTimeoutId = setTimeout(() => {
					setIsVisible(false);
					setTimeout(() => {
						setMessage(null);
						setType(null);
					}, 300); // Tiempo para animación de salida
				}, duration);

				setTimeoutId(newTimeoutId);
			}, 100);
		},
		[clearPreviousTimeout],
	);

	const showSuccess = useCallback(
		(msg) => {
			showMessage(msg, "success", 3000);
		},
		[showMessage],
	);

	const showError = useCallback(
		(msg) => {
			showMessage(msg, "error", 5000);
		},
		[showMessage],
	);

	const showWarning = useCallback(
		(msg) => {
			showMessage(msg, "warning", 4000);
		},
		[showMessage],
	);

	const showInfo = useCallback(
		(msg) => {
			showMessage(msg, "info", 3000);
		},
		[showMessage],
	);

	const clear = useCallback(() => {
		clearPreviousTimeout();
		setIsVisible(false);
		setTimeout(() => {
			setMessage(null);
			setType(null);
		}, 300);
	}, [clearPreviousTimeout]);

	return {
		message,
		type,
		isVisible,
		showSuccess,
		showError,
		showWarning,
		showInfo,
		clear,
	};
};

// Componente mejorado para mostrar mensajes con animaciones
export const ValidationMessage = ({ message, type, isVisible }) => {
	if (!message) return null;

	const getStyles = () => {
		switch (type) {
			case "success":
				return {
					container:
						"bg-green-50 border-green-200 border-l-4 border-l-green-500",
					text: "text-green-800",
					icon: (
						<svg
							className="w-5 h-5 text-green-500"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
					),
				};
			case "error":
				return {
					container: "bg-red-50 border-red-200 border-l-4 border-l-red-500",
					text: "text-red-800",
					icon: (
						<svg
							className="w-5 h-5 text-red-500"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
					),
				};
			case "warning":
				return {
					container:
						"bg-yellow-50 border-yellow-200 border-l-4 border-l-yellow-500",
					text: "text-yellow-800",
					icon: (
						<svg
							className="w-5 h-5 text-yellow-500"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
							/>
						</svg>
					),
				};
			case "info":
				return {
					container: "bg-blue-50 border-blue-200 border-l-4 border-l-blue-500",
					text: "text-blue-800",
					icon: (
						<svg
							className="w-5 h-5 text-blue-500"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
					),
				};
			default:
				return {
					container: "bg-gray-50 border-gray-200 border-l-4 border-l-gray-500",
					text: "text-gray-800",
					icon: null,
				};
		}
	};

	const styles = getStyles();

	return (
		<div
			className={`mb-4 transition-all duration-300 ease-in-out transform ${
				isVisible
					? "opacity-100 translate-y-0 scale-100"
					: "opacity-0 -translate-y-2 scale-95"
			}`}
		>
			<div className={`p-4 rounded-md shadow-sm ${styles.container}`}>
				<div className="flex items-start">
					<div className="flex-shrink-0">{styles.icon}</div>
					<div className="ml-3 flex-1">
						<p className={`text-sm font-medium ${styles.text}`}>{message}</p>
					</div>
				</div>
			</div>
		</div>
	);
};

// Hook especializado para formularios que evita mensajes duplicados
export const useFormValidation = () => {
	const validation = useValidation();
	const [lastMessage, setLastMessage] = useState("");
	const [lastType, setLastType] = useState("");

	const showUniqueMessage = useCallback(
		(message, type) => {
			// Solo mostrar si es diferente al último mensaje
			if (message !== lastMessage || type !== lastType) {
				setLastMessage(message);
				setLastType(type);

				switch (type) {
					case "success":
						validation.showSuccess(message);
						break;
					case "error":
						validation.showError(message);
						break;
					case "warning":
						validation.showWarning(message);
						break;
					case "info":
						validation.showInfo(message);
						break;
					default:
						validation.showError(message);
				}
			}
		},
		[validation, lastMessage, lastType],
	);

	const showSuccess = useCallback(
		(msg) => {
			showUniqueMessage(msg, "success");
		},
		[showUniqueMessage],
	);

	const showError = useCallback(
		(msg) => {
			showUniqueMessage(msg, "error");
		},
		[showUniqueMessage],
	);

	const showWarning = useCallback(
		(msg) => {
			showUniqueMessage(msg, "warning");
		},
		[showUniqueMessage],
	);

	const showInfo = useCallback(
		(msg) => {
			showUniqueMessage(msg, "info");
		},
		[showUniqueMessage],
	);

	const clear = useCallback(() => {
		setLastMessage("");
		setLastType("");
		validation.clear();
	}, [validation]);

	return {
		...validation,
		showSuccess,
		showError,
		showWarning,
		showInfo,
		clear,
	};
};
