import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Estudiantes from "./pages/Estudiantes";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/estudiantes" element={<Estudiantes />} />
      </Routes>
    </Router>
  );
}

export default App;
