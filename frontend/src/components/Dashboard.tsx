import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Clock, Cpu, AlertTriangle } from 'lucide-react';
import axios from 'axios';

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState({
    avgLatency: 0,
    throughput: 0,
    errorRate: 0,
    tokenUsage: 0
  });

  const [chartData, setChartData] = useState([
    { name: '10:00', latency: 450, throughput: 12 },
    { name: '10:05', latency: 520, throughput: 15 },
    { name: '10:10', latency: 480, throughput: 18 },
    { name: '10:15', latency: 610, throughput: 14 },
    { name: '10:20', latency: 550, throughput: 22 },
    { name: '10:25', latency: 490, throughput: 25 },
  ]);

  useEffect(() => {
    const fetchMetrics = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/analytics/metrics');
            setMetrics(res.data);
        } catch (err) {
            console.error(err);
        }
    };
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 h-full overflow-y-auto text-gray-300">
      <h1 className="text-2xl font-bold text-white mb-6">System Analytics</h1>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass p-4 flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
                <Clock size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-400">Avg Latency</p>
                <p className="text-xl font-bold text-white">{metrics.avgLatency}ms</p>
            </div>
        </div>
        <div className="glass p-4 flex items-center gap-4">
            <div className="p-3 bg-green-500/20 rounded-lg text-green-400">
                <Activity size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-400">Throughput</p>
                <p className="text-xl font-bold text-white">{metrics.throughput} req/m</p>
            </div>
        </div>
        <div className="glass p-4 flex items-center gap-4">
            <div className="p-3 bg-purple-500/20 rounded-lg text-purple-400">
                <Cpu size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-400">Token Usage</p>
                <p className="text-xl font-bold text-white">{metrics.tokenUsage.toLocaleString()}</p>
            </div>
        </div>
        <div className="glass p-4 flex items-center gap-4">
            <div className="p-3 bg-red-500/20 rounded-lg text-red-400">
                <AlertTriangle size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-400">Error Rate</p>
                <p className="text-xl font-bold text-white">{metrics.errorRate}%</p>
            </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-6 h-80">
            <h3 className="text-lg font-semibold mb-4 text-white">Latency Over Time (ms)</h3>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="name" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333' }} />
                    <Line type="monotone" dataKey="latency" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </div>
        <div className="glass p-6 h-80">
            <h3 className="text-lg font-semibold mb-4 text-white">Throughput (req/5m)</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="name" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333' }} />
                    <Bar dataKey="throughput" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
