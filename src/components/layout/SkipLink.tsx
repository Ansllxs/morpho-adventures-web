type SkipLinkProps = {
  label: string
}

export function SkipLink({ label }: SkipLinkProps) {
  return (
    <a
      href="#main-content"
      className="fixed top-4 left-4 z-50 -translate-y-[150%] bg-forest px-4 py-3 text-sm text-ivory no-underline focus:translate-y-0"
    >
      {label}
    </a>
  )
}
