import React, { useMemo, useState } from 'react';
import { Card, Form, Input, InputNumber, Button, Alert, Space, Typography } from 'antd';
import { useWallet } from '../contexts/WalletContext';
import { lotteryService } from '../services/blockchain';
import { ethers } from 'ethers';

const { Title, Text } = Typography;

export const BuyTicket: React.FC = () => {
  const { isConnected, address } = useWallet();
  const [loading, setLoading] = useState(false);
  const [ticketId, setTicketId] = useState<string>('');
  const [commit, setCommit] = useState<string>('');
  const [price, setPrice] = useState<string>('0.01');
  const [result, setResult] = useState<string>('');

  const disabled = useMemo(() => !isConnected, [isConnected]);

  const onCompute = async (values: any) => {
    if (!address) return;
    const { secret, number } = values;
    const { ticketId, commit } = await lotteryService.computeCommit(address, secret, Number(number));
    setTicketId(ticketId);
    setCommit(commit);
  };

  const onBuy = async () => {
    try {
      setLoading(true);
      await lotteryService.buyTicket(ticketId, commit, price);
      setResult('Ticket purchased successfully');
    } catch (e: any) {
      setResult(e?.message || 'Failed to buy');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 720, margin: '0 auto' }}>
      <Title level={3}>Buy Ticket</Title>
      {!isConnected && <Alert type="warning" message="Please connect wallet first" style={{ marginBottom: 16 }} />}
      <Space direction="vertical" style={{ width: '100%' }}>
        <Card>
          <Form layout="vertical" onFinish={onCompute}>
            <Form.Item label="Secret" name="secret" rules={[{ required: true }]}>
              <Input placeholder="your secret" disabled={disabled} />
            </Form.Item>
            <Form.Item label="Number" name="number" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} disabled={disabled} />
            </Form.Item>
            <Form.Item>
              <Button htmlType="submit" disabled={disabled}>Compute Commit</Button>
            </Form.Item>
          </Form>
          <div>
            <Text code copyable>{ticketId}</Text>
            <br />
            <Text code copyable>{commit}</Text>
          </div>
        </Card>

        <Card>
          <Form layout="vertical" onFinish={onBuy}>
            <Form.Item label="Price (ETH)">
              <Input value={price} onChange={(e) => setPrice(e.target.value)} disabled={disabled} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} disabled={disabled || !ticketId}>Buy</Button>
            </Form.Item>
          </Form>
          {result && <Alert type="info" message={result} />}
        </Card>
      </Space>
    </div>
  );
};


