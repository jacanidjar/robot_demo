import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        {/* 
            [EN] Main App Component 
            [PT] Componente Principal da Aplicação
        */}
        <App />
    </React.StrictMode>,
)
