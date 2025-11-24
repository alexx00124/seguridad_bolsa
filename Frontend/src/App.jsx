import { AuthProvider } from "./context/AuthContextt.jsx";
import { ThemeProvider } from "./hooks/useTheme.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

function App() {
	return (
		<ThemeProvider>
			<AuthProvider>
				<AppRoutes />
			</AuthProvider>
		</ThemeProvider>
	);
}

export default App;
