const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");
const minimist = require("minimist");
import { Request, Response } from "express";

const argv = minimist(process.argv.slice(2));
const MAP_PATH = argv.map || path.resolve(process.cwd(), "map.ascii");
const BOOKINGS_PATH =
  argv.bookings || path.resolve(process.cwd(), "bookings.json");

const app = express();
const port = argv.port || 4000;

app.use(cors());
app.use(bodyParser.json());

// --- Types ---
type Booking = { room: string; guestName: string };
type CabanaBooking = {
  row: number;
  col: number;
  booked: boolean;
  by?: Booking;
};

// --- In-memory state ---
let mapGrid: string[][] = [];
let cabanaBookings: CabanaBooking[] = [];
let guests: Booking[] = [];

function loadMap() {
  const raw = fs.readFileSync(MAP_PATH, "utf-8");
  const lines = raw
    .replace(/\r/g, "")
    .split("\n")
    .filter((l: string) => l.length > 0) as string[];
  mapGrid = lines.map((l: string) => l.slice(0, 21).padEnd(21, ".").split(""));
  cabanaBookings = [];
  for (let r = 0; r < mapGrid.length; r++) {
    const rowArr = mapGrid[r] || [];
    for (let c = 0; c < rowArr.length; c++) {
      if (rowArr[c] === "W") {
        cabanaBookings.push({ row: r, col: c, booked: false });
      }
    }
  }
}

function loadGuests() {
  guests = JSON.parse(fs.readFileSync(BOOKINGS_PATH, "utf-8"));
}

// --- API ---
// GET /api/map
app.get("/api/map", (req: Request, res: Response) => {
  res.json({
    map: mapGrid,
  });
});

// GET /api/cabanas — return list of cabans (booked/not booked)
app.get("/api/cabanas", (req: Request, res: Response) => {
  res.json({
    cabanas: cabanaBookings.map((cb) => ({
      row: cb.row,
      col: cb.col,
      booked: cb.booked,
      by: cb.booked ? cb.by : undefined,
    })),
  });
});

// POST /api/bookings — booking process
app.post("/api/bookings", (req: Request, res: Response) => {
  const { row, col, room, guestName } = req.body;
  if (
    typeof row !== "number" ||
    typeof col !== "number" ||
    typeof room !== "string" ||
    typeof guestName !== "string"
  ) {
    return res.status(400).json({ error: "Invalid request" });
  }
  const cabana = cabanaBookings.find((cb) => cb.row === row && cb.col === col);
  if (!cabana) return res.status(404).json({ error: "Cabana not found" });
  if (cabana.booked)
    return res.status(409).json({ error: "Cabana already booked" });
  const guest = guests.find(
    (g) => g.room === room && g.guestName === guestName,
  );
  if (!guest)
    return res.status(403).json({
      error: "Room number and guest name do not match any current guest",
    });
  cabana.booked = true;
  cabana.by = { room, guestName };
  return res.json({ success: true, cabana: { row, col } });
});

// --- Startup ---
loadMap();
loadGuests();

app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
  console.log(`Map: ${MAP_PATH}`);
  console.log(`Bookings: ${BOOKINGS_PATH}`);
});
