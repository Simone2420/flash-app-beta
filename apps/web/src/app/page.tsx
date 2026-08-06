import React from 'react';

export default function Home() {
  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '24px',
      textAlign: 'center'
    }}>
      <div className="glass-panel" style={{
        padding: '48px',
        maxWidth: '600px',
        width: '100%',
      }}>
        <h1 style={{
          fontSize: '3rem',
          fontFamily: "'Outfit', sans-serif",
          marginBottom: '16px',
          background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Flashcards Local
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '1.1rem',
          marginBottom: '32px',
          lineHeight: '1.6'
        }}>
          Bienvenido a tu ecosistema local-first. Algoritmo FSRS 4.5 y generación por IA (Ollama) integrados sin conexión a internet.
        </p>
        <button className="btn-glow">
          Comenzar a Estudiar
        </button>
      </div>
    </main>
  );
}
