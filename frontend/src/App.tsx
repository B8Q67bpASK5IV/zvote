import React from 'react';
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout, Menu, Typography, Space } from 'antd';
import { WalletProvider, useWallet } from './contexts/WalletContext';
import { WalletConnection } from './components/WalletConnection';
import { BuyTicket } from './pages/BuyTicket';
import { RevealDrawClaim } from './pages/RevealDrawClaim';
import { lotteryService } from './services/blockchain';

const { Header, Content } = Layout;
const { Title } = Typography;

const queryClient = new QueryClient();

const Home: React.FC = () => {
  const { isConnected } = useWallet();
  const [state, setState] = React.useState<any>();
  const [loading, setLoading] = React.useState(false);
  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      const s = await lotteryService.getState();
      setState(s);
    } finally {
      setLoading(false);
    }
  }, []);
  React.useEffect(() => { load(); }, [load]);

  const fmtTime = (ts?: number) => ts ? new Date(ts * 1000).toLocaleString() : '-';

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>FHELottery</Title>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div style={{ padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
          <div>Round</div>
          <strong>{state?.roundId ?? '-'}</strong>
        </div>
        <div style={{ padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
          <div>Ticket Price</div>
          <strong>{state?.ticketPrice ?? '-' } ETH</strong>
        </div>
        <div style={{ padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
          <div>Pot</div>
          <strong>{state?.pot ?? '-' } ETH</strong>
        </div>
        <div style={{ padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
          <div>Commit Deadline</div>
          <strong>{fmtTime(state?.commitDeadline)}</strong>
        </div>
        <div style={{ padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
          <div>Reveal Deadline</div>
          <strong>{fmtTime(state?.revealDeadline)}</strong>
        </div>
        <div style={{ padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
          <div>Winner</div>
          <strong>{state?.winner && state.winner !== '0x0000000000000000000000000000000000000000' ? state.winner : '-'}</strong>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <Link to="/buy">Buy Ticket</Link>
        <span style={{ margin: '0 12px' }}>|</span>
        <Link to="/ops">Reveal/Draw/Claim</Link>
        <span style={{ marginLeft: 12, color: '#666' }}>{loading ? 'Loading…' : ''}</span>
        <span style={{ marginLeft: 12 }}><a onClick={load}>Refresh</a></span>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Menu mode="horizontal" selectable={false} items={[
          { key: 'home', label: <Link to="/">Home</Link> },
          { key: 'buy', label: <Link to="/buy">Buy</Link> },
          { key: 'ops', label: <Link to="/ops">Reveal/Draw/Claim</Link> },
        ]} />
        <Space>
          <WalletConnection />
        </Space>
      </Header>
      <Content>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/buy" element={<BuyTicket />} />
          <Route path="/ops" element={<RevealDrawClaim />} />
        </Routes>
      </Content>
    </Layout>
  );
};

const App: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <WalletProvider>
      <Router>
        <AppContent />
      </Router>
    </WalletProvider>
  </QueryClientProvider>
);

export default App;


