function Footer() {
  return (
    <footer style={{
      backgroundColor: '#1f2937',
      color: 'white',
      padding: '2rem 1rem',
      marginTop: '3rem',
      textAlign: 'center'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <p style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', fontWeight: '600' }}>
          Game News 🎮
        </p>
        <p style={{ margin: '0 0 1rem 0', color: '#d1d5db' }}>
          Ваш источник последних игровых новостей, обзоров и эксклюзивов
        </p>
        <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.875rem' }}>
          © 2024 Game News. Все права защищены.
        </p>
      </div>
    </footer>
  );
}

export default Footer;