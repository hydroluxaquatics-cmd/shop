interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function BrandLogo({ variant = 'light', className = 'h-10 w-auto' }: BrandLogoProps) {
  const logoSrc =
    variant === 'dark'
      ? '/assets/aistudio/hydrolux_logo_white_transparent.png'
      : '/assets/aistudio/hydrolux_logo_transparent.png';

  return (
    <span className={`inline-flex items-center justify-center shrink-0 bg-transparent ${className}`}>
      <img
        src={logoSrc}
        alt="HydroLux"
        className="h-full w-auto object-contain select-none bg-transparent"
      />
    </span>
  );
}
