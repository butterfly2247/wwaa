import React, { useState, useEffect } from "react";
import axios from "axios";
import "./NewTicketPage.css";

const userList = [
  "sara", "ahmed", "tarik", "salma", "khadija", "omar", "walid", "rachida",
  "sanaa", "boutaina", "zakaria", "mostafa", "salim", "nawal", "hala",
  "fatima zahra", "kawtar", "amira", "imad", "mohammed", "nabil"
];

export default function NewTicketPage() {
  const [type, setType] = useState("");
  const [form, setForm] = useState({
    TicketID: "",
    nameUser: "",
    Description: "",
    Priority: "P3",
    team: "IT OSS",
    CategoryName: "",
  });
  const [categories, setCategories] = useState([]);

  // Récupération des catégories
  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5000/categories');
      setCategories(res.data);
    } catch (err) {
      console.error("Erreur fetch categories:", err);
    }
  };

  // Génération du prochain TicketID
  const generateNextId = async (selectedType) => {
  try {
    const res = await axios.get(`http://localhost:5000/tickets/next-id/${selectedType}`);
    setForm((prev) => ({ ...prev, TicketID: res.data.nextId }));
  } catch (err) {
    console.error("Erreur génération ID :", err);
  }
};


  useEffect(() => {
    fetchCategories();
  }, []);

  const handleTypeChange = (e) => {
    const selectedType = e.target.value;
    setType(selectedType);
    generateNextId(selectedType);
  };

  const handleAdd = async () => {
    try {
      await axios.post("http://localhost:5000/tickets", form);
      alert("✅ Ticket ajouté !");
      setForm({
        TicketID: "",
        nameUser: "",
        Description: "",
        Priority: "P3",
        team: "IT OSS",
        CategoryName: "",
      });
      setType("");
    } catch (err) {
      alert("Erreur lors de l'ajout du ticket !");
      console.error(err);
    }
  };

  return (
    <div className="wrapper">
      <div className="container">
        <img src="/vivologo.jpg" alt="vivo logo" />
        <h2>🎫 Ajouter votre Ticket</h2>

        <div className="field-group">
          <label>Type de Ticket :</label>
          <select value={type} onChange={handleTypeChange}>
            <option value="">-- Choisir --</option>
            <option value="DMD">DMD</option>
            <option value="INC">INC</option>
          </select>
        </div>

        <div className="field-group">
          <label>TicketID :</label>
          <input type="text" value={form.TicketID} readOnly />
        </div>

        <div className="field-group">
          <label>Utilisateur :</label>
          <select
            value={form.nameUser}
            onChange={(e) => setForm({ ...form, nameUser: e.target.value })}
          >
            <option value="">-- Choisir un nom --</option>
            {userList.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label>Catégorie :</label>
          <select
            value={form.CategoryName}
            onChange={(e) => setForm({ ...form, CategoryName: e.target.value })}
          >
            <option value="">-- Choisir une catégorie --</option>
            {categories.map((cat) => (
              <option key={cat.CategoryID} value={cat.CategoryName}>
                {cat.CategoryName}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label>Description :</label>
          <textarea
            value={form.Description}
            onChange={(e) => setForm({ ...form, Description: e.target.value })}
            rows={3}
          />
        </div>

        <div className="field-group">
          <label>Priorité :</label>
          <select
            value={form.Priority}
            onChange={(e) => setForm({ ...form, Priority: e.target.value })}
          >
            <option value="P1">P1</option>
            <option value="P2">P2</option>
            <option value="P3">P3</option>
          </select>
        </div>

        <div className="field-group">
          <label>Équipe :</label>
          <input type="text" value="IT OSS" readOnly />
        </div>

        <button onClick={handleAdd} disabled={!form.TicketID}>
          ➕ Ajouter Ticket
        </button>
      </div>
    </div>
  );
}