import { Component, type ReactNode } from 'react';

/** Keeps the page working if a lazy chunk fails to load, for example after a new deploy. */
export class LazyBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <p className="small muted" role="status">The obligations list could not be loaded. <a href="">Reload the page</a> to try again.</p>;
  }
}
