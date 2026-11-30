import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { CONTACT_MODULE } from "../../../modules/contact";
import type ContactModuleService from "../../../modules/contact/service";

interface ContactBody {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

export async function POST(req: MedusaRequest<ContactBody>, res: MedusaResponse) {
  const body = req.body ?? {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    res.status(400).json({ message: "Name, email, and message are required." });
    return;
  }

  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE);
  const created = await contactService.createContactMessages({
    name,
    email,
    phone: typeof body.phone === "string" ? body.phone.trim() || null : null,
    subject: typeof body.subject === "string" ? body.subject.trim() || null : null,
    message,
    is_read: false,
  });

  res.status(201).json({ contact_message: created });
}
