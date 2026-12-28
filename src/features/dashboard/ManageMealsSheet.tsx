"use client";

import { useState } from "react";
import { Reorder, useDragControls } from "motion/react";
import { GripIcon } from "@/components/FeatureIcons";
import { GlassBottomSheet, GlassButton, PinIcon, PlusIcon, TrashIcon, springs } from "@/components/glass";
import { motion } from "motion/react";
import { parseMeal } from "@/features/logger/parse";
import { PORTION_OPTIONS, scaleEntry } from "@/features/logger/portion";
import type { FoodEntry, UsualMeal } from "@/features/logger/types";
import { foodGlyph } from "./glyph";
import { useFormatQty, useT } from "@/lib/i18n";

type Item = UsualMeal["items"][number];

const totalProtein = (m: UsualMeal) => Math.round(m.items.reduce((s, i) => s + i.protein, 0));
const totalCals = (m: UsualMeal) => Math.round(m.items.reduce((s, i) => s + i.calories, 0));
const mealPortion = (m: UsualMeal) => m.items[0]?.portion ?? 1;

/** Rescale every item of a meal from its 1x base. */
function scaleMeal(m: UsualMeal, mult: number): Item[] {
  return m.items.map((item) => {
    const scaled = scaleEntry({ ...item, id: "", loggedAt: "", source: "usual" }, mult);
    const { id, loggedAt, source, ...rest } = scaled;
    void id; void loggedAt; void source;
    return rest;
  });
}

function MealRow({
  meal,
  onCommit,
  onRename,
  onPortion,
  onRemove,
}: {
  meal: UsualMeal;
  onCommit: () => void;
  onRename: (name: string) => void;
  onPortion: (m: number) => void;
  onRemove: () => void;
}) {
  const t = useT();
  const controls = useDragControls();
  const portion = mealPortion(meal);
  return (
    <Reorder.Item
      value={meal}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onCommit}
      whileDrag={{ scale: 1.03, zIndex: 5 }}
      transition={springs.smooth}
      className="glass-sm relative list-none rounded-[24px] p-3"
      style={{ touchAction: "pan-y" }}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={t("Reorder {name}", { name: meal.name })}
          onPointerDown={(e) => controls.start(e)}
          className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-full text-mute outline-none focus-visible:ring-2 focus-visible:ring-protein-soft active:cursor-grabbing"
        >
          <GripIcon className="size-6" />
        </button>
        <span aria-hidden className="text-[26px]">{foodGlyph(`${meal.name} ${meal.items[0]?.name ?? ""}`)}</span>
        <div className="min-w-0 flex-1">
          <input
            value={t(meal.name)}
            onChange={(e) => onRename(e.target.value)}
            maxLength={40}
            aria-label={t("Meal name")}
            className="h-9 w-full min-w-0 bg-transparent font-round text-[17px] font-bold text-ink outline-none focus:underline focus:decoration-protein-soft focus:underline-offset-4"
          />
          <p className="truncate text-[12px] font-medium text-mute tnum">
            <span className="font-bold text-protein">{totalProtein(meal)}g</span> · {totalCals(meal)} {t("kcal")} ·{" "}
            {meal.items.map((i) => t(i.name)).join(", ")}
          </p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          aria-label={t("Unpin {name}", { name: meal.name })}
          className="grid size-11 shrink-0 place-items-center rounded-full text-flame outline-none focus-visible:ring-2 focus-visible:ring-protein-soft"
        >
          <TrashIcon className="size-5" />
        </button>
      </div>
      <div role="group" aria-label={t("Portion for {name}", { name: meal.name })} className="glass-inset mt-2 flex gap-1 rounded-full p-1">
        {PORTION_OPTIONS.map((m) => {
          const on = portion === m;
          return (
            <motion.button
              key={m}
              type="button"
              aria-pressed={on}
              whileTap={{ scale: 0.94 }}
              transition={springs.snappy}
              onClick={() => onPortion(m)}
              className={
                "h-10 flex-1 rounded-full font-round text-[15px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-protein-soft " +
                (on ? "glass-accent" : "text-mute")
              }
            >
              {m}x
            </motion.button>
          );
        })}
      </div>
    </Reorder.Item>
  );
}

/** Edit, reorder and unpin Usual Meals, and pin new ones from recent logs or by typing. */
export function ManageMealsSheet({
  open,
  onClose,
  meals,
  recent,
  onReorder,
  onUpdate,
  onRemove,
  onPin,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  meals: UsualMeal[];
  recent: FoodEntry[];
  onReorder: (ids: string[]) => void;
  onUpdate: (id: string, patch: Partial<Omit<UsualMeal, "id">>) => void;
  onRemove: (id: string) => void;
  onPin: (meal: Omit<UsualMeal, "id">) => void;
  onToast: (msg: string, tone?: "ok" | "warn") => void;
}) {
  const t = useT();
  const fq = useFormatQty();
  // Local order while dragging; committed to the store on drop.
  const [dragOrder, setDragOrder] = useState<UsualMeal[] | null>(null);
  const order = dragOrder ?? meals;
  const [text, setText] = useState("");

  const pinTyped = () => {
    const typed = text.trim();
    if (!typed) return;
    const { entries, unmatched } = parseMeal(typed, "usual");
    if (entries.length === 0) {
      onToast(t("Couldn't recognise that. Try \"2 rotis, 1 katori dal\"."), "warn");
      return;
    }
    onPin({
      name: typed.length > 28 ? entries.map((e) => e.name).join(" + ").slice(0, 28) : typed,
      items: entries.map(({ name, qty, unit, protein, calories, base, portion }) => ({ name, qty, unit, protein, calories, base, portion })),
    });
    if (unmatched.length) onToast(t("Pinned. Skipped: {items}", { items: unmatched.join(", ") }), "warn");
    setText("");
  };

  return (
    <GlassBottomSheet open={open} onClose={onClose} title={t("Usual meals")}>
      <div className="space-y-5 pb-2">
        <p className="-mt-1 text-[15px] text-mute">{t("Drag to reorder. Pinned meals log in one tap.")}</p>

        {order.length === 0 ? (
          <p className="glass-inset rounded-[22px] px-4 py-6 text-center text-[15px] text-mute">{t("Nothing pinned yet.")}</p>
        ) : (
          <Reorder.Group axis="y" values={order} onReorder={setDragOrder} className="space-y-3 p-0">
            {order.map((meal) => (
              <MealRow
                key={meal.id}
                meal={meal}
                onCommit={() => {
                  onReorder(order.map((m) => m.id));
                  setDragOrder(null);
                }}
                onRename={(name) => onUpdate(meal.id, { name })}
                onPortion={(m) => onUpdate(meal.id, { items: scaleMeal(meal, m) })}
                onRemove={() => onRemove(meal.id)}
              />
            ))}
          </Reorder.Group>
        )}

        <section aria-labelledby="pin-typed-h">
          <h3 id="pin-typed-h" className="mb-2 font-round text-[18px] font-bold track-title">{t("Add a meal")}</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pinTyped();
            }}
            className="glass-inset flex items-center gap-1 rounded-full p-1.5 pl-5"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("2 rotis, 1 katori dal, curd")}
              aria-label={t("Describe a meal to pin")}
              autoCapitalize="none"
              autoCorrect="off"
              className="h-11 min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-mute/70"
            />
            <GlassButton type="submit" variant="primary" size="icon" aria-label={t("Pin this meal")} disabled={!text.trim()} className="size-11">
              <PlusIcon className="size-5" />
            </GlassButton>
          </form>
        </section>

        {recent.length > 0 && (
          <section aria-labelledby="pin-recent-h">
            <h3 id="pin-recent-h" className="mb-2 font-round text-[18px] font-bold track-title">{t("Pin from your log")}</h3>
            <ul className="space-y-2 p-0">
              {recent.map((e) => (
                <li key={e.id} className="glass-sm flex list-none items-center gap-3 rounded-[20px] py-2 pl-4 pr-2">
                  <span aria-hidden className="text-[22px]">{foodGlyph(e.name)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-round text-[15px] font-bold">{t(e.name)}</p>
                    <p className="text-[12px] font-medium text-mute tnum">
                      {fq(e.qty, e.unit)} · <span className="font-bold text-protein">{Math.round(e.protein)}g</span>
                    </p>
                  </div>
                  <GlassButton
                    size="sm"
                    aria-label={t("Pin {name}", { name: e.name })}
                    onClick={() => {
                      const { name, qty, unit, protein, calories, base, portion } = e;
                      onPin({ name, items: [{ name, qty, unit, protein, calories, base, portion }] });
                    }}
                  >
                    <PinIcon className="size-4" /> {t("Pin")}
                  </GlassButton>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </GlassBottomSheet>
  );
}
