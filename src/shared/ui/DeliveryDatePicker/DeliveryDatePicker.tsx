import { DeliveryChoices, type DeliveryChoiceProps } from '../DeliveryChoices';
export function DeliveryDatePicker(props: DeliveryChoiceProps) {
  return <DeliveryChoices {...props} variant="date" />;
}
