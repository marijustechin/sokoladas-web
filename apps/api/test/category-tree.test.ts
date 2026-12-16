import { describe, expect, it } from "vitest";
import {
  buildCategoryTree,
  orderCategories,
  wouldCreateCategoryCycle,
} from "../src/catalog/category-tree";

const categories = [
  { id: "root", slug: "root", name: "Šaknis", parentId: null, position: 1, isActive: true },
  { id: "child", slug: "child", name: "Vaikas", parentId: "root", position: 1, isActive: true },
  { id: "grandchild", slug: "grandchild", name: "Anūkas", parentId: "child", position: 1, isActive: true },
  { id: "disabled", slug: "disabled", name: "Išjungta", parentId: "root", position: 2, isActive: false },
  { id: "disabled-child", slug: "disabled-child", name: "Išjungtos vaikas", parentId: "disabled", position: 1, isActive: true },
  { id: "other", slug: "other", name: "Kita", parentId: null, position: 2, isActive: true },
];

describe("kategorijų hierarchija", () => {
  it("tvarko kategorijas tėvas prieš vaikus ir priskiria gylį", () => {
    const ordered = orderCategories(categories);
    const ids = ordered.map((category) => category.id);
    expect(ids.indexOf("root")).toBeLessThan(ids.indexOf("child"));
    expect(ids.indexOf("child")).toBeLessThan(ids.indexOf("grandchild"));
    expect(ordered.find((category) => category.id === "grandchild")?.depth).toBe(2);
  });

  it("paslepia neaktyvią kategoriją ir jos palikuonis", () => {
    const tree = buildCategoryTree(categories);
    expect(tree.visibleIds.has("root")).toBe(true);
    expect(tree.visibleIds.has("child")).toBe(true);
    expect(tree.visibleIds.has("grandchild")).toBe(true);
    expect(tree.visibleIds.has("disabled")).toBe(false);
    expect(tree.visibleIds.has("disabled-child")).toBe(false);
  });

  it("tėvinės kategorijos palikuonys apima visą gylį", () => {
    const tree = buildCategoryTree(categories);
    expect([...tree.descendants("root")].sort()).toEqual(
      ["child", "grandchild", "root"].sort(),
    );
    expect([...tree.descendants("child")].sort()).toEqual(["child", "grandchild"].sort());
    expect(tree.descendants("disabled").size).toBe(0);
  });

  it("aptinka ciklinę priklausomybę", () => {
    expect(wouldCreateCategoryCycle(categories, "root", "root")).toBe(true);
    expect(wouldCreateCategoryCycle(categories, "root", "grandchild")).toBe(true);
    expect(wouldCreateCategoryCycle(categories, "child", "other")).toBe(false);
    expect(wouldCreateCategoryCycle(categories, "root", null)).toBe(false);
  });
});
