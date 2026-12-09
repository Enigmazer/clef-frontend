import React from 'react'
import { RefreshCw, AlertCircle } from 'lucide-react'

class ChunkErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    // Check if it's a chunk loading error
    const isChunkError = 
      error?.message?.includes('Failed to fetch dynamically imported module') ||
      error?.message?.includes('Importing a module script failed') ||
      error?.message?.includes('error loading dynamically imported module')
    
    return { hasError: true, error, isChunkError }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Chunk load error:', error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 max-w-md w-full text-center shadow-xl">
            <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
              {this.state.isChunkError ? 'Failed to Load Page' : 'Something Went Wrong'}
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              {this.state.isChunkError 
                ? 'The page content could not be loaded. This usually happens due to a network issue or when a new version is deployed. Click reload to try again.'
                : 'An unexpected error occurred while loading this page. Please try reloading.'}
            </p>
            
            <button
              onClick={this.handleReload}
              className="flex items-center justify-center gap-2 w-full px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-green-500/20"
            >
              <RefreshCw size={18} />
              Reload Page
            </button>

            {this.state.error && (
              <details className="mt-6 text-left">
                <summary className="text-xs text-zinc-400 dark:text-zinc-500 cursor-pointer hover:text-zinc-600 dark:hover:text-zinc-300">
                  Technical details
                </summary>
                <div className="mt-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-xs font-mono text-zinc-600 dark:text-zinc-400 overflow-auto max-h-32">
                  {this.state.error.message}
                </div>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ChunkErrorBoundary
