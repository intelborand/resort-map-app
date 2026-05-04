import { describe, it, expect } from "vitest";
import { charToTile } from "./App";

describe("charToTile", () => {
  it("returns correct tile for cabana", () => {
    expect(charToTile("W")).toEqual({ img: "cabana.png", label: "Cabana (W)" });
  });
  it("returns correct tile for pool", () => {
    expect(charToTile("p")).toEqual({ img: "pool.png", label: "Pool (p)" });
  });
  it("returns correct tile for chalet", () => {
    expect(charToTile("c")).toEqual({
      img: "houseChimney.png",
      label: "Chalet (c)",
    });
  });
  it("returns correct tile for path", () => {
    expect(charToTile("#")).toEqual({
      img: "arrowStraight.png",
      label: "Path (#)",
    });
  });
  it("returns correct tile for empty", () => {
    expect(charToTile(".")).toEqual({ img: "", label: "Empty (.)" });
  });
  it("returns correct tile for unknown", () => {
    expect(charToTile("X")).toEqual({ img: "", label: "Empty (.)" });
  });
  it("returns correct tile for lower-case cabana (should be empty)", () => {
    expect(charToTile("w")).toEqual({ img: "", label: "Empty (.)" });
  });
  it("returns correct tile for space (should be empty)", () => {
    expect(charToTile(" ")).toEqual({ img: "", label: "Empty (.)" });
  });
  it("returns correct tile for number (should be empty)", () => {
    expect(charToTile("1")).toEqual({ img: "", label: "Empty (.)" });
  });
  it("returns correct tile for special character (should be empty)", () => {
    expect(charToTile("@")).toEqual({ img: "", label: "Empty (.)" });
  });
});
