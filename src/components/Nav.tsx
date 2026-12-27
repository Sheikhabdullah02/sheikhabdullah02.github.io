import { profile, sections } from '../content'

const close = () => document.getElementById('menu')?.hidePopover()

const Links = ({ active, onClick }: { active: string; onClick?: () => void }) =>
  sections.map((s) => (
    <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined} onClick={onClick}>{s.label}</a>
  ))

export function Nav({ active }: { active: string }) {
  return (
    <header className="nav green">
      <a href="#top" className="home" aria-label="Sheikh Abdullah, back to top">Sheikh Abdullah</a>
      <nav className="nav-links" aria-label="Main"><Links active={active} /><a href={profile.cv} download>CV</a></nav>
      <button className="menu-button" popoverTarget="menu">Menu</button>
      <nav id="menu" className="green" popover="auto" aria-label="Menu">
        <button className="menu-button" popoverTarget="menu" popoverTargetAction="hide">Close</button>
        <Links active={active} onClick={close} />
        <a href={profile.cv} download onClick={close}>Download CV</a>
      </nav>
    </header>
  )
}
