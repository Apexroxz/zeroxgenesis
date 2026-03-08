export default function Footer() {
  return (
    <footer className="hidden md:block relative z-[1] border-t border-border bg-card/50 mt-auto">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-4 md:px-7 py-5">
        <span className="font-mono text-[10px] text-muted-foreground tracking-wider">
          © {new Date().getFullYear()} 0xGenesis. All rights reserved.
        </span>
        <div className="flex items-center gap-4">
          <a
            href="/terms.html"
            className="font-mono text-[10px] text-muted-foreground tracking-wider hover:text-primary transition-colors no-underline"
          >
            Terms of Service
          </a>
          <span className="text-border">|</span>
          <a
            href="/privacy.html"
            className="font-mono text-[10px] text-muted-foreground tracking-wider hover:text-primary transition-colors no-underline"
          >
            Privacy Policy
          </a>
        </div>
      </div>
    </footer>
  );
}
