import { Routes, Route } from "react-router-dom";

import SentriEdgeDashboard from "./SentriEdgeDashboard.jsx";
import ThreatAnalysisPage from "./ThreatAnalysisPage.jsx";

function App() {
  return (
    <Routes>

      {/* MAIN DASHBOARD */}
      <Route path="/" element={<SentriEdgeDashboard />} />

      {/* THREAT ANALYSIS PAGE */}
      <Route path="/incident/:id" element={<ThreatAnalysisPage />} />

    </Routes>
  );
}

export default App;