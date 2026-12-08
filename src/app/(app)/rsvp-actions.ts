"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentMember, requireOrganizer } from "@/lib/dal";
import { canRsvp, guestKey, rsvpDeadlineFor } from "@/lib/rsvp";
import { rsvpSettings } from "@/lib/this-thursday";
import { nyToday } from "@/lib/thursdays";

const input = z.object({
  eventId: z.string().min(1).max(64),
  answer: z.enum(["YES", "NO"]),
});

export type RsvpResult = { ok: true } | { ok: false; error: string };

/** A member's own Yes/No for a Thursday (one per member; changing overwrites). */
export async function setRsvp(formData: FormData): Promise<RsvpResult> {
  const member = await getCurrentMember();
  const parsed = input.safeParse({
    eventId: formData.get("eventId"),
    answer: formData.get("answer"),
  });
  if (!parsed.success)
    return { ok: false, error: "That RSVP didn't make sense. Please try again." };

  const now = new Date();
  const [event, settings] = await Promise.all([
    db.breakfastEvent.findUnique({
      where: { id: parsed.data.eventId },
      select: { id: true, date: true, status: true, rsvpDeadline: true },
    }),
    rsvpSettings(),
  ]);
  if (!event) return { ok: false, error: "That Thursday doesn't exist anymore." };

  const check = canRsvp(event, rsvpDeadlineFor(event, settings), {
    now,
    today: nyToday(now),
    isOrganizer: member.isOrganizer,
  });
  if (!check.ok) {
    return {
      ok: false,
      error:
        check.reason === "closed"
          ? "RSVPs are closed for this Thursday. You can still order as a walk-in."
          : "There's no breakfast to RSVP for that Thursday.",
    };
  }

  await db.rsvp.upsert({
    where: { eventId_memberId: { eventId: event.id, memberId: member.id } },
    update: { answer: parsed.data.answer },
    create: { eventId: event.id, memberId: member.id, answer: parsed.data.answer },
  });
  revalidatePath("/");
  revalidatePath("/schedule");
  return { ok: true };
}

const guestInput = z.object({
  eventId: z.string().min(1).max(64),
  name: z
    .string()
    .trim()
    .min(1, "Type the guest's name.")
    .max(80, "Keep the name under 80 characters."),
});

/**
 * Organizer only (open-questions #58): write in a Yes for a visitor who can't use the app
 * (e.g. a client coming in on Thursday). Allowed after the RSVP deadline, like her own RSVP.
 */
export async function addGuestRsvp(formData: FormData): Promise<RsvpResult> {
  const organizer = await requireOrganizer();
  const parsed = guestInput.safeParse({
    eventId: formData.get("eventId"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the guest's name." };
  }
  const name = parsed.data.name.replace(/\s+/g, " ");

  const now = new Date();
  const [event, settings] = await Promise.all([
    db.breakfastEvent.findUnique({
      where: { id: parsed.data.eventId },
      select: {
        id: true,
        date: true,
        status: true,
        rsvpDeadline: true,
        rsvps: { where: { memberId: null }, select: { guestName: true } },
      },
    }),
    rsvpSettings(),
  ]);
  if (!event) return { ok: false, error: "That Thursday doesn't exist anymore." };
  const check = canRsvp(event, rsvpDeadlineFor(event, settings), {
    now,
    today: nyToday(now),
    isOrganizer: true,
  });
  if (!check.ok) return { ok: false, error: "There's no breakfast to RSVP for that Thursday." };
  if (event.rsvps.some((r) => r.guestName && guestKey(r.guestName) === guestKey(name))) {
    return { ok: false, error: `${name} is already on the list.` };
  }

  await db.rsvp.create({
    data: { eventId: event.id, guestName: name, answer: "YES", enteredById: organizer.id },
  });
  revalidatePath("/");
  revalidatePath("/schedule");
  return { ok: true };
}

/** Organizer only: take a written-in guest off the list (members' RSVPs are untouched). */
export async function removeGuestRsvp(formData: FormData): Promise<RsvpResult> {
  await requireOrganizer();
  const rsvpId = z.string().min(1).max(64).safeParse(formData.get("rsvpId"));
  if (!rsvpId.success) return { ok: false, error: "That guest didn't make sense." };
  const removed = await db.rsvp.deleteMany({
    where: { id: rsvpId.data, memberId: null, event: { status: { notIn: ["COMPLETED"] } } },
  });
  if (removed.count === 0) return { ok: false, error: "That guest is already gone." };
  revalidatePath("/");
  revalidatePath("/schedule");
  return { ok: true };
}
