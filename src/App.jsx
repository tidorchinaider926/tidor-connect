import { useRef, useState } from 'react'
import { registerPlugin } from '@capacitor/core'
import {
  Send, Download, Smartphone, Image, Video, Music,
  FileText, Package, Search, History, Settings,
  Wifi, QrCode, HardDrive, FolderOpen, Plus,
  ArrowDownToLine, ArrowUpFromLine, ShieldCheck,
  Zap, RefreshCw, X
} from 'lucide-react'
import './App.css'

const DeviceFiles = registerPlugin('DeviceFiles')

export default function App() {
  const [tab, setTab] = useState('Home')
  const [files, setFiles] = useState([])
  const [deviceFiles, setDeviceFiles] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [scanning, setScanning] = useState(false)
  const [message, setMessage] = useState('')
  const fileInput = useRef(null)

  const categories = [
    { name: 'Photos', icon: Image, color: '#b18cff', type: 'image/*' },
    { name: 'Videos', icon: Video, color: '#ff729d', type: 'video/*' },
    { name: 'Music', icon: Music, color: '#54d9c0', type: 'audio/*' },
    { name: 'Documents', icon: FileText, color: '#70aaff', type: '.pdf,.doc,.docx,.txt,.xls,.xlsx' },
    { name: 'APK Apps', icon: Package, color: '#ffc66d', type: '.apk' },
    { name: 'Other Files', icon: FolderOpen, color: '#c5a1ff', type: '*' }
  ]

  const scanDevice = async (category = 'All') => {
    setScanning(true)
    setMessage('Scanning phone storage...')

    try {
      const result = await DeviceFiles.scanMedia()
      const found = result.files || []
      setDeviceFiles(found)
      setFilter(category)
      setTab('Files')
      setMessage(`${found.length} media files found`)
    } catch (error) {
      console.error('Device scan error:', error)
      setMessage(error?.message || 'Could not access phone storage')
    } finally {
      setScanning(false)
    }
  }

  const chooseFiles = (type = '*') => {
    if (fileInput.current) {
      fileInput.current.accept = type === '*' ? '' : type
      fileInput.current.click()
    }
  }

  const handleFiles = (event) => {
    const selected = Array.from(event.target.files || [])
    setFiles(previous => [...selected, ...previous])
    setTab('Files')
    setFilter('All')
    event.target.value = ''
  }

  const formatSize = bytes => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  const filteredDeviceFiles = deviceFiles.filter(file => {
    const matchesSearch = file.name?.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = filter === 'All' || file.category === filter
    return matchesSearch && matchesCategory
  })

  const filteredSelectedFiles = files.filter(file =>
    (filter === 'All' || file.type?.startsWith(
      filter === 'Photos' ? 'image/' :
      filter === 'Videos' ? 'video/' :
      filter === 'Music' ? 'audio/' : 'application/'
    )) &&
    file.name.toLowerCase().includes(search.toLowerCase())
  )

  const nav = [
    { name: 'Home', icon: HardDrive },
    { name: 'Files', icon: FolderOpen },
    { name: 'History', icon: History },
    { name: 'Settings', icon: Settings }
  ]

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Zap size={25}/></div>
          <div>
            <h1>TIDOR <span>CONNECT</span></h1>
            <small>CONNECT • SHARE • TRANSFER</small>
          </div>
        </div>
        <div className="online"><i/> Ready</div>
      </header>

      <section className="welcome">
        <span className="eyebrow">WELCOME TO TIDOR CONNECT</span>
        <h2>Share files.<br/><span>Without limits.</span></h2>
        <p>Fast file sharing between devices, even without internet.</p>
      </section>

      <section className="transfer-grid">
        <button className="transfer send" onClick={() => chooseFiles()}>
          <div className="transfer-icon"><ArrowUpFromLine size={27}/></div>
          <div><b>Send</b><small>Choose files</small></div>
          <Send className="corner-icon" size={22}/>
        </button>
        <button className="transfer receive" onClick={() => setTab('Receive')}>
          <div className="transfer-icon"><ArrowDownToLine size={27}/></div>
          <div><b>Receive</b><small>Get files</small></div>
          <Download className="corner-icon" size={22}/>
        </button>
      </section>

      <section className="connection-card">
        <div className="connection-symbol"><Wifi size={25}/></div>
        <div className="connection-info">
          <b>Offline transfer</b>
          <small>Connect devices on the same local network</small>
        </div>
        <span className="secure"><ShieldCheck size={15}/> Local</span>
      </section>

      {tab === 'Home' && <>
        <div className="section-heading">
          <div><h3>My files</h3><p>Browse your phone</p></div>
          <button className="text-button" onClick={() => scanDevice()}>
            <RefreshCw size={15}/> Scan phone
          </button>
        </div>

        <section className="category-grid">
          {categories.map(item => {
            const Icon = item.icon
            return (
              <button className="category" key={item.name}
                onClick={() => {
                  if (['Photos', 'Videos', 'Music'].includes(item.name)) {
                    scanDevice(item.name)
                  } else {
                    chooseFiles(item.type)
                  }
                }}>
                <span className="category-icon"
                  style={{color:item.color,background:item.color+'18'}}>
                  <Icon size={24}/>
                </span>
                <b>{item.name}</b>
                <small>Browse files</small>
              </button>
            )
          })}
        </section>

        <div className="section-heading storage-heading">
          <div><h3>Device storage</h3><p>Files discovered on your phone</p></div>
          <Smartphone size={20}/>
        </div>
        <div className="storage-card">
          <div className="storage-top">
            <span><HardDrive size={18}/> Media files</span>
            <b>{deviceFiles.length} files</b>
          </div>
          <div className="storage-track">
            <div style={{width: deviceFiles.length ? '15%' : '0%'}}/>
          </div>
          <small>{message || 'Scan your phone to discover media files.'}</small>
        </div>
      </>}

      {tab === 'Files' && <>
        <div className="section-heading">
          <div>
            <h3>My files</h3>
            <p>{filteredDeviceFiles.length + filteredSelectedFiles.length} files displayed</p>
          </div>
          <button className="add-button" onClick={() => chooseFiles()}>
            <Plus size={18}/> Add
          </button>
        </div>

        <button className="add-button" disabled={scanning}
          onClick={() => scanDevice(filter)}>
          <RefreshCw size={17}/> {scanning ? 'Scanning...' : 'Scan phone storage'}
        </button>

        {message && <p>{message}</p>}

        <div className="search-box">
          <Search size={18}/>
          <input placeholder="Search files..." value={search}
            onChange={e => setSearch(e.target.value)}/>
        </div>

        <div className="category-grid">
          {['All', 'Photos', 'Videos', 'Music'].map(item => (
            <button key={item}
              className="category"
              onClick={() => setFilter(item)}
              style={{
                border: filter === item ? '1px solid #a77bff' : 'none'
              }}>
              <b>{item}</b>
            </button>
          ))}
        </div>

        <div className="file-list">
          {filteredDeviceFiles.map((file, i) => (
            <div className="file-row" key={'device-' + i}>
              <div className="file-icon">
                {file.category === 'Photos' ? <Image size={21}/> :
                 file.category === 'Videos' ? <Video size={21}/> :
                 <Music size={21}/>}
              </div>
              <div className="file-details">
                <b>{file.name}</b>
                <small>{file.category} • {formatSize(file.size)}</small>
              </div>
              <span className="secure">Phone</span>
            </div>
          ))}

          {filteredSelectedFiles.map((file, i) => (
            <div className="file-row" key={'selected-' + i}>
              <div className="file-icon"><FileText size={21}/></div>
              <div className="file-details">
                <b>{file.name}</b>
                <small>{formatSize(file.size)}</small>
              </div>
              <button className="small-send" onClick={() => {
                if (navigator.share) {
                  navigator.share({title:file.name, files:[file]}).catch(() => {})
                } else {
                  alert('Sharing is not available on this device.')
                }
              }}>
                <Send size={17}/>
              </button>
            </div>
          ))}

          {filteredDeviceFiles.length === 0 && filteredSelectedFiles.length === 0 &&
            <div className="empty">
              <FolderOpen size={42}/>
              <b>No files found</b>
              <p>Scan your phone or choose files manually.</p>
              <button className="add-button" onClick={() => chooseFiles()}>
                <Plus size={18}/> Choose files
              </button>
            </div>
          }
        </div>
      </>}

      {tab === 'Receive' && <div className="empty panel">
        <QrCode size={48}/>
        <h3>Receive files</h3>
        <p>Local Wi-Fi receiving is not yet activated. We will add the transfer server next.</p>
      </div>}

      {tab === 'History' && <div className="empty panel">
        <History size={45}/>
        <h3>Transfer history</h3>
        <p>Your completed transfers will appear here.</p>
      </div>}

      {tab === 'Settings' && <div className="empty panel">
        <Settings size={45}/>
        <h3>Settings</h3>
        <p>TIDOR CONNECT • Version 1.0</p>
        <p>Black and purple edition</p>
      </div>}

      <nav className="bottom-nav">
        {nav.map(item => {
          const Icon = item.icon
          return (
            <button key={item.name}
              className={tab === item.name ? 'active' : ''}
              onClick={() => setTab(item.name)}>
              <Icon size={21}/>
              <small>{item.name}</small>
            </button>
          )
        })}
      </nav>

      <input ref={fileInput} type="file" multiple hidden onChange={handleFiles}/>
      <footer>TIDOR CONNECT <span>•</span> MADE TO CONNECT</footer>
    </main>
  )
}
