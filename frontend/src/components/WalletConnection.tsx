import React from 'react';
import { Button } from 'antd';
import { useWallet } from '../contexts/WalletContext';

export const WalletConnection: React.FC = () => {
  const { isConnected, address, balance, connect, disconnect } = useWallet();
  if (!isConnected) {
    return <Button type="primary" onClick={connect}>Connect Wallet</Button>;
  }
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <span>{address?.slice(0,6)}...{address?.slice(-4)}</span>
      <span>{balance} ETH</span>
      <Button onClick={disconnect}>Disconnect</Button>
    </div>
  );
};


