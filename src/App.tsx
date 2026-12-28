import { Outlet } from 'react-router'
import { ToastContainer } from 'react-toastify'

import styles from './App.module.css'

import { SidebarNavBar } from '#globals/components/sidebar-nav-bar/sidebar-nav-bar'
import { MobileHeader } from '#globals/components/mobile-header/mobile-header'
import { MobileNav } from '#globals/components/mobile-nav/mobile-nav'

function App() {
  return (
    <>
      <section className={styles.container}>
        <MobileHeader />
        <SidebarNavBar />

        <main className={styles.main}>
          <ToastContainer position="top-center" />
          <Outlet />
        </main>

        <MobileNav />
      </section>
    </>
  )
}

export default App
