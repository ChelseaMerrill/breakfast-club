"use client";

import { useRef, useState, useTransition } from "react";
import { addGuestRsvp, removeGuestRsvp } from "@/app/(app)/rsvp-actions";

const field = "rounded-[14px] border-[3px] border-border bg-white p-2.5 text-sm text-foreground";

/**
 * Organizer only (open-questions #58): write in visitors who can't use the app so they count
 * in the headcount, and take them off again.
 */
export function GuestRsvps({
  eventId,
  guests,
}: {
  eventId: string;
  guests: { id: string; name: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  function add(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await addGuestRsvp(formData);
      if (result.ok) form.current?.reset();
      else setError(result.error);
    });
  }

  function remove(rsvpId: string) {
    setError(null);
    startTransition(async () => {
      const data = new FormData();
      data.set("rsvpId", rsvpId);
      const result = await removeGuestRsvp(data);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div
      aria-label="Guests"
      className="flex flex-col gap-2 rounded-[14px] border-2 border-dashed border-border px-3 py-2.5"
    >
      <p className="text-[13px] font-bold uppercase">Guests coming</p>
      {guests.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {guests.map((g) => (
            <li
              key={g.id}
              className="flex items-center gap-1 rounded-full border-2 border-border bg-secondary py-0.5 pr-1 pl-3 text-[13px] font-bold"
            >
              {g.name}
              <button
                type="button"
                onClick={() => remove(g.id)}
                disabled={pending}
                aria-label={`Remove ${g.name}`}
                className="cursor-pointer rounded-full px-1.5 leading-none hover:bg-card disabled:cursor-wait"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <form ref={form} action={add} className="flex flex-wrap gap-2">
        <input type="hidden" name="eventId" value={eventId} />
        <input
          name="name"
          placeholder="Visitor's name, e.g. Client – Acme"
          aria-label="Guest name"
          autoComplete="off"
          maxLength={80}
          required
          className={`${field} min-w-[180px] flex-1`}
        />
        <button
          type="submit"
          disabled={pending}
          className="cursor-pointer rounded-full border-[3px] border-border bg-secondary px-5 py-2 text-[13px] font-bold uppercase shadow-chunky-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Saving…" : "+ Add guest"}
        </button>
      </form>
      {error && (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
