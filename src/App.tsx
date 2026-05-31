import { useLenisInit } from "@/hooks/useLenis";
import CustomCursor from "@/components/CustomCursor";
import Header from "@/components/Header";
import HelicalVoid from "@/components/HelicalVoid";
import SelectedWorks from "@/components/SelectedWorks";
import WaveSimulator from "@/components/WaveSimulator";
import LabSection from "@/components/LabSection";
import Footer from "@/components/Footer";
import Loader from "./components/Loader";
import { useState } from "react";

export default function App() {
  useLenisInit();

  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <Loader onComplete={() => setIsLoading(false)} />
      {!isLoading && (
        <>
          <CustomCursor />
          <Header />
          <main>
            <HelicalVoid />
            <SelectedWorks />
            <WaveSimulator />
            <LabSection />
            <Footer />
          </main>
        </>
      )}
    </>
  );
}
