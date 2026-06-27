import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Estudiantes from "./pages/Estudiantes";
import Reportes from "./pages/Reportes";
import Notas from "./pages/Notas";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/estudiantes" element={<Estudiantes />} />
        <Route path="/notas" element={<Notas />} />
        <Route path="/reportes" element={<Reportes />} />
      </Routes>
    </Router>
  );
}

export default App;
