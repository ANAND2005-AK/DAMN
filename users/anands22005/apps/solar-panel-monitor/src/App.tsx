import "./styles.css";

// Debug: simple test render with explicit visible styles
export default function App() {
  return (
    <div style={{ 
      background: 'red', 
      color: 'yellow', 
      padding: '40px', 
      fontSize: '32px',
      fontWeight: 'bold',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 99999
    }}>
      TEST RENDER WORKING - IF YOU SEE THIS, REACT IS RENDERING
    </div>
  );
}
