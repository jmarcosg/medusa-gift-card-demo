import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http';
import { createGiftCardWorkflow } from '../../workflows/create-gift-card';

export async function GET(req: MedusaRequest, res: MedusaResponse) {
	const { result } = await createGiftCardWorkflow(req.scope).run();

	res.send(result);
}
