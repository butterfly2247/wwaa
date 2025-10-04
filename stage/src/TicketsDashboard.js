import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";
import "./TicketsDashboard.css";

export default function TicketsDashboard() {
  const [tickets, setTickets] = useState([]);
  const [notes, setNotes] = useState({});
  const [editedTickets, setEditedTickets] = useState({});
  const navigate = useNavigate();
  const intervalIdRef = useRef(null);

  const username = sessionStorage.getItem("username");

  useEffect(() => {
    if (!username) navigate("/login");
  }, [navigate, username]);

  const fetchTickets = async () => {
    try {
      const res = await axios.get("http://localhost:5000/tickets");
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTickets();

    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0, 0, 0
    );
    const timeout = nextMidnight - now;

    const deleteAndRefresh = async () => {
      try {
        await axios.delete("http://localhost:5000/tickets/delete-closed");
        fetchTickets();
      } catch (err) {
        console.error(err);
      }
    };

    const timeoutId = setTimeout(() => {
      deleteAndRefresh();
      intervalIdRef.current = setInterval(deleteAndRefresh, 24 * 60 * 60 * 1000);
    }, timeout);

    return () => {
      clearTimeout(timeoutId);
      if (intervalIdRef.current) clearInterval(intervalIdRef.current);
    };
  }, []);

  const handleSave = async (ticketId) => {
    const updates = editedTickets[ticketId];
    if (!updates || Object.keys(updates).length === 0) {
      return alert("Aucune modification détectée.");
    }

    try {
      const res = await axios.put(`http://localhost:5000/tickets/${ticketId}`, updates);
      const updatedTicket = res.data.ticket;

      setTickets((prev) =>
        prev.map((t) => (t.TicketID === updatedTicket.TicketID ? updatedTicket : t))
      );

      setEditedTickets((prev) => {
        const newEdited = { ...prev };
        delete newEdited[ticketId];
        return newEdited;
      });

      alert("Ticket sauvegardé avec succès !");
    } catch (err) {
      console.error("Erreur de mise à jour :", err);
      alert("Échec de la mise à jour.");
    }
  };

  const handleResolve = async (ticketId) => {
    if (!notes[ticketId]) return alert("Veuillez ajouter une note.");
    const updates = editedTickets[ticketId] || {};

    try {
      const res = await axios.put(`http://localhost:5000/tickets/${ticketId}/resolve`, {
        note: notes[ticketId],
        resolvedBy: username,
        ...updates
      });

      const updatedTicket = res.data.ticket;

      setTickets((prev) =>
        prev.map((t) => (t.TicketID === updatedTicket.TicketID ? updatedTicket : t))
      );
      setNotes((prev) => ({ ...prev, [ticketId]: "" }));
      setEditedTickets((prev) => {
        const newEdited = { ...prev };
        delete newEdited[ticketId];
        return newEdited;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const exportToExcel = () => {
    const data = tickets.map((t) => ({
      ID: t.TicketID,
      Nom: t.nameUser,
      Description: t.Description,
      Priorité: t.Priority,
      Équipe: t.team,
      Catégorie: t.CategoryName,
      Statut: t.Status,
      "Ouvert le": t.CreatedAt ? new Date(t.CreatedAt).toLocaleString() : "-",
      "Fermé le": t.ResolvedAt ? new Date(t.ResolvedAt).toLocaleString() : "-",
      "Temps de résolution": t.ResolutionTime || "-",
      Note: t.Status === "Fermé" ? t.ResolutionNote || "-" : notes[t.TicketID] || "",
      "Résolu par": t.ResolvedBy || "-"
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Tickets");
    XLSX.writeFile(workbook, "tickets.xlsx");
  };

  const handleLogout = () => {
    sessionStorage.removeItem("username");
    navigate("/login");
  };

  return (
    <div className="containers">
      <img src="vivologo.jpg" alt="vivo.logo" />
      <div className="header">
        <h2>🛠 Tableau des Tickets</h2>
        <div>
          <button
            onClick={() =>
              window.open(
                "https://app.powerbi.com/groups/me/reports/131c17c5-c1f4-45e4-a5ee-3dc6d5221517/7ecca9f5adbca6005603?experience=power-bi",
                "_blank"
              )
            }
            className="BI"
          >
            📊 View in Power BI
          </button>
          <button onClick={exportToExcel} className="excel">
            📥 Exporter en Excel
          </button>
          <button onClick={handleLogout}>🔒 Déconnexion</button>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Description</th>
              <th>Priorité</th>
              <th>Équipe</th>
              <th>Catégorie</th>
              <th>Statut</th>
              <th>Ouvert le</th>
              <th>Fermé le</th>
              <th>Temps de résolution</th>
              <th>Note</th>
              <th>Résolu par</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => {
              const edited = editedTickets[t.TicketID] || {};
              return (
                <tr key={t.TicketID}>
                  <td>{t.TicketID}</td>
                  <td>{t.nameUser}</td>
                  <td>
                    <input
                      type="text"
                      value={edited.Description ?? t.Description}
                      onChange={(e) =>
                        setEditedTickets((prev) => ({
                          ...prev,
                          [t.TicketID]: {
                            ...(prev[t.TicketID] || {}),
                            Description: e.target.value
                          }
                        }))
                      }
                    />
                  </td>
                  <td>
                    <select
                      value={edited.Priority ?? t.Priority}
                      onChange={(e) =>
                        setEditedTickets((prev) => ({
                          ...prev,
                          [t.TicketID]: {
                            ...(prev[t.TicketID] || {}),
                            Priority: e.target.value
                          }
                        }))
                      }
                    >
                      <option value="P1">P1</option>
                      <option value="P2">P2</option>
                      <option value="P3">P3</option>
                    </select>
                  </td>
                  <td>{t.team}</td>
                  <td>
                    <input
                      type="text"
                      value={edited.CategoryName ?? t.CategoryName}
                      onChange={(e) =>
                        setEditedTickets((prev) => ({
                          ...prev,
                          [t.TicketID]: {
                            ...(prev[t.TicketID] || {}),
                            CategoryName: e.target.value
                          }
                        }))
                      }
                    />
                  </td>
                  <td>{t.Status}</td>
                  <td>{t.CreatedAt ? new Date(t.CreatedAt).toLocaleString() : "-"}</td>
                  <td>{t.ResolvedAt ? new Date(t.ResolvedAt).toLocaleString() : "-"}</td>
                  <td>{t.ResolutionTime || "-"}</td>
                  <td>
                    {t.Status === "Ouvert" ? (
                      <textarea
                        value={notes[t.TicketID] || ""}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [t.TicketID]: e.target.value }))
                        }
                      />
                    ) : (
                      <em>{t.ResolutionNote || "-"}</em>
                    )}
                  </td>
                  <td>{t.ResolvedBy || "-"}</td>
                  <td>
                    {t.Status === "Ouvert" ? (
                      <>
                        <button
                          onClick={() => handleResolve(t.TicketID)}
                          className="boutons"
                        >
                          ✅ Résoudre
                        </button>
                        <button
                          onClick={() => handleSave(t.TicketID)}
                          className="boutons"
                        >
                          💾 Sauvegarder
                        </button>
                      </>
                    ) : (
                      "✔"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
