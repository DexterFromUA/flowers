import { DeliveryChoices, type DeliveryChoiceProps } from '../DeliveryChoices';
export function DeliveryTimePicker(props: DeliveryChoiceProps) {
  return <DeliveryChoices {...props} variant="time" />;
}
