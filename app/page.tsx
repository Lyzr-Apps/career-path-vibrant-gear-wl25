'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, Activity } from 'lucide-react'
import Sidebar, { type ViewType } from './sections/Sidebar'
import Dashboard from './sections/Dashboard'
import ProfileSetup from './sections/ProfileSetup'
import CareerRoadmap from './sections/CareerRoadmap'
import SkillGapAnalysis from './sections/SkillGapAnalysis'
import MockInterview from './sections/MockInterview'

// Agent IDs
const ROADMAP_AGENT_ID = '69a44049b9614ae78bc1b8e8'
const SKILLGAP_AGENT_ID = '69a44049eac214a020661d17'
const INTERVIEW_AGENT_ID = '69a4404adfefaf7e451d359d'
const RAG_ID = '69a4400ff572c99c0ffc03f1'

const PROFILE_KEY = 'careerpath-profile'

// Interfaces
interface CareerProfile {
  currentRole: string
  yearsExperience: number
  skills: string[]
  targetRole: string
  careerGoals: string
  industryFocus: string
}

interface ChatMessage {
  role: 'user' | 'agent'
  content: string
}

interface Feedback {
  communication_score?: number
  technical_depth_score?: number
  problem_solving_score?: number
  overall_score?: number
  strengths?: string[]
  areas_for_improvement?: string[]
  actionable_tips?: string[]
  summary?: string
}

// Agent info for status display
const AGENTS = [
  { id: ROADMAP_AGENT_ID, name: 'Career Roadmap Agent', purpose: 'Generates phased career progression plans' },
  { id: SKILLGAP_AGENT_ID, name: 'Skill Gap Agent', purpose: 'Analyzes skill gaps and learning priorities' },
  { id: INTERVIEW_AGENT_ID, name: 'Mock Interview Agent', purpose: 'Conducts practice interviews with feedback' },
]

// Safely parse agent data
function parseAgentData(result: any): any {
  if (!result?.response?.result) return null
  let data = result.response.result
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }
  return data
}

// Error Boundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  // Navigation
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)

  // Profile
  const [profile, setProfile] = useState<CareerProfile | null>(null)

  // Agent states
  const [roadmapData, setRoadmapData] = useState<any>(null)
  const [roadmapLoading, setRoadmapLoading] = useState(false)
  const [roadmapError, setRoadmapError] = useState<string | null>(null)

  const [skillGapData, setSkillGapData] = useState<any>(null)
  const [skillGapLoading, setSkillGapLoading] = useState(false)
  const [skillGapError, setSkillGapError] = useState<string | null>(null)

  const [interviewLoading, setInterviewLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Load profile from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(PROFILE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && typeof parsed === 'object') {
          setProfile(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  const profileComplete = Boolean(
    profile?.currentRole?.trim() &&
    profile?.targetRole?.trim() &&
    Array.isArray(profile?.skills) &&
    profile.skills.length > 0
  )

  // Save profile
  const handleSaveProfile = useCallback((p: CareerProfile) => {
    setProfile(p)
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p))
    } catch {
      // ignore
    }
  }, [])

  // Build context message from profile
  const buildProfileContext = useCallback((p: CareerProfile | null): string => {
    if (!p) return ''
    const parts = [
      `Current Role: ${p.currentRole}`,
      `Years of Experience: ${p.yearsExperience}`,
      `Current Skills: ${Array.isArray(p.skills) ? p.skills.join(', ') : ''}`,
      `Target Role: ${p.targetRole}`,
    ]
    if (p.careerGoals) parts.push(`Career Goals: ${p.careerGoals}`)
    if (p.industryFocus) parts.push(`Industry: ${p.industryFocus}`)
    return parts.join('\n')
  }, [])

  // Generate Roadmap
  const handleGenerateRoadmap = useCallback(async () => {
    const ctx = buildProfileContext(profile)
    if (!ctx) return
    setRoadmapLoading(true)
    setRoadmapError(null)
    setActiveAgentId(ROADMAP_AGENT_ID)
    try {
      const message = `Based on the following career profile, generate a detailed career roadmap with phases, milestones, actions, and resources:\n\n${ctx}`
      const result = await callAIAgent(message, ROADMAP_AGENT_ID)
      if (result.success) {
        const data = parseAgentData(result)
        if (data) {
          setRoadmapData(data)
        } else {
          setRoadmapError('Failed to parse roadmap response.')
        }
      } else {
        setRoadmapError(result.error ?? 'Failed to generate roadmap.')
      }
    } catch (e: any) {
      setRoadmapError(e?.message ?? 'An unexpected error occurred.')
    } finally {
      setRoadmapLoading(false)
      setActiveAgentId(null)
    }
  }, [profile, buildProfileContext])

  // Analyze Skill Gaps
  const handleAnalyzeGaps = useCallback(async () => {
    const ctx = buildProfileContext(profile)
    if (!ctx) return
    setSkillGapLoading(true)
    setSkillGapError(null)
    setActiveAgentId(SKILLGAP_AGENT_ID)
    try {
      const message = `Analyze the skill gaps for the following career profile. Identify gaps between current skills and target role requirements, prioritize them, and suggest resources:\n\n${ctx}`
      const result = await callAIAgent(message, SKILLGAP_AGENT_ID)
      if (result.success) {
        const data = parseAgentData(result)
        if (data) {
          setSkillGapData(data)
        } else {
          setSkillGapError('Failed to parse skill gap response.')
        }
      } else {
        setSkillGapError(result.error ?? 'Failed to analyze skill gaps.')
      }
    } catch (e: any) {
      setSkillGapError(e?.message ?? 'An unexpected error occurred.')
    } finally {
      setSkillGapLoading(false)
      setActiveAgentId(null)
    }
  }, [profile, buildProfileContext])

  // Mock Interview send message
  const handleInterviewMessage = useCallback(async (
    message: string,
    _history: ChatMessage[],
    sessionId: string
  ): Promise<{ message?: string; feedback?: Feedback | string | null; question_number?: number; total_questions?: number; message_type?: string } | null> => {
    setInterviewLoading(true)
    setActiveAgentId(INTERVIEW_AGENT_ID)
    try {
      const result = await callAIAgent(message, INTERVIEW_AGENT_ID, { session_id: sessionId })
      if (result.success) {
        const data = parseAgentData(result)
        if (data) {
          return {
            message: data.message ?? '',
            feedback: data.feedback ?? null,
            question_number: data.question_number ?? 0,
            total_questions: data.total_questions ?? 0,
            message_type: data.message_type ?? '',
          }
        }
        // Fallback: try to extract text
        const text = result.response?.result?.text ?? result.response?.message ?? ''
        if (text) return { message: text }
      }
      return null
    } catch {
      return null
    } finally {
      setInterviewLoading(false)
      setActiveAgentId(null)
    }
  }, [])

  // Navigation handler
  const handleNavigate = useCallback((view: ViewType) => {
    setCurrentView(view)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen gradient-bg text-foreground">
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
          profileComplete={profileComplete || sampleMode}
        />

        <main className={`transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
          <div className="p-6 max-w-6xl mx-auto">
            {currentView === 'dashboard' && (
              <Dashboard
                profile={profile}
                profileComplete={profileComplete}
                onNavigate={handleNavigate}
                sampleMode={sampleMode}
                onToggleSample={setSampleMode}
              />
            )}

            {currentView === 'profile' && (
              <ProfileSetup profile={profile} onSave={handleSaveProfile} />
            )}

            {currentView === 'roadmap' && (
              <CareerRoadmap
                data={roadmapData}
                loading={roadmapLoading}
                error={roadmapError}
                onGenerate={handleGenerateRoadmap}
                hasProfile={profileComplete}
              />
            )}

            {currentView === 'skillgap' && (
              <SkillGapAnalysis
                data={skillGapData}
                loading={skillGapLoading}
                error={skillGapError}
                onAnalyze={handleAnalyzeGaps}
                hasProfile={profileComplete}
              />
            )}

            {currentView === 'interview' && (
              <MockInterview
                targetRole={profile?.targetRole ?? ''}
                loading={interviewLoading}
                onSendMessage={handleInterviewMessage}
              />
            )}

            {/* Agent Status */}
            <Card className="mt-8 glass-card border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Agents</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {AGENTS.map((agent) => (
                    <div key={agent.id} className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-border'}`} />
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{agent.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
                      </div>
                      {activeAgentId === agent.id && (
                        <Loader2 className="h-3 w-3 animate-spin text-emerald-500 ml-auto shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
