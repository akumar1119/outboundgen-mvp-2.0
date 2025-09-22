// src/components/AnalyticsDashboard.jsx
import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, FileText, Users, Calendar, CheckCircle, XCircle } from 'lucide-react';

const AnalyticsDashboard = () => {
  const [timeRange, setTimeRange] = useState('30d'); // 7d, 30d, 90d
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data for demonstration
  const mockData = {
    overview: {
      totalEmails: 248,
      avgWordCount: 112,
      complianceRate: 87,
      responseRate: 18
    },
    wordCountDistribution: [
      { name: '90-100', count: 12 },
      { name: '101-110', count: 78 },
      { name: '111-120', count: 125 },
      { name: '121-130', count: 28 },
      { name: '131+', count: 5 }
    ],
    toneEffectiveness: [
      { name: 'Direct & Concise', emails: 45, responses: 9, rate: 20 },
      { name: 'Consultative', emails: 62, responses: 15, rate: 24 },
      { name: 'Friendly & Warm', emails: 38, responses: 5, rate: 13 },
      { name: 'Challenger', emails: 29, responses: 4, rate: 14 },
      { name: 'Data-Backed', emails: 41, responses: 8, rate: 20 },
      { name: 'Storytelling', emails: 18, responses: 2, rate: 11 },
      { name: 'Urgent', emails: 15, responses: 2, rate: 13 }
    ],
    complianceTrend: [
      { date: '2023-05-01', rate: 72 },
      { date: '2023-05-08', rate: 75 },
      { date: '2023-05-15', rate: 78 },
      { date: '2023-05-22', rate: 82 },
      { date: '2023-05-29', rate: 85 },
      { date: '2023-06-05', rate: 87 }
    ]
  };

  useEffect(() => {
    // In a real app, this would fetch data from an API
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setAnalyticsData(mockData);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [timeRange]);

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-bold text-white mb-6">Analytics Dashboard</h2>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-bold text-white mb-6">Analytics Dashboard</h2>
        <div className="text-center py-8 text-gray-400">
          No analytics data available
        </div>
      </div>
    );
  }

  const { overview, wordCountDistribution, toneEffectiveness, complianceTrend } = analyticsData;

  // Simple bar chart component
  const SimpleBarChart = ({ data, dataKey, nameKey, color = 'bg-cyan-500' }) => {
    const maxValue = Math.max(...data.map(item => item[dataKey]));
    
    return (
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center">
            <div className="w-20 text-sm text-gray-400">{item[nameKey]}</div>
            <div className="flex-1 flex items-center">
              <div 
                className={`h-6 ${color} rounded`}
                style={{ width: `${(item[dataKey] / maxValue) * 100}%` }}
              ></div>
              <div className="w-10 text-right text-sm text-gray-300 ml-2">
                {item[dataKey]}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 mb-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Analytics Dashboard</h2>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg outline-none"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-medium text-white">
            Export Report
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-700 rounded-xl p-5">
          <div className="flex items-center mb-3">
            <FileText className="w-8 h-8 text-cyan-500 mr-3" />
            <h3 className="text-lg font-semibold text-white">Total Emails</h3>
          </div>
          <div className="text-3xl font-bold text-white">{overview.totalEmails}</div>
          <div className="text-sm text-gray-400 mt-1">Generated in selected period</div>
        </div>

        <div className="bg-gray-700 rounded-xl p-5">
          <div className="flex items-center mb-3">
            <Target className="w-8 h-8 text-blue-500 mr-3" />
            <h3 className="text-lg font-semibold text-white">Avg. Word Count</h3>
          </div>
          <div className="text-3xl font-bold text-white">{overview.avgWordCount}</div>
          <div className="text-sm text-gray-400 mt-1">Words per email</div>
        </div>

        <div className="bg-gray-700 rounded-xl p-5">
          <div className="flex items-center mb-3">
            <CheckCircle className="w-8 h-8 text-green-500 mr-3" />
            <h3 className="text-lg font-semibold text-white">Compliance Rate</h3>
          </div>
          <div className="text-3xl font-bold text-white">{overview.complianceRate}%</div>
          <div className="text-sm text-gray-400 mt-1">Within 100-120 words</div>
        </div>

        <div className="bg-gray-700 rounded-xl p-5">
          <div className="flex items-center mb-3">
            <Users className="w-8 h-8 text-purple-500 mr-3" />
            <h3 className="text-lg font-semibold text-white">Response Rate</h3>
          </div>
          <div className="text-3xl font-bold text-white">{overview.responseRate}%</div>
          <div className="text-sm text-gray-400 mt-1">Positive responses</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Word Count Distribution */}
        <div className="bg-gray-700 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4">Word Count Distribution</h3>
          <div className="h-64">
            <SimpleBarChart 
              data={wordCountDistribution} 
              dataKey="count" 
              nameKey="name" 
              color="bg-cyan-500" 
            />
          </div>
        </div>

        {/* Tone Effectiveness */}
        <div className="bg-gray-700 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4">Tone Effectiveness</h3>
          <div className="space-y-4">
            {toneEffectiveness.map((tone, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-white text-sm w-40 truncate">{tone.name}</div>
                <div className="flex-1 flex items-center space-x-4">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="text-xs text-gray-400 w-16">Emails: {tone.emails}</div>
                      <div 
                        className="h-4 bg-blue-500 rounded"
                        style={{ width: `${(tone.emails / 62) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center mt-1">
                      <div className="text-xs text-gray-400 w-16">Responses: {tone.responses}</div>
                      <div 
                        className="h-4 bg-orange-500 rounded"
                        style={{ width: `${(tone.responses / 15) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-300 w-12">{tone.rate}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Compliance Trend */}
      <div className="bg-gray-700 rounded-xl p-5 mb-8">
        <h3 className="text-lg font-semibold text-white mb-4">Word Count Compliance Trend</h3>
        <div className="h-64">
          <div className="flex items-end h-full space-x-2">
            {complianceTrend.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-cyan-500 rounded-t"
                  style={{ height: `${(item.rate - 60) / 40 * 100}%` }}
                ></div>
                <div className="text-xs text-gray-400 mt-2 transform -rotate-45 origin-left">
                  {item.date.substring(5)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tone Performance Table */}
      <div className="bg-gray-700 rounded-xl p-5">
        <h3 className="text-lg font-semibold text-white mb-4">Tone Performance Details</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-gray-300">
            <thead className="text-gray-400 border-b border-gray-600">
              <tr>
                <th className="pb-3">Tone</th>
                <th className="pb-3">Emails Sent</th>
                <th className="pb-3">Responses</th>
                <th className="pb-3">Response Rate</th>
                <th className="pb-3">Avg. Word Count</th>
                <th className="pb-3">Compliance</th>
              </tr>
            </thead>
            <tbody>
              {toneEffectiveness.map((tone, index) => (
                <tr key={index} className="border-b border-gray-600">
                  <td className="py-3">{tone.name}</td>
                  <td className="py-3">{tone.emails}</td>
                  <td className="py-3">{tone.responses}</td>
                  <td className="py-3">{tone.rate}%</td>
                  <td className="py-3">112</td>
                  <td className="py-3">
                    <span className="inline-flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                      92%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      <div className="mt-8 bg-gradient-to-r from-cyan-900/30 to-blue-900/30 rounded-xl p-5 border border-cyan-700/50">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
          <TrendingUp className="w-5 h-5 text-cyan-400 mr-2" />
          Performance Recommendations
        </h3>
        <ul className="text-gray-300 space-y-2">
          <li className="flex items-start">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1" />
            <span><span className="font-medium">Consultative</span> tone has the highest response rate (24%). Consider using it more frequently.</span>
          </li>
          <li className="flex items-start">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-1" />
            <span>Most emails (50%) fall within the 101-110 word range, which is optimal for engagement.</span>
          </li>
          <li className="flex items-start">
            <XCircle className="w-4 h-4 text-red-500 mr-2 mt-1" />
            <span><span className="font-medium">Storytelling</span> tone has the lowest response rate. Consider refining or using less frequently.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;