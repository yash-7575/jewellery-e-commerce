"use client";

import { useState } from "react";
import { EnvelopeOpen, Envelope } from "@phosphor-icons/react";
import { formatDate } from "@/lib/format";
import type { ContactMessageRow } from "@/lib/supabase/types";

export default function MessageList({
  messages,
  onToggleRead,
}: {
  messages: ContactMessageRow[];
  onToggleRead: (id: string, isRead: boolean) => Promise<{ ok: boolean; message?: string }>;
}) {
  const [readState, setReadState] = useState<Record<string, boolean>>(
    Object.fromEntries(messages.map((message) => [message.id, message.is_read])),
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  if (messages.length === 0) {
    return (
      <p className="border border-dashed border-black/15 bg-white/50 px-6 py-16 text-center font-sans text-sm text-muted">
        No messages yet. Enquiries from the contact page arrive here.
      </p>
    );
  }

  const toggle = async (id: string) => {
    const next = !readState[id];
    setReadState((current) => ({ ...current, [id]: next }));
    setBusyId(id);
    const result = await onToggleRead(id, next);
    if (!result.ok) setReadState((current) => ({ ...current, [id]: !next }));
    setBusyId(null);
  };

  return (
    <ul className="space-y-3">
      {messages.map((message) => {
        const isRead = readState[message.id];
        return (
          <li
            key={message.id}
            className={`rounded-sm border p-4 sm:p-5 ${
              isRead ? "border-black/5 bg-white/50" : "border-forest/25 bg-white/80"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-sans text-sm text-ink">
                  {message.name}
                  {message.subject ? ` · ${message.subject}` : ""}
                </p>
                <p className="mt-0.5 font-sans text-xs text-muted">
                  <a
                    href={`mailto:${message.email}`}
                    className="text-forest underline underline-offset-4"
                  >
                    {message.email}
                  </a>
                  {message.phone ? ` · ${message.phone}` : ""} · {formatDate(message.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggle(message.id)}
                disabled={busyId === message.id}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/15 px-3.5 py-2 font-sans text-xs text-ink transition-colors hover:border-forest hover:text-forest disabled:opacity-50"
              >
                {isRead ? <EnvelopeOpen size={15} /> : <Envelope size={15} />}
                {isRead ? "Read" : "Mark read"}
              </button>
            </div>
            <p className="mt-3 whitespace-pre-line font-sans text-sm leading-relaxed text-ink">
              {message.message}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
