import './App.css';
import { Routes, Route } from "react-router-dom";
import Planner from './Pages/Planner';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Planner />} />
    </Routes>
  );
}

export default App;
