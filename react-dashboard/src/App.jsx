import { useState, useEffect, useCallback } from 'react'
import { Hash, Cpu, Users, Clock, Activity, Shield, MessageSquare, Send, Settings, ChevronDown, ChevronRight, X, MoreVertical, MoreHorizontal, Layout, RefreshCw, Eye, Bell } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'

import AgentStatusTable from './components/AgentStatusTable'
import ActivityFeed from './components/ActivityFeed'
import CommunicationViewer from './components/CommunicationViewer'
import DecisionLog from './components/DecisionLog'
import TaskBoard from './components/TaskBoard'
import ChatWindow from './components/ChatWindow'
import Navigation from './components/Navigation'
import { useDashboardStore } from './stores/dashboardStore'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar Navigation */}
        <Navigation
          isOpen={sidebarOpen}
          onOpenChange={setSidebarOpen}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* Main Content */}
        <div className="flex-1 h-full overflow-hidden">
          <div className="flex-1 flex-col w-full">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-gray-900">Agent Army Dashboard</h1>
                    <Badge variant="outline" className="text-xs">
                      Outboundgen MVP 2.0
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    Real-time monitoring and control
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Layout className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Live Status Badge */}
              <div className="flex items-center">
                <Badge variant="success" className="animate-pulse">
                  🟢 Live
                </Badge>
              </div>
            </header>

            {/* Tab Content */}
            <main className="flex-1 overflow-hidden">
              <ScrollArea className="flex-1 h-full">
                {activeTab === 'dashboard' && (
                  <div className="space-y-6 p-6">
                    {/* Dashboard Overview */}
                    <section className="mb-8">
                      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-lg font-semibold">Project Overview</h2>
                          <Badge variant="secondary">Active</Badge>
                        </div>

                        {/* Project Status */}
                        <div className="grid grid-cols-4 gap-4 mb-6">
                          <Card>
                            <CardHeader>
                              <CardTitle>Overall Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="text-center">
                                <div className="text-4xl font-bold text-green-600 mb-2">🟢</div>
                                <div className="text-sm text-gray-600">Good</div>
                                <div className="text-xs text-gray-500 mt-2">
                                  Foundation setup complete
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card>
                            <CardHeader>
                              <CardTitle>Active Phase</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="text-center">
                                <div className="text-3xl font-bold text-blue-600 mb-2">Agent Army</div>
                                <div className="text-sm text-gray-600 mt-2">
                                  Setup and infrastructure
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card>
                            <CardHeader>
                              <CardTitle>Progress</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="flex items-center gap-2">
                                <div className="text-3xl font-bold text-purple-600">40%</div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '40%' }}></div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </section>

                    {/* Quick Stats */}
                    <section className="mb-8">
                      <h2 className="text-lg font-semibold mb-4">Quick Statistics</h2>
                      <div className="grid grid-cols-4 gap-4">
                        <Card>
                          <CardHeader>
                            <CardTitle>Total Agents</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-4xl font-bold text-gray-900">8</div>
                            <div className="text-sm text-gray-600 mt-1">Specialized agents</div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle>Active Agents</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-4xl font-bold text-green-600">1</div>
                            <div className="text-sm text-gray-600 mt-1">Orchestrator</div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle>Communications Today</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-4xl font-bold text-blue-600">5</div>
                            <div className="text-sm text-gray-600 mt-1">Agent interactions</div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </section>

                    {/* Agent Activity */}
                    <section className="mb-8">
                      <h2 className="text-lg font-semibold mb-4">Agent Activity</h2>
                      <AgentStatusTable />
                    </section>

                    {/* Recent Communications */}
                    <section className="mb-8">
                      <h2 className="text-lg font-semibold mb-4">Recent Communications</h2>
                      <ActivityFeed />
                    </section>
                  </div>
                )}

                {activeTab === 'agents' && (
                  <div className="space-y-6 p-6">
                    <AgentStatusTable />
                  </div>
                )}

                {activeTab === 'communications' && (
                  <div className="space-y-6 p-6">
                    <CommunicationViewer />
                  </div>
                )}

                {activeTab === 'decisions' && (
                  <div className="space-y-6 p-6">
                    <DecisionLog />
                  </div>
                )}

                {activeTab === 'tasks' && (
                  <div className="space-y-6 p-6">
                    <TaskBoard />
                  </div>
                )}

                {activeTab === 'chat' && (
                  <div className="space-y-6 p-6">
                    <ChatWindow />
                  </div>
                )}
              </ScrollArea>
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
