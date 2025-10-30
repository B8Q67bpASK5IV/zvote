import React, { useState } from 'react';
import { Card, Form, Input, InputNumber, Button, Alert, Space, Typography } from 'antd';
import { useWallet } from '../contexts/WalletContext';
import { lotteryService } from '../services/blockchain';

const { Title } = Typography;

export const RevealDrawClaim: React.FC = () => {
  const { isConnected } = useWallet();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const onReveal = async (values: any) => {
    try {
      setLoading(true);
      await lotteryService.reveal(values.ticketId, values.secret, Number(values.number));
      setMsg('Reveal submitted');
    } catch (e: any) {
      setMsg(e?.message || 'Reveal failed');
    } finally {
      setLoading(false);
    }
  };

  const onDraw = async (values: any) => {
    try {
      setLoading(true);
      await lotteryService.drawWinner(values.entropy || 'entropy');
      setMsg('Draw executed');
    } catch (e: any) {
      setMsg(e?.message || 'Draw failed');
    } finally {
      setLoading(false);
    }
  };

  const onClaim = async () => {
    try {
      setLoading(true);
      await lotteryService.claimPrize();
      setMsg('Prize claimed');
    } catch (e: any) {
      setMsg(e?.message || 'Claim failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 720, margin: '0 auto' }}>
      <Title level={3}>Reveal / Draw / Claim</Title>
      <Space direction="vertical" style={{ width: '100%' }}>
        <Card title="Reveal">
          <Form layout="vertical" onFinish={onReveal}>
            <Form.Item label="TicketId" name="ticketId" rules={[{ required: true }]}>
              <Input disabled={!isConnected} />
            </Form.Item>
            <Form.Item label="Secret" name="secret" rules={[{ required: true }]}>
              <Input disabled={!isConnected} />
            </Form.Item>
            <Form.Item label="Number" name="number" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} disabled={!isConnected} />
            </Form.Item>
            <Form.Item>
              <Button htmlType="submit" loading={loading} disabled={!isConnected}>Reveal</Button>
            </Form.Item>
          </Form>
        </Card>

        <Card title="Draw Winner">
          <Form layout="inline" onFinish={onDraw}>
            <Form.Item label="Entropy" name="entropy">
              <Input placeholder="random seed" disabled={!isConnected} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} disabled={!isConnected}>Draw</Button>
            </Form.Item>
          </Form>
        </Card>

        <Card title="Claim Prize">
          <Button type="primary" onClick={onClaim} loading={loading} disabled={!isConnected}>Claim</Button>
        </Card>

        {msg && <Alert type="info" message={msg} />}
      </Space>
    </div>
  );
};


