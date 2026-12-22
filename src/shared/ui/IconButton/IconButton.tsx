import { Button, type ButtonProps } from '../Button';

export type IconButtonProps = Omit<ButtonProps, 'iconOnly' | 'aria-label'> & {
  'aria-label': string;
};

export function IconButton({ variant = 'outline', ...props }: IconButtonProps) {
  return <Button {...props} variant={variant} iconOnly />;
}
