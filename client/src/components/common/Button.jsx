import './Button.css';

/**
 * Reusable button.
 * variant: primary | outline | ghost | danger
 * size: sm | md | lg
 * `as` lets it render as a link, e.g. <Button as={Link} to="/gallery">.
 */
export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type,
  children,
  ...rest
}) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full', className]
    .filter(Boolean)
    .join(' ');
  const buttonProps = Component === 'button' ? { type: type || 'button' } : {};

  return (
    <Component className={classes} {...buttonProps} {...rest}>
      {children}
    </Component>
  );
}
