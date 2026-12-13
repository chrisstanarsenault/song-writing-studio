import { NavLink } from 'react-router'

import styles from './sidebar-nav-bar.module.css'

export const SidebarNavBar = () => {
  return (
    <div className={styles.background}>
      <section>
        <h2 className={styles.title + ' uppercase-text'}>SongWriting Studio</h2>
        <h3 className={styles.subtitle + ' uppercase-text'}>Your Workspace</h3>
      </section>

      <nav className={styles.nav_container}>
        <ul className={styles.nav_items}>
          <li>
            <NavLink to="/" className={styles.nav_item}>
              Library
            </NavLink>
          </li>

          <li>
            <NavLink to="/archive" className={styles.nav_item}>
              Archive
            </NavLink>
          </li>

          <li>
            <NavLink to="/storage" className={styles.nav_item}>
              Data & Storage
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  )
}
