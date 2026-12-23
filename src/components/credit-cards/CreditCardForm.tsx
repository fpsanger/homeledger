"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { SheetFooter } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { CARD_COLORS, type CreditCardItem, type LoyaltyProgramOption } from "./creditCard.types";

type ClosureType = CreditCardItem["closureType"];

type Props = {
  card?: CreditCardItem;
  loyaltyPrograms: LoyaltyProgramOption[];
  onSaved: () => void;
  onCancel: () => void;
};

type Fields = {
  name: string;
  closureType: ClosureType;
  fixedClosureDay: string;
  fixedClosurePreviousMonth: boolean;
  dueDayOfMonth: string;
  closureNextMonth: boolean;
  color: string;
  loyaltyProgramId: string;
  pointsPerDollar: string;
};

const CLOSURE_OPTIONS: { value: ClosureType; label: string }[] = [
  { value: "FIXED", label: "Fixo" },
  { value: "VARIABLE", label: "Variável" },
];

function initialFields(card: CreditCardItem | undefined): Fields {
  return {
    name: card?.name ?? "",
    closureType: card?.closureType ?? "FIXED",
    fixedClosureDay: String(card?.fixedClosureDay ?? ""),
    fixedClosurePreviousMonth: card?.fixedClosurePreviousMonth ?? false,
    dueDayOfMonth: String(card?.dueDayOfMonth ?? ""),
    closureNextMonth: card?.closureNextMonth ?? false,
    color: card?.color ?? CARD_COLORS[0].value,
    loyaltyProgramId: card?.loyaltyProgramId ?? "",
    pointsPerDollar:
      card?.pointsPerDollar == null ? "" : String(card.pointsPerDollar).replace(".", ","),
  };
}

function parsePoints(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return Number(trimmed.replace(",", "."));
}

function buildCreditCardPayload(fields: Fields) {
  const isFixed = fields.closureType === "FIXED";
  const loyaltyProgramId = fields.loyaltyProgramId || null;
  return {
    name: fields.name,
    closureType: fields.closureType,
    fixedClosureDay: isFixed ? parseInt(fields.fixedClosureDay, 10) : null,
    fixedClosurePreviousMonth: isFixed ? fields.fixedClosurePreviousMonth : false,
    dueDayOfMonth: parseInt(fields.dueDayOfMonth, 10),
    closureNextMonth: isFixed ? fields.closureNextMonth : false,
    color: fields.color,
    loyaltyProgramId,
    pointsPerDollar: loyaltyProgramId ? parsePoints(fields.pointsPerDollar) : null,
  };
}

/** Create or edit a credit card inside a Sheet: closing rules, card color and loyalty program. */
export function CreditCardForm({ card, loyaltyPrograms, onSaved, onCancel }: Props) {
  const [fields, setFields] = useState(() => initialFields(card));
  const [loading, setLoading] = useState(false);
  const set = <K extends keyof Fields>(key: K, value: Fields[K]) =>
    setFields((f) => ({ ...f, [key]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(card ? `/api/credit-cards/${card.id}` : "/api/credit-cards", {
      method: card ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildCreditCardPayload(fields)),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Falha ao salvar cartão.");
      return;
    }
    toast.success(card ? "Cartão atualizado." : "Cartão criado com sucesso.");
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cc-name">Nome do cartão</Label>
        <Input
          id="cc-name"
          value={fields.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="ex: Nubank"
          required
        />
      </div>
      <ClosureFields fields={fields} set={set} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cc-due-day">Dia de vencimento</Label>
        <Input
          id="cc-due-day"
          type="number"
          min="1"
          max="31"
          value={fields.dueDayOfMonth}
          onChange={(e) => set("dueDayOfMonth", e.target.value)}
          required
        />
      </div>
      <ColorField name={fields.name} color={fields.color} onChange={(c) => set("color", c)} />
      <LoyaltyFields fields={fields} set={set} programs={loyaltyPrograms} />
      <SheetFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="hidden sm:inline-flex"
        >
          Cancelar
        </Button>
        <span className="hidden flex-1 sm:block" />
        <Button type="submit" disabled={loading} className="h-11 flex-1 sm:h-9 sm:flex-none">
          {loading ? "Salvando…" : "Salvar"}
        </Button>
      </SheetFooter>
    </form>
  );
}

type FieldSetter = <K extends keyof Fields>(key: K, value: Fields[K]) => void;

function ClosureFields({ fields, set }: { fields: Fields; set: FieldSetter }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Fechamento</span>
        <SegmentedControl
          label="Tipo de fechamento"
          options={CLOSURE_OPTIONS}
          value={fields.closureType}
          onChange={(v) => set("closureType", v)}
        />
        {fields.closureType === "VARIABLE" && (
          <p className="text-xs text-muted-foreground">Você escolhe a fatura em cada compra.</p>
        )}
      </div>
      {fields.closureType === "FIXED" && (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cc-closure-day">Dia de fechamento</Label>
            <Input
              id="cc-closure-day"
              type="number"
              min="1"
              max="31"
              value={fields.fixedClosureDay}
              onChange={(e) => set("fixedClosureDay", e.target.value)}
              required
            />
          </div>
          <Checkbox
            id="cc-fixed-prev-month"
            checked={fields.fixedClosurePreviousMonth}
            onChange={(v) => set("fixedClosurePreviousMonth", v)}
            label="Fecha no mês anterior ao vencimento"
          />
          <Checkbox
            id="cc-closure-next-month"
            checked={fields.closureNextMonth}
            onChange={(v) => set("closureNextMonth", v)}
            label="Fecha no mês seguinte à compra"
          />
        </>
      )}
    </div>
  );
}

function Checkbox({
  id,
  checked,
  onChange,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-primary"
      />
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
    </div>
  );
}

function ColorField({
  name,
  color,
  onChange,
}: {
  name: string;
  color: string;
  onChange: (color: string) => void;
}) {
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
      <legend className="mb-1.5 text-sm font-medium">Cor</legend>
      <div
        aria-hidden="true"
        className="flex h-12 items-center rounded-lg px-4 text-sm font-semibold text-white"
        style={{ backgroundColor: color }}
      >
        <span className="truncate">{name || "Nome do cartão"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {CARD_COLORS.map((c) => (
          <label key={c.value} title={c.label} className="cursor-pointer">
            <input
              type="radio"
              name="cc-color"
              value={c.value}
              checked={color === c.value}
              onChange={() => onChange(c.value)}
              aria-label={c.label}
              className="peer sr-only"
            />
            <span
              className={cn(
                "block h-8 w-8 rounded-full ring-offset-2 ring-offset-background transition-shadow",
                "peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
              )}
              style={{ backgroundColor: c.value }}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function LoyaltyFields({
  fields,
  set,
  programs,
}: {
  fields: Fields;
  set: FieldSetter;
  programs: LoyaltyProgramOption[];
}) {
  const hasProgram = fields.loyaltyProgramId !== "";
  return (
    <div className="grid grid-cols-[1fr_8rem] gap-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="cc-loyalty">Programa de milhas</Label>
        <Select
          id="cc-loyalty"
          value={fields.loyaltyProgramId}
          onChange={(e) => set("loyaltyProgramId", e.target.value)}
        >
          <option value="">Nenhum</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cc-points">Pontos por US$</Label>
        <Input
          id="cc-points"
          inputMode="decimal"
          value={hasProgram ? fields.pointsPerDollar : ""}
          onChange={(e) => set("pointsPerDollar", e.target.value)}
          disabled={!hasProgram}
          placeholder="ex: 2,2"
          pattern="[0-9]+([,.][0-9]{1,2})?"
          className="tabular-nums"
        />
      </div>
    </div>
  );
}
