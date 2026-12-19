import Link from 'next/link'
import Image from 'next/image'
import { logoutAction } from '@/lib/auth-actions'
import { hasOrganiserSession } from '@/lib/session'
import SubmitButton from './ui/SubmitButton'
import NavButton from './ui/NavButton'

export default async function Header() {
  const signedIn = await hasOrganiserSession()

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link className="site-logo" href="/" aria-label="The Card Table home">
          <Image unoptimized priority src="/media/tct-mark.svg" alt="" width={48} height={48} />
          <span>The Card Table</span>
        </Link>
        <ul className="site-nav-list">
          <li>
            <NavButton href="/">Home</NavButton>
          </li>
          <li>
            <NavButton href="/attendee/home">Browse events</NavButton>
          </li>
          {signedIn ? (
            <>
              <li>
                <NavButton href="/organiser/home">Organiser home</NavButton>
              </li>
              <li>
                <NavButton href="/organiser/site-settings">Settings</NavButton>
              </li>
              <li>
                <form action={logoutAction}>
                  <SubmitButton variant="secondary">Log out</SubmitButton>
                </form>
              </li>
            </>
          ) : (
            <li>
              <NavButton href="/organiser/login">Organiser login</NavButton>
            </li>
          )}
        </ul>
      </nav>
    </header>
  )
}
