import { cn } from "@/lib/cn";

export interface BracketButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  muted?: boolean;
  className?: string;
}

export function BracketButton({
  children,
  onClick,
  muted = false,
  className,
}: BracketButtonProps) {
  return (
    <div className="hero-cta-bracket">
      <div className="hero-cta-bracket-inner">
        <button
          type="button"
          onClick={onClick}
          className={cn(
            "btn-hero-rect",
            muted && "btn-hero-rect-muted",
            className,
          )}
        >
          {children}
        </button>
      </div>
    </div>
  );
}

