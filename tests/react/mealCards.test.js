import { describe, it, expect } from "vitest";
import { mealCardList, mealMethod, splitMethod, isMeal, DEFAULT_MEAL_CARDS } from "../../src/utils/mealCards";

describe("yemek kartı markaları (3.10.11)", () => {
  it("ayar yoksa varsayılan liste; yinelenen/boş atılır", () => {
    expect(mealCardList({})).toEqual(DEFAULT_MEAL_CARDS);
    expect(mealCardList({ mealCards: [" Multinet ", "multinet", "", "Setcard"] })).toEqual(["Multinet", "Setcard"]);
    expect(mealCardList({ mealCards: [] })).toEqual([]);
  });
  it("yöntem raporda Yemek Kartı kalır, marka ayrılır", () => {
    expect(splitMethod(mealMethod("Multinet"))).toEqual({ method: "Yemek Kartı", mealCard: "Multinet" });
    expect(splitMethod("Nakit")).toEqual({ method: "Nakit", mealCard: "" });
    expect(mealMethod("")).toBe("Yemek Kartı");
    expect(isMeal(mealMethod("Setcard"))).toBe(true);
    expect(isMeal("Kredi Kartı")).toBe(false);
  });
});
