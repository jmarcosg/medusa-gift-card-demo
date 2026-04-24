import { type SubscriberConfig, type SubscriberArgs } from '@medusajs/framework';
import { createGiftCardWorkflow } from '../workflows/create-gift-card';

export default async function handleOrderCreated({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
	const { result } = await createGiftCardWorkflow(container).run();

	console.log(result);
}

export const config: SubscriberConfig = {
	event: 'order.created',
};
