import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('application startup', () => {
  it('renders the shared workspace foundation', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Development foundation' })).toBeVisible()
    expect(screen.getByText('No business features are included in this foundation.')).toBeVisible()
  })
})
