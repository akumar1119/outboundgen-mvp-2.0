// src/components/AnalyticsDashboardPage.jsx
import React from 'react';
import { TrendingUp, Target, FileText, Users, Calendar, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card.jsx';
import { useAppContext } from '../context/AppContext';

const AnalyticsDashboardPage = () => {
  const { actions } = useAppContext();
  const [timeRange, setTimeRange] = React.useState('30d'); // 7d, 30d, 90d
  const [analyticsData, setAnalyticsData] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);
  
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
  
  React.useEffect(() => {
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
      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center">
              <Button 
                onClick={() => actions.setCurrentPage('page1')} 
                variant="outline" 
                className="mr-4"
              >
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
            </div>
          </div>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
          </div>
        </div>
      </div>
    );
  }
  
  if (!analyticsData) {
    return (
      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center">
              <Button 
                onClick={() => actions.setCurrentPage('page1')} 
                variant="outline" 
                className="mr-4"
              >
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>
              <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
            </div>
          </div>
          <div className="text-center py-8 text-gray-400">
            No analytics data available
          </div>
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
    <div className="flex-1 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <Button 
              onClick={() => actions.setCurrentPage('page1')} 
              variant="outline" 
              className="mr-4"
            >
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          </div>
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
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Emails</CardTitle>
              <FileText className="h-4 w-4 text-cyan-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{overview.totalEmails}</div>
              <p className="text-xs text-gray-400 mt-1">
                Generated in selected period
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Avg. Word Count</CardTitle>
              <Target className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{overview.avgWordCount}</div>
              <p className="text-xs text-gray-400 mt-1">
                Words per email
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Compliance Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{overview.complianceRate}%</div>
              <p className="text-xs text-gray-400 mt-1">
                Within 100-120 words
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Response Rate</CardTitle>
              <Users className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{overview.responseRate}%</div>
              <p className="text-xs text-gray-400 mt-1">
                Positive responses
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Word Count Distribution */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Word Count Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <SimpleBarChart 
                  data={wordCountDistribution} 
                  dataKey="count" 
                  nameKey="name" 
                  color="bg-cyan-500" 
                />
              </div>
            </CardContent>
          </Card>
          
          {/* Tone Effectiveness */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Tone Effectiveness</CardTitle>
            </CardHeader>
            <CardContent>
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
            </CardContent>
          </Card>
        </div>
        
        {/* Compliance Trend */}
        <Card className="bg-gray-800 border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Word Count Compliance Trend</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
        
        {/* Tone Performance Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Tone Performance Details</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsDashboardPage;