import { useState } from 'react'

function Versions(): React.JSX.Element {
  const [versions] = useState(window.electron.process.versions)

  return (
    <div className="absolute bottom-8 flex items-center overflow-hidden rounded-3xl bg-gray-900/80 backdrop-blur-xl font-mono">
      <div className="px-5 py-4 text-sm leading-4 opacity-80 border-r border-gray-700">
        Electron v{versions.electron}
      </div>
      <div className="px-5 py-4 text-sm leading-4 opacity-80 border-r border-gray-700">
        Chromium v{versions.chrome}
      </div>
      <div className="px-5 py-4 text-sm leading-4 opacity-80">Node v{versions.node}</div>
    </div>
  )
}

export default Versions
