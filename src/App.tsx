
import './App.css'
import Prim from './pages/Prim'
import Navigation from './Nav'
import 'bootstrap/dist/css/bootstrap.min.css';
import KruskalGraph from './pages/KruskalGraph';
import { Container } from 'react-bootstrap';
import RealWorldNetworkExample from './pages/RealWorldNetworkExample';





function App() {
  let component;

  switch (window.location.pathname) {
    case "/prim":
      component = <Prim />;
      break;
    case "/kruskal":
      component = <KruskalGraph />;
      break;
    default:
      component = (
        <div className="d-flex justify-content-center align-items-center h-100 text-secondary">
          Select an algorithm from the navbar.
        </div>
      );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header>
        <Navigation />
      </header>

      <main style={{ flexGrow: 1, backgroundColor: '#f8f9fa', overflowY: 'auto' }}>
        <Container className="py-4">{component}</Container>
      </main>
    
    </div>

  );
}

export default App;


