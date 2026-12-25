import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './global.scss'
import { App } from './app/App'
import { SoundEffects } from './components/SoundEffects'

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<BrowserRouter>
			<SoundEffects />
			<App />
		</BrowserRouter>
	</React.StrictMode>
)
