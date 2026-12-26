import { sections } from '../content'

const close = () => document.getElementById('menu')?.hidePopover()

export function Mark() {
  return (
    <svg viewBox="4 6 41 35" width="41" height="35" aria-hidden="true" className="mark">
      <path pathLength="1" d="M7 37 18 10l11 27M11.500 27H26c5 0 4-13 8-13s3 13 8 13" />
    </svg>
  )
}

const Links = ({ active, onClick }: { active: string; onClick?: () => void }) =>
  sections.map((s) => (
    <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined} onClick={onClick}>{s.label}</a>
  ))

export function Nav({ active }: { active: string }) {
  return (
    <header className="nav">
      <a href="#top" className="home" aria-label="Sheikh Abdullah, back to top"><Mark /></a>
      <nav className="nav-links" aria-label="Main"><Links active={active} /></nav>
      <button className="menu-button" popoverTarget="menu">Menu</button>
      <nav id="menu" popover="auto" aria-label="Menu">
        <button className="menu-button" popoverTarget="menu" popoverTargetAction="hide">Close</button>
        <Links active={active} onClick={close} />
      </nav>
    </header>
  )
}
