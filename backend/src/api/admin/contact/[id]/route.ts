import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { CONTACT_MODULE } from "../../../../modules/contact";
import type ContactModuleService from "../../../../modules/contact/service";

interface PatchBody {
  is_read?: boolean;
}

export async function PATCH(req: MedusaRequest<PatchBody>, res: MedusaResponse) {
  const { id } = req.params;
  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE);

  const updated = await contactService.updateContactMessages({
    id,
    is_read: Boolean(req.body?.is_read),
  });

  res.json({ contact_message: updated });
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params;
  const contactService: ContactModuleService = req.scope.resolve(CONTACT_MODULE);

  await contactService.deleteContactMessages(id);
  res.status(200).json({ id, deleted: true });
}
