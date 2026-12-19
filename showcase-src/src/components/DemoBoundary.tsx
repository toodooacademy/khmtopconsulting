import { Component, type ReactNode } from "react";

export class DemoBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };

  static getDerivedStateFromError() {
    return { error: true };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="grid h-full w-full place-items-center bg-stone-100 px-6 text-center text-sm text-stone-600">
          This prototype hit a snag. Close it and open another.
        </div>
      );
    }
    return this.props.children;
  }
}
