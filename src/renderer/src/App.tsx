import Versions from './components/Versions'

function App(): React.JSX.Element {
  const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  return (
    <div className="flex flex-col items-center justify-center min-h-screen pb-20">
      <div className="text-sm font-semibold text-gray-400 mb-2.5">Powered by electron-vite</div>
      <div className="text-3xl font-bold text-center mx-2.5 py-4">
        Build an Electron app with{' '}
        <span className="bg-gradient-to-r from-[#087ea4] to-[#7c93ee] bg-clip-text text-transparent font-bold">
          React
        </span>
        &nbsp;and{' '}
        <span className="bg-gradient-to-r from-[#3178c6] to-[#f0dc4e] bg-clip-text text-transparent font-bold">
          TypeScript
        </span>
      </div>
      <p className="text-base font-semibold text-gray-400 my-4">
        Please try pressing{' '}
        <code className="font-semibold px-1.5 py-1 rounded-sm bg-gray-800 font-mono text-sm">
          F12
        </code>{' '}
        to open the devTool
      </p>
      <div className="flex flex-wrap justify-start pt-8 -m-1.5">
        <div className="p-1.5">
          <a
            href="https://electron-vite.org/"
            target="_blank"
            rel="noreferrer"
            className="inline-block px-5 py-2 text-sm font-semibold text-gray-300 bg-transparent border border-gray-600 rounded-full hover:border-gray-400 hover:text-gray-100 hover:bg-gray-800 transition-all"
          >
            Documentation
          </a>
        </div>
        <div className="p-1.5">
          <a
            target="_blank"
            rel="noreferrer"
            onClick={ipcHandle}
            className="inline-block px-5 py-2 text-sm font-semibold text-gray-300 bg-transparent border border-gray-600 rounded-full hover:border-gray-400 hover:text-gray-100 hover:bg-gray-800 transition-all cursor-pointer"
          >
            Send IPC
          </a>
        </div>
      </div>
      <Versions />
    </div>
  )
}

export default App
