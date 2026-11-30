import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { CONTACT_MODULE } from "../../../modules/contact";
import type ContactModuleService from "../../../modules/contact/service";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE);
  const [messages, count] = await contactService.listAndCountContactMessages(
    {},
    { order: { created_at: "DESC" } },
  );

  res.json({ contact_messages: messages, count });
}
