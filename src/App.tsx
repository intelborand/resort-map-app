import React, { useEffect, useState } from "react";
import "./App.css";

// --- Types ---
export type TileInfo = {
  img: string;
  label: string;
};

export type Cabana = {
  row: number;
  col: number;
  booked: boolean;
  by?: { room: string; guestName: string };
};

export type BookingForm = { room: string; guestName: string };

export function charToTile(ch: string): TileInfo {
  switch (ch) {
    case "W":
      return { img: "cabana.png", label: "Cabana (W)" };
    case "p":
      return { img: "pool.png", label: "Pool (p)" };
    case "c":
      return { img: "houseChimney.png", label: "Chalet (c)" };
    case "#":
      return { img: "arrowStraight.png", label: "Path (#)" };
    case ".":
      return { img: "", label: "Empty (.)" };
    default:
      return { img: "", label: "Empty (.)" };
  }
}

function App() {
  const [grid, setGrid] = useState<string[][]>([]);
  const [cabanas, setCabanas] = useState<Cabana[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedCabana, setSelectedCabana] = useState<Cabana | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<BookingForm>({ room: "", guestName: "" });
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // --- Load map and cabanas from API ---
  const fetchMapAndCabanas = async () => {
    try {
      setLoading(true);
      const [mapRes, cabanasRes] = await Promise.all([
        fetch("/api/map"),
        fetch("/api/cabanas"),
      ]);
      if (!mapRes.ok || !cabanasRes.ok) throw new Error("API error");
      const mapData = await mapRes.json();
      const cabanasData = await cabanasRes.json();
      setGrid(mapData.map);
      setCabanas(cabanasData.cabanas);
      setError(null);
    } catch (e) {
      setError("Map loading error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMapAndCabanas();
  }, []);

  // --- Helpers ---
  function isCabanaCell(row: number, col: number) {
    return cabanas.find((c) => c.row === row && c.col === col);
  }

  function handleCabanaClick(row: number, col: number) {
    const cabana = cabanas.find((c) => c.row === row && c.col === col);
    if (!cabana) return;
    setSelectedCabana(cabana);
    setForm({ room: "", guestName: "" });
    setFormError(null);
    setSuccessMsg(null);
    setModalOpen(true);
  }

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCabana) return;
    setFormError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          row: selectedCabana.row,
          col: selectedCabana.col,
          room: form.room,
          guestName: form.guestName,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setFormError(
          data.error || "Booking process error. Please try again later",
        );
        return;
      }
      setSuccessMsg("Booked success!");
      setModalOpen(false);
      await fetchMapAndCabanas();
    } catch (e) {
      setFormError("Booking process error. Please try again later");
    }
  }

  return (
    <div className="App">
      <h1>Resort Map</h1>
      {error && <div className="error">{error}</div>}
      <div className="map-wrapper">
        {loading || grid.length === 0 ? (
          <div>Loading map...</div>
        ) : (
          <div
            className="map"
            style={{ backgroundImage: "url(/assets/parchmentBasic.png)" }}
          >
            {grid.map((row, ri) => (
              <div key={ri} className="map-row">
                {row.map((ch, ci) => {
                  const tile = charToTile(ch);
                  const cabana = isCabanaCell(ri, ci);
                  const isBooked = cabana?.booked;
                  return (
                    <div
                      key={ci}
                      className={`tile tile-${ch} ${cabana ? (isBooked ? "cabana-booked" : "cabana-free") : ""}`}
                      style={{ backgroundImage: `url(/assets/${tile.img})` }}
                      title={
                        tile.label +
                        (cabana ? (isBooked ? " (Booked)" : " (Free)") : "")
                      }
                      aria-label={tile.label}
                      onClick={
                        cabana ? () => handleCabanaClick(ri, ci) : undefined
                      }
                      tabIndex={cabana ? 0 : undefined}
                      role={cabana ? "button" : undefined}
                    >
                      {cabana && isBooked && (
                        <span className="cabana-status">🔒</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && selectedCabana && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>
              Booking ({selectedCabana.row}, {selectedCabana.col})
            </h2>
            {selectedCabana.booked ? (
              <div className="modal-booked">
                Cabana is booked already
                <br />
                Guest: {selectedCabana.by?.guestName} (room{" "}
                {selectedCabana.by?.room})
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit}>
                <div>
                  <label>
                    Room number:
                    <br />
                    <input
                      value={form.room}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, room: e.target.value }))
                      }
                      required
                    />
                  </label>
                </div>
                <div>
                  <label>
                    Guest's name:
                    <br />
                    <input
                      value={form.guestName}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, guestName: e.target.value }))
                      }
                      required
                    />
                  </label>
                </div>
                {formError && <div className="form-error">{formError}</div>}
                <button className="bookingButton" type="submit">
                  I'm booking
                </button>
                <button type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {successMsg && <div className="success-msg">{successMsg}</div>}

      <div className="legend">
        <h2>Legend</h2>
        <div className="legend-items">
          <div className="legend-item">
            <img src="/assets/cabana.png" alt="W" /> <span>W — Cabana</span>
          </div>
          <div className="legend-item">
            <img src="/assets/pool.png" alt="p" /> <span>p — Pool</span>
          </div>
          <div className="legend-item">
            <img src="/assets/houseChimney.png" alt="c" />{" "}
            <span>c — Chalet</span>
          </div>
          <div className="legend-item">
            <img src="/assets/arrowStraight.png" alt="#" />{" "}
            <span># — Path</span>
          </div>
          <div className="legend-item">
            <img src="/assets/parchmentBasic.png" alt="." />{" "}
            <span>. — Empty</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
