import { useEffect, useRef, useCallback } from "react";
import { AUTH_SESSION_CONFIG } from "../utils/constants";

const ACTIVITY_EVENTS = [
	"mousedown",
	"mousemove",
	"keypress",
	"scroll",
	"touchstart",
	"click",
];

export const useInactivityLogout = ({
	isAuthenticated,
	onLogout,
	onWarning,
	onActivityRestored,
	timeoutMs = AUTH_SESSION_CONFIG.INACTIVITY_TIMEOUT_MS,
	warningTimeMs = AUTH_SESSION_CONFIG.WARNING_TIME_MS,
}) => {
	const timeoutRef = useRef(null);
	const warningTimeoutRef = useRef(null);
	const lastActivityRef = useRef(Date.now());

	const resetTimers = useCallback(() => {
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}
		if (warningTimeoutRef.current) {
			clearTimeout(warningTimeoutRef.current);
		}
	}, []);

	const startTimers = useCallback(() => {
		resetTimers();

		const warningDelay = timeoutMs - warningTimeMs;
		if (warningDelay > 0) {
			warningTimeoutRef.current = setTimeout(() => {
				if (onWarning) {
					const timeRemaining = Math.ceil(warningTimeMs / 60000);
					onWarning(timeRemaining);
				}
			}, warningDelay);
		}

		timeoutRef.current = setTimeout(() => {
			if (onLogout) {
				onLogout();
			}
		}, timeoutMs);
	}, [resetTimers, timeoutMs, warningTimeMs, onWarning, onLogout]);

	const handleActivity = useCallback(() => {
		const now = Date.now();
		if (now - lastActivityRef.current < 1000) {
			return;
		}
		lastActivityRef.current = now;

		if (onActivityRestored) {
			onActivityRestored();
		}
		startTimers();
	}, [startTimers, onActivityRestored]);

	useEffect(() => {
		if (!isAuthenticated) {
			resetTimers();
			return;
		}

		startTimers();

		ACTIVITY_EVENTS.forEach((event) => {
			window.addEventListener(event, handleActivity, { passive: true });
		});

		return () => {
			resetTimers();
			ACTIVITY_EVENTS.forEach((event) => {
				window.removeEventListener(event, handleActivity);
			});
		};
	}, [isAuthenticated, startTimers, handleActivity, resetTimers]);

	return {
		resetTimers,
		startTimers,
	};
};
