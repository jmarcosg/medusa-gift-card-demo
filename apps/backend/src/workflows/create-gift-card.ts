import { createWorkflow, WorkflowResponse } from '@medusajs/framework/workflows-sdk';
import {
	createGiftCardsWorkflow,
	CreateGiftCardsWorkflowInput,
} from '@medusajs/loyalty-plugin/workflows';

export type CreateGiftCardWorkflowInput = CreateGiftCardsWorkflowInput[number];

export const createGiftCardWorkflow = createWorkflow(
	'create-gift-card',
	(input: CreateGiftCardWorkflowInput) => {
		const giftCards = createGiftCardsWorkflow.runAsStep({
			input: [input],
		});

		return new WorkflowResponse({ giftCard: giftCards[0] });
	}
);
