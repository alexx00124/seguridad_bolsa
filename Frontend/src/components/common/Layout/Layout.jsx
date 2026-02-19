import { Sidebar } from "../Sidebar/Sidebar.jsx";
import { InactivityWarning } from "../InactivityWarning/InactivityWarning.jsx";
import { useTheme } from "../../../hooks/useTheme.jsx";

export const Layout = ({ children }) => {
	const { isDark } = useTheme();
	return (
		<div className={`min-h-screen ${isDark ? "bg-gray-900" : "bg-gray-50"}`}>
			<div className="flex">
				<Sidebar />
				<main className="flex-1 p-4 md:p-0">{children}</main>
			</div>
			<InactivityWarning />
		</div>
	);
};
