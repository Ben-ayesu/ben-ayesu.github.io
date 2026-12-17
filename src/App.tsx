import { useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import Header from "./components/Header/Header";
import Hero from "./components/Hero/Hero";
import About from "./components/About/About";
import Projects from "./components/Projects/Projects";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer/Footer";
import Skills from "./components/Skills/Skills";
import ScrollToTopButton from "./components/ScrollToTopButton/ScrollToTopButton";
import Portfolio from "./components/Portfolio/Portfolio";
import "./App.css";

interface AppProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

function getInitialArchiveState(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.get("version") === "2024";
}

function App({ darkMode, toggleDarkMode }: AppProps) {
  const [showLegacy, setShowLegacy] = useState<boolean>(getInitialArchiveState);

  const openLegacy = () => {
    setShowLegacy(true);
    window.scrollTo({ top: 0, behavior: "auto" });
    const url = new URL(window.location.href);
    url.searchParams.set("version", "2024");
    url.searchParams.delete("concept");
    window.history.replaceState({}, "", url.toString());
  };

  const openCurrent = () => {
    setShowLegacy(false);
    window.scrollTo({ top: 0, behavior: "auto" });
    const url = new URL(window.location.href);
    url.searchParams.delete("version");
    url.searchParams.delete("concept");
    window.history.replaceState({}, "", url.toString());
  };

  if (!showLegacy) {
    return <Portfolio onViewLegacy={openLegacy} />;
  }

  return (
    <div className="App">
      {/* Return banner for archived 2024 portfolio */}
      <div className="sticky top-0 z-50 bg-neutral-950/95 text-white border-b border-white/10 backdrop-blur-md px-4 py-2.5 flex items-center justify-between gap-4 text-xs">
        <span className="font-mono text-neutral-300">
          Viewing Archived 2024 Portfolio
        </span>
        <button
          type="button"
          onClick={openCurrent}
          className="inline-flex items-center gap-2 rounded-full bg-white text-neutral-950 px-3.5 py-1 font-semibold hover:bg-neutral-200 transition cursor-pointer"
        >
          <FaArrowLeft className="h-3 w-3" />
          <span>Back to 2026 Portfolio</span>
        </button>
      </div>

      <div className="container mx-auto px-4">
        <Header toggleDarkMode={toggleDarkMode} darkMode={darkMode} />
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Contact />
        <Footer />
      </div>
      <ScrollToTopButton />
    </div>
  );
}

export default App;
