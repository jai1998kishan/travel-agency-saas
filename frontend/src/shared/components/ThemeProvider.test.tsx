import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ApplicationShell } from './ApplicationShell'
import { ThemeProvider } from './ThemeProvider'

describe('shared UI foundation and theme', () => {
  it('renders the shared shell and switches between light and dark themes', async () => {
    const user = userEvent.setup()
    render(
      <ThemeProvider>
        <ApplicationShell />
      </ThemeProvider>
    )

    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible()
    expect(document.documentElement.dataset.theme).toBe('light')
    await user.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement).toHaveClass('dark')
    await user.click(screen.getByRole('button', { name: 'Switch to light mode' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('restores a previously selected dark theme', () => {
    window.localStorage.setItem('travel-agency-theme', 'dark')
    render(
      <ThemeProvider>
        <ApplicationShell />
      </ThemeProvider>
    )
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
