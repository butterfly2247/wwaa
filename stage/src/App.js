import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import NewTicketPage from "./NewTicketPage";
import TicketsDashboard from "./TicketsDashboard";
import LoginPage from "./login";
import Footer from "./footer";
import "./App.css";

function App() {
  return (
    <Router>

      <nav className="navbar">
        <Link to="/" className="nav-link">Ajouter un ticket</Link>
        <Link to="/dashboard" className="nav-link">Tableau des tickets</Link>
      </nav>

      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<NewTicketPage />} />
        <Route path="/dashboard" element={<TicketsDashboard />} />
      </Routes>

      <Footer />
    </Router>
  );
}

export default App;
