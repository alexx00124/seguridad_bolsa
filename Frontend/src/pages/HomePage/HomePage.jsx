import { useAuth } from "../../context/AuthContextt";
import { AuthRedirect } from "../../components/common/AuthRedirect/AuthRedirect";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { ServicesSection } from "./components/ServicesSection";
import { StatsSection } from "./components/StatsSection";
import { AboutSection } from "./components/AboutSection";

import { Footer } from "./components/Footer";

export const HomePage = () => {
	const { isAuthenticated, user } = useAuth();

	return (
		<AuthRedirect>
			<div className="min-h-screen bg-white">
				<Header />
				<HeroSection />
				<ServicesSection />
				<StatsSection />
				<AboutSection />
				<Footer />
			</div>
		</AuthRedirect>
	);
};
