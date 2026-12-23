"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export default function ProductInformationTabs({
  tabs,
}: {
  tabs: { id: string; label: string; content: ReactNode }[];
}) {
  const id = useId();
  const [selection, setSelection] = useState(tabs[0]?.id);
  const selected = tabs.some((tab) => tab.id === selection)
    ? selection
    : tabs[0]?.id;
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const target = tabs[next].id;
    setSelection(target);
    buttons.current.get(target)?.focus();
  }

  return (
    <div className="min-w-0 space-y-4">
      <div
        role="tablist"
        aria-labelledby="detalles-producto-titulo"
        className="flex flex-wrap gap-2"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              if (element) buttons.current.set(tab.id, element);
              else buttons.current.delete(tab.id);
            }}
            id={`${id}-tab-${tab.id}`}
            role="tab"
            type="button"
            aria-controls={`${id}-panel-${tab.id}`}
            aria-selected={selected === tab.id}
            tabIndex={selected === tab.id ? 0 : -1}
            onClick={() => setSelection(tab.id)}
            onKeyDown={(event) => onTabKey(event, index)}
            className="min-h-11 max-w-full rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-sm font-semibold wrap-anywhere text-zinc-700 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 aria-selected:border-zinc-900 aria-selected:bg-zinc-900 aria-selected:text-white sm:px-4"
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`${id}-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tab.id}`}
          tabIndex={0}
          hidden={selected !== tab.id}
          className="min-w-0 rounded-xl border border-zinc-200 bg-zinc-50 px-4 pt-3 pb-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 sm:px-7 sm:pb-7"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
