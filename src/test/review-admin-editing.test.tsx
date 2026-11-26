import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/admin.reviews";

const mocks = vi.hoisted(() => ({ update: vi.fn(), invalidate: vi.fn(), single: vi.fn() }));
vi.mock("@/lib/data", () => ({
  useReviews: () => ({ data: [{ id: "review-1", name: "Client test", city: "Rabat", product_id: "product-1", rating: 5, title: "Titre", body: "Texte original", approved: false, created_at: "2026-11-03", photos: [{ url: "https://example.com/original.jpg" }] }] }),
  useProducts: () => ({ data: [] }),
  useInvalidate: () => mocks.invalidate,
  db: { from: () => ({ update: (value: unknown) => { mocks.update(value); return { eq: () => ({ select: () => ({ single: mocks.single }) }) }; } }) },
}));
vi.mock("@/components/site/ProductCard", () => ({ StarRow: () => null }));
vi.mock("@/components/admin/fields", () => ({ MediaUploader: ({ onChange, onBusyChange }: { onChange: (photos: { url: string; type: string }[]) => void; onBusyChange: (busy: boolean) => void }) => <>
  <button type="button" onClick={() => onChange([{ url: "https://example.com/new.jpg", type: "image" }])}>Replace photo</button>
  <button type="button" onClick={() => onChange([])}>Remove photos</button>
  <button type="button" onClick={() => onBusyChange(true)}>Start upload</button>
</> }));
beforeEach(() => { vi.clearAllMocks(); mocks.single.mockResolvedValue({ data: { id: "review-1" }, error: null }); });
afterEach(cleanup);
function openEditor() {
  const Component = Route.options.component;
  if (!Component) throw new Error("Review admin component missing");
  render(<Component />);
  fireEvent.click(screen.getByRole("button", { name: "Modifier l’avis de Client test" }));
}
describe("admin review editing", () => {
  it("saves edited text and replacement photos together without changing approval", async () => {
    openEditor();
    fireEvent.change(screen.getByLabelText("Avis"), { target: { value: "Texte corrigé" } });
    fireEvent.click(screen.getByText("Replace photo"));
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith({ name: "Client test", city: "Rabat", title: "Titre", body: "Texte corrigé", rating: 5, created_at: "2026-11-03", photos: [{ url: "https://example.com/new.jpg" }] }));
    await waitFor(() => expect(mocks.invalidate).toHaveBeenCalledWith("reviews"));
  });
  it("persists removal of all photos", async () => {
    openEditor();
    fireEvent.click(screen.getByText("Remove photos"));
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ photos: [] })));
  });
  it("prevents saving before photo uploads complete", () => {
    openEditor();
    fireEvent.click(screen.getByText("Start upload"));
    expect(screen.getByRole("button", { name: "Téléversement…" })).toBeDisabled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
});