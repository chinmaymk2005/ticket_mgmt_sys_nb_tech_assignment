import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — NeuralBits Support Desk` : 'NeuralBits — Support Desk'
  }, [title])
}
