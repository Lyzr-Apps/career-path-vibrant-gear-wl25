'use client'

import { Map, Target, MessageSquare, ArrowRight, Briefcase, Star, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import type { ViewType } from './Sidebar'

interface CareerProfile {
  currentRole: string
  yearsExperience: number
  skills: string[]
  targetRole: string
  careerGoals: string
  industryFocus: string
}

interface DashboardProps {
  profile: CareerProfile | null
  profileComplete: boolean
  onNavigate: (view: ViewType) => void
  sampleMode: boolean
  onToggleSample: (val: boolean) => void
}

const SAMPLE_PROFILE: CareerProfile = {
  currentRole: 'Senior Software Engineer',
  yearsExperience: 5,
  skills: ['React', 'TypeScript', 'Node.js', 'AWS', 'Python'],
  targetRole: 'Engineering Manager',
  careerGoals: 'Lead a team of 10+ engineers building scalable distributed systems',
  industryFocus: 'Technology',
}

export default function Dashboard({ profile, profileComplete, onNavigate, sampleMode, onToggleSample }: DashboardProps) {
  const displayProfile = sampleMode ? SAMPLE_PROFILE : profile

  const capabilities = [
    {
      title: 'Career Roadmap',
      description: 'Generate a personalized step-by-step career progression plan with milestones and actionable advice.',
      icon: <Map className="h-6 w-6" />,
      action: 'Generate Roadmap',
      view: 'roadmap' as ViewType,
      color: 'from-blue-500/10 to-indigo-500/10',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Skill Gap Analysis',
      description: 'Identify and prioritize the skills you need to develop to reach your target role.',
      icon: <Target className="h-6 w-6" />,
      action: 'Analyze Gaps',
      view: 'skillgap' as ViewType,
      color: 'from-emerald-500/10 to-teal-500/10',
      iconColor: 'text-emerald-600',
    },
    {
      title: 'Mock Interview',
      description: 'Practice interviews with AI-powered feedback on communication, technical depth, and problem-solving.',
      icon: <MessageSquare className="h-6 w-6" />,
      action: 'Start Interview',
      view: 'interview' as ViewType,
      color: 'from-violet-500/10 to-purple-500/10',
      iconColor: 'text-violet-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Welcome to CareerPath AI</h2>
          <p className="text-muted-foreground mt-1">Your intelligent career development companion. Plan, analyze, and practice your way to success.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm text-muted-foreground">Sample Data</span>
          <Switch checked={sampleMode} onCheckedChange={onToggleSample} />
        </div>
      </div>

      <Card className="glass-card border-0 shadow-md">
        <CardContent className="p-5">
          {displayProfile && (displayProfile.currentRole || displayProfile.targetRole) ? (
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3 min-w-[180px]">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Current Role</p>
                  <p className="text-sm font-medium">{displayProfile.currentRole || 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 min-w-[180px]">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <Star className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Target Role</p>
                  <p className="text-sm font-medium">{displayProfile.targetRole || 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 min-w-[120px]">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <Clock className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Experience</p>
                  <p className="text-sm font-medium">{displayProfile.yearsExperience ?? 0} years</p>
                </div>
              </div>
              <div className="flex items-center gap-3 min-w-[120px]">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                  <Target className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Skills</p>
                  <p className="text-sm font-medium">{Array.isArray(displayProfile?.skills) ? displayProfile.skills.length : 0} listed</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Set up your career profile</p>
                <p className="text-sm text-muted-foreground mt-0.5">Complete your profile to unlock all CareerPath AI capabilities.</p>
              </div>
              <Button onClick={() => onNavigate('profile')} className="gap-2">
                Set Up Profile <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {capabilities.map((cap) => (
          <Card key={cap.title} className="glass-card border-0 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 group">
            <CardHeader className="pb-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cap.color} flex items-center justify-center mb-2`}>
                <span className={cap.iconColor}>{cap.icon}</span>
              </div>
              <CardTitle className="text-lg">{cap.title}</CardTitle>
              <CardDescription className="leading-relaxed-custom">{cap.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {profileComplete || sampleMode ? (
                <Button
                  variant="outline"
                  className="w-full gap-2 group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                  onClick={() => onNavigate(cap.view)}
                >
                  {cap.action} <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-2">Complete your profile first</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
