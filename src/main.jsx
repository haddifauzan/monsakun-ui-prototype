import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import MonsakunPrototypeRaw from './MonsakunPrototypeRaw.jsx'
import './index.css'

const urlParams = new URLSearchParams(window.location.search);
const isRaw = urlParams.get('view') === 'raw';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isRaw ? <MonsakunPrototypeRaw /> : <App />}
  </React.StrictMode>,
)
