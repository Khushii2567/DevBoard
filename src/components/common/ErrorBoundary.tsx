import { TriangleAlert } from 'lucide-react'
import { Component, type ReactNode } from 'react'
import { EmptyState } from './Display'

export function RouteError() {
  return (
    <EmptyState
      icon={TriangleAlert}
      title="Something went wrong on this page"
      description="Your data is safe. Reload the page to try again."
      action={<button type="button" className="btn btn-primary" onClick={() => location.reload()}>Reload</button>}
    />
  )
}

/** A class component because React still has no hook for catching render errors. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <RouteError />
  }
}
