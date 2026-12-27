import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { billBreakdown, selectionAmount, applyItemPayment, moveLine, unpaidQty } from "../../src/utils/people";

// 3.10.6: ürün seçerek ödeme + kişi şeridinden kişi ödemesi.
const table = () => ({
  id: "t1", name: "Masa 1", discount: 0, paidAmount: 0,
  people: [{ id: "m", name: "Mahmut", paidAmount: 0 }, { id: "a", name: "Ayşe", paidAmount: 0 }],
  items: [
    { id: "l1", productId: "p1", name: "Latte", price: 100, qty: 2, personId: "m" },
    { id: "l2", productId: "p2", name: "Çay", price: 20, qty: 3, personId: "a" },
    { id: "l3", productId: "p3", name: "Tost", price: 60, qty: 1 }
  ]
});

describe("ürün seçerek ödeme (saf)", () => {
  it("kişiye yazılı satır da seçilebilir; tutar seçilen adetlerin toplamı", () => {
    const t = table();
    const s = selectionAmount(t, { l1: 1, l2: 2 });
    expect(s.amount).toBe(140);
    expect(s.count).toBe(3);
    expect(s.closes).toBe(false);
  });

  it("seçim ödenmemiş adetle sınırlı; indirim orantılı düşer", () => {
    const t = { ...table(), discount: 26 }; // brüt 320 → oran %8,125
    expect(selectionAmount(t, { l1: 9 }).count).toBe(2);
    expect(selectionAmount(t, { l3: 1 }).amount).toBe(55.13);
  });

  it("ödeme satırlara paidQty yazar; kişi borcu ödenen ürün kadar azalır, kalan tutarlı", () => {
    let t = applyItemPayment(table(), { l1: 1 }, 100);
    expect(t.items[0].paidQty).toBe(1);
    expect(unpaidQty(t.items[0])).toBe(1);
    const b = billBreakdown(t, { shareCommon: false });
    expect(b.people.find((p) => p.id === "m").due).toBe(100);
    expect(b.remaining).toBe(220);
    expect(b.people.reduce((s, p) => s + p.due, 0) + b.common.due).toBe(220);
    // aynı satır ikinci kez tamamı seçilemez
    expect(selectionAmount(t, { l1: 2 }).count).toBe(1);
  });

  it("kalanın tamamı seçilince closes (masa kapanır), tutar = kalan", () => {
    const t = applyItemPayment(table(), { l1: 1 }, 100);
    const all = selectionAmount(t, { l1: 1, l2: 3, l3: 1 });
    expect(all.closes).toBe(true);
    expect(all.amount).toBe(220);
  });

  it("satır kişiye taşınırken ödenmemiş adet taşınır, ödenmiş kalır", () => {
    const t = applyItemPayment(table(), { l1: 1 }, 100);
    const items = moveLine(t.items, "l1", "a", 1, () => "new");
    const kept = items.find((i) => i.id === "l1");
    const moved = items.find((i) => i.id === "new");
    expect(kept.paidQty).toBe(1);
    expect(moved.paidQty).toBeUndefined();
    expect(moved.personId).toBe("a");
  });
});

let ctx = {};
vi.mock("../../src/context/PosContext", () => ({ usePos: () => ctx }));
import { MemoryRouter } from "react-router-dom";
import { ItemSplit, PersonPaySheet } from "../../src/ui/PaySheet";

describe("ödeme arayüzü", () => {
  it("ItemSplit: kişi hızlı seçimi o kişinin ürünlerini seçer ve ödemeyi gönderir", () => {
    const onPay = vi.fn(() => "partial");
    render(<ItemSplit table={table()} method="Nakit" setMethod={vi.fn()} onPay={onPay} />);
    fireEvent.click(screen.getByRole("button", { name: "Mahmut" }));
    const btn = screen.getByRole("button", { name: /Seçilenleri al · 2 ürün/ });
    expect(btn.textContent).toMatch(/200/);
    fireEvent.click(btn);
    expect(onPay).toHaveBeenCalledWith({ l1: 2 });
  });

  it("ItemSplit: aynı üründen 3 adet 3 ayrı satır; biri seçilince yalnızca 1 adet ödenir", () => {
    const onPay = vi.fn(() => "partial");
    render(<ItemSplit table={table()} method="Nakit" setMethod={vi.fn()} onPay={onPay} />);
    const teas = screen.getAllByRole("button", { name: /^Çay \(\d\/3\)$/ });
    expect(teas).toHaveLength(3);
    fireEvent.click(teas[1]);
    fireEvent.click(screen.getByRole("button", { name: /Seçilenleri al · 1 ürün/ }));
    expect(onPay).toHaveBeenCalledWith({ l2: 1 });
  });

  it("PersonPaySheet: yalnızca kişinin kendi ürünlerini (ortak yok) tek düğmeyle alır", () => {
    ctx = { handleItemPayment: vi.fn(() => "partial") };
    const onClose = vi.fn();
    render(<MemoryRouter><PersonPaySheet table={table()} personId="a" onClose={onClose} /></MemoryRouter>);
    const btn = screen.getByRole("button", { name: /Ayşe ödesin/ });
    expect(btn.textContent).toMatch(/60/); // 3× Çay; ortak Tost (60) dahil değil
    fireEvent.click(btn);
    expect(ctx.handleItemPayment).toHaveBeenCalledWith({ l2: 3 }, "Kredi Kartı");
    expect(onClose).toHaveBeenCalled();
  });
});
