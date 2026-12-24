import React from 'react';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, message: '' };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            message: error?.message || 'An unexpected error occurred.',
        };
    }

    componentDidCatch(error, info) {
        console.error('Application error caught by ErrorBoundary:', error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center p-6 bg-[#090A0F] text-[#F4F5F8]">
                    <div className="max-w-md w-full rounded-2xl border border-zinc-800 bg-[#101219] p-6 space-y-4">
                        <h2 className="font-display text-lg font-bold">Something went wrong</h2>
                        <p className="text-sm text-zinc-400 leading-relaxed break-words">
                            {this.state.message}
                        </p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
                        >
                            Reload page
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
