/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Sheet } from "@/components/ui/sheet";

describe("Sheet", () => {
  it("renders nothing while closed", () => {
    render(
      <Sheet open={false} onClose={jest.fn()} title="Nova transação">
        corpo
      </Sheet>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is a labelled modal dialog", () => {
    render(
      <Sheet open onClose={jest.fn()} title="Nova transação">
        corpo
      </Sheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "Nova transação" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("heading", { name: "Nova transação" })).toBeInTheDocument();
  });

  it("closes on Escape, the close button and the backdrop", () => {
    const onClose = jest.fn();
    render(
      <Sheet open onClose={onClose} title="Nova transação">
        corpo
      </Sheet>,
    );
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByTestId("sheet-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});

describe("SegmentedControl", () => {
  it("marks the selected option and reports changes", () => {
    const onChange = jest.fn();
    render(
      <SegmentedControl
        label="Tipo"
        value="b"
        onChange={onChange}
        options={[
          { value: "a", label: "Despesa" },
          { value: "b", label: "Receita" },
        ]}
      />,
    );
    expect(screen.getByRole("group", { name: "Tipo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Receita" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Despesa" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    fireEvent.click(screen.getByRole("button", { name: "Despesa" }));
    expect(onChange).toHaveBeenCalledWith("a");
  });
});
