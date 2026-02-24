import { Sidebar } from "../Sidebar/Sidebar.jsx";
import { InactivityWarning } from "../InactivityWarning/InactivityWarning.jsx";
import { useTheme } from "../../../hooks/useTheme.jsx";

export const Layout = ({ children }) => {
	const { isCollapsed, getThemeClasses } = useTheme();
	const theme = getThemeClasses();
	const splitWidth = isCollapsed ? 64 : 256;
	const rootStyle = { backgroundColor: theme.splitRightColor };
	const sidebarBandStyle = {
		width: `${splitWidth}px`,
		backgroundColor: theme.splitLeftColor,
	};
	return (
		<div
			className="min-h-screen relative transition-colors duration-500"
			style={rootStyle}
		>
			<div
				aria-hidden="true"
				className="absolute inset-y-0 left-0 z-0 transition-[width,background-color] duration-500 ease-out"
				style={sidebarBandStyle}
			/>
			<div className="relative z-10 flex">
				<Sidebar />
				<main className="flex-1 p-4 md:p-0">{children}</main>
			</div>
			<InactivityWarning />
		</div>
	);
};
