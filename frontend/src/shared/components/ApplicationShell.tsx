import { useTheme } from './ThemeProvider'

export function ApplicationShell() {
  const { theme, toggleTheme } = useTheme()
  return (
    <div className='application-shell'>
      <aside className='sidebar' aria-label='Primary navigation'>
        <a className='brand' href='/'>
          <span className='brand-mark' aria-hidden='true'>
            T
          </span>
          <span>Travel workspace</span>
        </a>
        <nav aria-label='Primary navigation'>
          <a className='nav-link nav-link-active' href='/' aria-current='page'>
            <span aria-hidden='true'>▦</span>
            Overview
          </a>
        </nav>
        <div className='sidebar-footer'>Slice 0 foundation</div>
      </aside>
      <main className='main-content'>
        <header className='topbar'>
          <span className='breadcrumbs'>
            Workspace <span aria-hidden='true'>/</span> Overview
          </span>
          <button
            className='theme-toggle'
            type='button'
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
        </header>
        <section className='page-content' aria-labelledby='page-title'>
          <div className='page-heading'>
            <div>
              <p className='eyebrow'>DEVELOPMENT WORKSPACE</p>
              <h1 id='page-title'>Development foundation</h1>
              <p className='page-description'>
                A clean shared UI starting point for the approved travel workspace.
              </p>
            </div>
            <span className='status-pill'>
              <span aria-hidden='true' /> Slice 0
            </span>
          </div>
          <section className='welcome-card' aria-labelledby='welcome-title'>
            <div className='welcome-copy'>
              <p className='eyebrow'>WELCOME</p>
              <h2 id='welcome-title'>Your workspace starts here</h2>
              <p>
                Shared navigation, theme behavior, and accessible loading and error states are ready
                for future authorized slices.
              </p>
            </div>
            <div className='welcome-illustration' aria-hidden='true'>
              <span className='sun' />
              <span className='horizon horizon-back' />
              <span className='horizon horizon-front' />
            </div>
          </section>
          <p className='foundation-note'>No business features are included in this foundation.</p>
        </section>
      </main>
    </div>
  )
}
