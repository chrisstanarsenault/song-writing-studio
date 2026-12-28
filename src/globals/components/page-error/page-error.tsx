import { Link } from 'react-router'
import { GlobalButton } from '#globals/components/global-button/global-button'

export const PageError = () => (
  <section role="alert">
    <h1>Couldn’t load this page</h1>
    <p>Your workspace could not be read. Try reloading. Avoid clearing browser data, which can remove your songs.</p>
    <GlobalButton onClick={() => window.location.reload()}>Reload page</GlobalButton>
    <p>
      <Link to="/">Return to library</Link>
    </p>
  </section>
)
