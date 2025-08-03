import { InteractionEvent } from 'common/event-type';

export class EventMessage {
  type: InteractionEvent;

  cardBrand: string;

  isEmpty: boolean;
}
