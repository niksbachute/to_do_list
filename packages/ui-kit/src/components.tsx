import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from 'react';
import './styles.css';

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function UiProvider({ children }: { children: ReactNode }) {
  return <div className="uk-provider">{children}</div>;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export function Button({ variant = 'primary', className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('uk-button', variant === 'secondary' && 'uk-button--secondary', className)}
      {...rest}
    />
  );
}

export type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

export function TextInput({ className, type = 'text', ...rest }: TextInputProps) {
  return <input type={type} className={cx('uk-input', className)} {...rest} />;
}

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('uk-card', className)} {...rest} />;
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'success' | 'danger';
}

export function Badge({ tone = 'neutral', className, ...rest }: BadgeProps) {
  return (
    <span
      className={cx('uk-badge', tone !== 'neutral' && `uk-badge--${tone}`, className)}
      {...rest}
    />
  );
}

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'vertical' | 'horizontal';
}

export function Stack({ direction = 'vertical', className, ...rest }: StackProps) {
  return <div className={cx('uk-stack', `uk-stack--${direction}`, className)} {...rest} />;
}
