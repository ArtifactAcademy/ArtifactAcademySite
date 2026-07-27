import { cn } from '../../lib/cn'

export type ArtifactAcademyLogoProps = {
  variant?: 'mark' | 'horizontal'
  theme?: 'light' | 'dark' | 'currentColor'
  size?: number | string
  className?: string
  priority?: boolean
  decorative?: boolean
  label?: string
}

const themeColors = {
  light: '#F4F3EF',
  dark: '#090909',
  currentColor: 'currentColor',
} as const

function toCssSize(size: number | string) {
  return typeof size === 'number' ? `${size}px` : size
}

function KeystoneMark({
  color,
  decorative,
  label,
  size,
}: {
  color: string
  decorative: boolean
  label: string
  size: string
}) {
  return (
    <svg
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : label}
      fill={color}
      focusable="false"
      role={decorative ? undefined : 'img'}
      style={{ width: size, height: size }}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M24 3 31.5 17h-15Z" />
      <path d="M15 21h6.5L11 44H3Z" />
      <path d="M26.5 21H33l12 23h-8Z" />
      <path d="M15.5 31h17v6.5h-17Z" />
    </svg>
  )
}

export function ArtifactAcademyLogo(props: ArtifactAcademyLogoProps) {
  const {
    variant = 'mark',
    theme = 'currentColor',
    size = 32,
    className,
    decorative = false,
    label = 'Artifact Academy',
  } = props
  const cssSize = toCssSize(size)
  const color = themeColors[theme]

  if (variant === 'mark') {
    return (
      <span className={cn('inline-flex shrink-0 text-inherit', className)}>
        <KeystoneMark color={color} decorative={decorative} label={label} size={cssSize} />
      </span>
    )
  }

  return (
    <span
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : label}
      className={cn('inline-flex shrink-0 items-center whitespace-nowrap text-inherit', className)}
      role={decorative ? undefined : 'img'}
      style={{ color, gap: `calc(${cssSize} * 0.381)` }}
    >
      <KeystoneMark color="currentColor" decorative label={label} size={cssSize} />
      <span
        aria-hidden="true"
        className="font-semibold leading-none tracking-[-0.032em]"
        style={{ fontSize: `calc(${cssSize} * 0.643)` }}
      >
        Artifact Academy
      </span>
    </span>
  )
}
