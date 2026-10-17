import { Component } from "react";

/** Renders `fallback` instead of crashing the page (e.g. WebGL unavailable). */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn("Section failed to render:", error?.message);
  }

  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}
